// BioChartist: ordination of a table of abundances (one row per sample, one column per species):
// distances between the samples, PCoA, non-metric NMDS, the PERMANOVA test between groups (also pair by pair)
// and PERMDISP, the test of the spread of each group.
import { jacobiEigen } from '../linalg'
import { fUpper, holm } from '../significance/significance'
import { benjaminiHochberg } from '../correlation/stats'
import { fitArrow } from './stats'

export const DISTANCES = ['bray', 'jaccard', 'euclidean', 'hellinger']
// the samples PCoA and NMDS can take in the browser (the eigen problem grows with the cube of them)
export const MAX_SAMPLES = 300

const reading = (v) => {
  const x = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'))
  return Number.isFinite(x) ? x : 0
}

/**
 * The abundances as numbers: an empty or unreadable cell counts as 0, a negative one as 0 too.
 * @param transform none | sqrt | log1p (log of the abundance plus one)
 */
export function abundanceTable(rows, transform = 'none') {
  const f = transform === 'sqrt' ? Math.sqrt : transform === 'log1p' ? Math.log1p : (x) => x
  return rows.map((r) => r.map((v) => f(Math.max(0, reading(v)))))
}

/** Distance between two rows of the table. Two empty samples are the same (distance 0). */
function pairDistance(a, b, kind) {
  let s = 0
  if (kind === 'bray') {
    let sum = 0
    for (let k = 0; k < a.length; k++) {
      s += Math.abs(a[k] - b[k])
      sum += a[k] + b[k]
    }
    return sum > 0 ? s / sum : 0
  }
  if (kind === 'jaccard') {
    let both = 0
    let either = 0
    for (let k = 0; k < a.length; k++) {
      const x = a[k] > 0
      const y = b[k] > 0
      if (x || y) either++
      if (x && y) both++
    }
    return either ? 1 - both / either : 0
  }
  for (let k = 0; k < a.length; k++) s += (a[k] - b[k]) ** 2
  return Math.sqrt(s)
}

/** Square root of each abundance as a share of its sample. */
const hellinger = (table) =>
  table.map((r) => {
    const total = r.reduce((a, b) => a + b, 0)
    return r.map((v) => (total > 0 ? Math.sqrt(v / total) : 0))
  })

/** The n x n matrix of distances (bray, jaccard, euclidean or hellinger) between the rows of the table. */
export function distanceMatrix(table, kind = 'bray') {
  const x = kind === 'hellinger' ? hellinger(table) : table
  const metric = kind === 'hellinger' ? 'euclidean' : kind
  const n = x.length
  const d = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = pairDistance(x[i], x[j], metric)
  }
  return d
}

/**
 * Principal coordinates analysis (classical scaling) of a matrix of distances.
 * The axes are the positive eigenvalues of the double-centred matrix; negative ones (the distance
 * is not Euclidean) are left out, and the share of each axis is taken over the positive ones.
 * @returns {{coords: number[][], proportion: number[], eigenvalues: number[]}|null} coords[i] holds the first
 *   `axes` coordinates of sample i; null with fewer than 3 samples
 */
export function pcoa(dist, axes = 3) {
  const n = dist.length
  if (n < 3) return null
  const a = dist.map((row) => row.map((d) => -0.5 * d * d))
  const rowMean = a.map((row) => row.reduce((x, y) => x + y, 0) / n)
  const grand = rowMean.reduce((x, y) => x + y, 0) / n
  const g = a.map((row, i) => row.map((v, j) => v - rowMean[i] - rowMean[j] + grand))
  const { values, vectors } = jacobiEigen(g)
  const positive = values.filter((v) => v > 1e-10 * Math.max(values[0], 1e-300))
  const total = positive.reduce((x, y) => x + y, 0)
  const k = Math.min(axes, positive.length)
  const coords = Array.from({ length: n }, (_, i) => Array.from({ length: axes }, (__, c) => (c < k ? vectors[c][i] * Math.sqrt(values[c]) : 0)))
  return {
    coords,
    proportion: Array.from({ length: axes }, (_, c) => (c < k && total > 0 ? values[c] / total : 0)),
    eigenvalues: values,
  }
}

/** A small seeded generator, so that the same data always give the same figure. */
export function seeded(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const gaussian = (rand) => Math.sqrt(-2 * Math.log(rand() || 1e-12)) * Math.cos(2 * Math.PI * rand())

// least-squares fit that never decreases (pool adjacent violators), written into `out`; the blocks live
// in the typed arrays `sum` and `count` (all three as long as the values), so nothing is allocated
function monotone(values, out, sum, count) {
  let top = 0
  for (let k = 0; k < values.length; k++) {
    sum[top] = values[k]
    count[top] = 1
    top++
    while (top > 1) {
      const b = top - 1
      const a = top - 2
      if (sum[a] / count[a] <= sum[b] / count[b]) break
      sum[a] += sum[b]
      count[a] += count[b]
      top--
    }
  }
  let i = 0
  for (let b = 0; b < top; b++) {
    const v = sum[b] / count[b]
    for (let c = 0; c < count[b]; c++) out[i++] = v
  }
  return out
}

/**
 * Non-metric multidimensional scaling in two dimensions (Kruskal's stress 1, minimised by iterating
 * Guttman transforms against the monotone fit of the distances in the plot).
 * Starts: the PCoA configuration and `starts` seeded random ones; the lowest stress wins.
 * @returns {{coords: number[][], stress: number}|null}
 */
export function nmds(dist, { starts = 10, maxIter = 300, seed = 1 } = {}) {
  const n = dist.length
  if (n < 4) return null
  // the pairs, in typed arrays (the same arithmetic as before in the same order, so the same result,
  // about three times faster: with 300 samples there are 44 850 pairs per iteration)
  const P = (n * (n - 1)) / 2
  const pi = new Int32Array(P)
  const pj = new Int32Array(P)
  const pd = new Float64Array(P)
  for (let i = 0, k = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++, k++) {
      pi[k] = i
      pj[k] = j
      pd[k] = dist[i][j]
    }
  }
  // the order of the original distances, ties in the order they come
  const order = Int32Array.from({ length: P }, (_, k) => k).sort((p, q) => pd[p] - pd[q] || p - q)
  const ordered = new Float64Array(P)
  const sortedFit = new Float64Array(P)
  const blockSum = new Float64Array(P)
  const blockCount = new Int32Array(P)

  const plotted = (x, d) => {
    // sqrt rather than Math.hypot, several times slower in V8 (the coordinates are of order 1: no overflow)
    for (let k = 0; k < P; k++) {
      const dx = x[pi[k]][0] - x[pj[k]][0]
      const dy = x[pi[k]][1] - x[pj[k]][1]
      d[k] = Math.sqrt(dx * dx + dy * dy)
    }
    return d
  }
  const stressOf = (d, fit) => {
    let num = 0
    let den = 0
    for (let k = 0; k < P; k++) {
      num += (d[k] - fit[k]) ** 2
      den += d[k] * d[k]
    }
    // a configuration with every point in one place has no stress to speak of: it is not a solution
    return den > 1e-300 && Number.isFinite(num) ? Math.sqrt(num / den) : Infinity
  }
  const fitOf = (d, fit) => {
    for (let r = 0; r < P; r++) ordered[r] = d[order[r]]
    monotone(ordered, sortedFit, blockSum, blockCount)
    for (let r = 0; r < P; r++) fit[order[r]] = sortedFit[r]
    return fit
  }

  const run = (start) => {
    let x = start.map((p) => [p[0], p[1]])
    const d = plotted(x, new Float64Array(P))
    const fit = fitOf(d, new Float64Array(P))
    let stress = stressOf(d, fit)
    for (let it = 0; it < maxIter; it++) {
      // Guttman transform: x <- (1/n) B x
      const next = Array.from({ length: n }, () => [0, 0])
      const diag = new Array(n).fill(0)
      for (let k = 0; k < P; k++) {
        if (d[k] <= 1e-12) continue
        const i = pi[k]
        const j = pj[k]
        const b = fit[k] / d[k]
        diag[i] += b
        diag[j] += b
        next[i][0] -= b * x[j][0]
        next[i][1] -= b * x[j][1]
        next[j][0] -= b * x[i][0]
        next[j][1] -= b * x[i][1]
      }
      for (let i = 0; i < n; i++) {
        next[i][0] = (next[i][0] + diag[i] * x[i][0]) / n
        next[i][1] = (next[i][1] + diag[i] * x[i][1]) / n
      }
      // centred and at a fixed size: otherwise the plot can shrink towards a point, which fits any order
      const cx = next.reduce((acc, p) => acc + p[0], 0) / n
      const cy = next.reduce((acc, p) => acc + p[1], 0) / n
      let spread = 0
      next.forEach((p) => {
        p[0] -= cx
        p[1] -= cy
        spread += p[0] * p[0] + p[1] * p[1]
      })
      const unit = spread > 0 ? Math.sqrt(n / spread) : 1
      next.forEach((p) => {
        p[0] *= unit
        p[1] *= unit
      })
      x = next
      plotted(x, d)
      fitOf(d, fit)
      const after = stressOf(d, fit)
      const done = Math.abs(stress - after) < 1e-9
      stress = after
      if (done) break
    }
    return { x, stress }
  }

  const rand = seeded(seed)
  const candidates = []
  const base = pcoa(dist, 2)
  if (base) candidates.push(base.coords.map((c) => [c[0], c[1]]))
  let top = 0
  for (let k = 0; k < P; k++) if (pd[k] > top) top = pd[k]
  const scale = top / 2 || 1
  for (let s = 0; s < starts; s++) candidates.push(Array.from({ length: n }, () => [gaussian(rand) * scale * 0.5, gaussian(rand) * scale * 0.5]))
  let best = null
  candidates.forEach((c) => {
    const r = run(c)
    if (!best || r.stress < best.stress) best = r
  })
  // centred, and turned so that the first axis holds the largest spread
  const mx = best.x.reduce((a, p) => a + p[0], 0) / n
  const my = best.x.reduce((a, p) => a + p[1], 0) / n
  const c = best.x.map((p) => [p[0] - mx, p[1] - my])
  let sxx = 0
  let syy = 0
  let sxy = 0
  c.forEach(([u, v]) => {
    sxx += u * u
    syy += v * v
    sxy += u * v
  })
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return { coords: c.map(([u, v]) => [u * cos + v * sin, -u * sin + v * cos]), stress: best.stress }
}

/**
 * PERMANOVA (Anderson 2001): do the groups differ in the centre of their distances?
 * The p value is taken over seeded permutations of the group labels, (hits + 1) / (permutations + 1).
 * @returns {{F, R2, p, dfBetween, dfWithin, groups, permutations}|null} null with fewer than 2 groups,
 *   when no group has a second sample to spare, or when all the distances are 0
 */
export function permanova(dist, labels, permutations = 999, seed = 1) {
  const n = dist.length
  const names = [...new Set(labels)]
  const a = names.length
  if (a < 2 || n - a < 1) return null
  const index = new Map(names.map((g, i) => [g, i]))
  const lab = labels.map((g) => index.get(g))
  const size = new Array(a).fill(0)
  lab.forEach((g) => size[g]++)
  const sq = dist.map((row) => row.map((d) => d * d))
  let total = 0
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) total += sq[i][j]
  const ssTotal = total / n
  // every sample at distance 0 from every other: F is 0/0 and there is nothing to test (without this
  // the NaN F was beaten by no permutation and the p value came out as the smallest possible)
  if (!(ssTotal > 0)) return null
  const within = (l) => {
    const sums = new Array(a).fill(0)
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (l[i] === l[j]) sums[l[i]] += sq[i][j]
    return sums.reduce((acc, s, g) => acc + s / size[g], 0)
  }
  const statistic = (ssWithin) => ((ssTotal - ssWithin) / (a - 1)) / (ssWithin / (n - a))
  const ssWithin = within(lab)
  const F = statistic(ssWithin)
  const rand = seeded(seed)
  const shuffled = [...lab]
  let hits = 0
  for (let p = 0; p < permutations; p++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    if (statistic(within(shuffled)) >= F - 1e-12) hits++
  }
  return {
    F,
    R2: (ssTotal - ssWithin) / ssTotal,
    p: (hits + 1) / (permutations + 1),
    dfBetween: a - 1,
    dfWithin: n - a,
    groups: a,
    permutations,
  }
}

/** The p values adjusted for several tests: holm, bh (false discovery rate) or none. */
export function adjustP(ps, adjust = 'holm') {
  return adjust === 'holm' ? holm(ps) : adjust === 'bh' ? benjaminiHochberg(ps) : ps.slice()
}

/**
 * PERMANOVA for every pair of groups, each on the samples of those two groups only, with the p values
 * adjusted for the number of pairs.
 * @returns {Array<{a, b, F, R2, p, pAdj, n}>} in the order the groups first appear
 */
export function pairwisePermanova(dist, labels, permutations = 999, seed = 1, adjust = 'holm') {
  const names = [...new Set(labels)]
  const out = []
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const keep = labels.map((g, k) => k).filter((k) => labels[k] === names[i] || labels[k] === names[j])
      const r = permanova(keep.map((x) => keep.map((y) => dist[x][y])), keep.map((k) => labels[k]), permutations, seed)
      out.push({ a: names[i], b: names[j], n: keep.length, F: r ? r.F : NaN, R2: r ? r.R2 : NaN, p: r ? r.p : NaN })
    }
  }
  const adjusted = adjustP(out.map((o) => o.p), adjust)
  out.forEach((o, k) => (o.pAdj = adjusted[k]))
  return out
}

/**
 * The distance of each sample to the centroid of its group, worked out in the space of the PCoA of the
 * distances with every axis (Anderson 2006, as betadisper in vegan): the axes of negative eigenvalues,
 * which a non-Euclidean distance such as Bray-Curtis has, take their part away.
 * @returns {number[]} one per sample
 */
export function distancesToCentroid(dist, labels) {
  const n = dist.length
  const a = dist.map((row) => row.map((d) => -0.5 * d * d))
  const rowMean = a.map((row) => row.reduce((x, y) => x + y, 0) / n)
  const grand = rowMean.reduce((x, y) => x + y, 0) / n
  const g = a.map((row, i) => row.map((v, j) => v - rowMean[i] - rowMean[j] + grand))
  const { values, vectors } = jacobiEigen(g)
  const top = Math.max(...values.map(Math.abs), 1e-300)
  const axes = values.map((v, c) => ({ v, c })).filter(({ v }) => Math.abs(v) > 1e-10 * top)
  const coords = axes.map(({ v, c }) => vectors[c].map((x) => x * Math.sqrt(Math.abs(v))))
  const names = [...new Set(labels)]
  const centre = new Map(
    names.map((name) => {
      const members = labels.map((l, i) => i).filter((i) => labels[i] === name)
      return [name, coords.map((axis) => members.reduce((acc, i) => acc + axis[i], 0) / members.length)]
    })
  )
  return labels.map((l, i) => {
    const c = centre.get(l)
    let sum = 0
    axes.forEach(({ v }, k) => (sum += Math.sign(v) * (coords[k][i] - c[k]) ** 2))
    return Math.sqrt(Math.abs(sum))
  })
}

// one-way ANOVA F of some values by group
function anovaF(values, lab, a) {
  const n = values.length
  const sum = new Array(a).fill(0)
  const size = new Array(a).fill(0)
  values.forEach((v, i) => {
    sum[lab[i]] += v
    size[lab[i]]++
  })
  const mean = values.reduce((x, y) => x + y, 0) / n
  let between = 0
  for (let g = 0; g < a; g++) if (size[g]) between += size[g] * (sum[g] / size[g] - mean) ** 2
  let within = 0
  values.forEach((v, i) => (within += (v - sum[lab[i]] / size[lab[i]]) ** 2))
  return within > 0 ? between / (a - 1) / (within / (n - a)) : between > 0 ? Infinity : 0
}

/**
 * PERMDISP (Anderson 2006): do the groups differ in how spread their samples are? An ANOVA of the
 * distances to the group centroids, with the p value over seeded permutations of its residuals (as
 * permutest.betadisper in vegan). A significant PERMANOVA can come from a difference in spread alone; this
 * tells the two apart, and the spread is itself the beta diversity of each group.
 * @returns {{F, p, pF, dfBetween, dfWithin, permutations, spread: Array<{group, n, mean}>}|null}
 */
export function permdisp(dist, labels, permutations = 999, seed = 1) {
  const n = dist.length
  const names = [...new Set(labels)]
  const a = names.length
  if (a < 2 || n - a < 1) return null
  const z = distancesToCentroid(dist, labels)
  const index = new Map(names.map((g, i) => [g, i]))
  const lab = labels.map((g) => index.get(g))
  const F = anovaF(z, lab, a)
  // under the null the groups do not matter: the residuals from the group means are shuffled among the
  // samples and the ANOVA is fitted to them alone
  const sum = new Array(a).fill(0)
  const size = new Array(a).fill(0)
  z.forEach((v, i) => {
    sum[lab[i]] += v
    size[lab[i]]++
  })
  const fitted = lab.map((g) => sum[g] / size[g])
  const resid = z.map((v, i) => v - fitted[i])
  const rand = seeded(seed)
  const order = z.map((_, i) => i)
  let hits = 0
  for (let p = 0; p < permutations; p++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    if (anovaF(order.map((k) => resid[k]), lab, a) >= F - 1e-12) hits++
  }
  return {
    F,
    p: (hits + 1) / (permutations + 1),
    pF: Number.isFinite(F) ? fUpper(F, a - 1, n - a) : 0,
    dfBetween: a - 1,
    dfWithin: n - a,
    permutations,
    spread: names.map((g) => {
      const own = z.filter((_, i) => labels[i] === g)
      return { group: g, n: own.length, mean: own.reduce((x, y) => x + y, 0) / own.length }
    }),
  }
}

const finite = (x) => typeof x === 'number' && Number.isFinite(x)

/**
 * The R² of fitArrow for many species on the same axes: the centred axes and their sums of squares are
 * computed once. Same operations in the same order as fitArrow, so the same result to the last bit.
 * @returns (v) => r2 | null, or null when some coordinate is not a number (fitArrow then drops rows)
 */
function arrowR2(coords) {
  const n = coords.length
  if (n < 3 || !coords.every((c) => finite(c[0]) && finite(c[1]))) return null
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) mx += coords[i][0]
  for (let i = 0; i < n; i++) my += coords[i][1]
  mx /= n
  my /= n
  const dx = new Float64Array(n)
  const dy = new Float64Array(n)
  let sxx = 0
  let syy = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    dx[i] = coords[i][0] - mx
    dy[i] = coords[i][1] - my
  }
  for (let i = 0; i < n; i++) sxx += dx[i] * dx[i]
  for (let i = 0; i < n; i++) syy += dy[i] * dy[i]
  for (let i = 0; i < n; i++) sxy += dx[i] * dy[i]
  const det = sxx * syy - sxy * sxy
  return (v) => {
    let mv = 0
    for (let i = 0; i < n; i++) mv += v[i]
    mv /= n
    let sxv = 0
    let syv = 0
    let svv = 0
    for (let i = 0; i < n; i++) sxv += dx[i] * (v[i] - mv)
    for (let i = 0; i < n; i++) syv += dy[i] * (v[i] - mv)
    for (let i = 0; i < n; i++) svv += (v[i] - mv) * (v[i] - mv)
    if (!(det > 1e-12 * sxx * syy) || !(svv > 0)) return null
    const bx = (syy * sxv - sxy * syv) / det
    const by = (sxx * syv - sxy * sxv) / det
    if (!(Math.hypot(bx, by) > 0)) return null
    return Math.min(1, Math.max(0, (bx * sxv + by * syv) / svv))
  }
}

/**
 * Species as arrows over the ordination, as vegan's envfit: each species (as transformed for the
 * distance) is regressed on the two axes; the arrow points where it grows fastest and its length is
 * the square root of the R². The p-value permutes the rows of the species against the plot.
 * @param coords  [[x, y]] one per sample
 * @param table   the abundances, one row per sample
 * @returns [{index, x, y, r2, p}] in the order of the columns (species without spread are left out)
 */
export function speciesVectors(coords, table, permutations = 999, seed = 1) {
  const rand = seeded(seed)
  const n = coords.length
  const fast = arrowR2(coords)
  return table[0].flatMap((_, j) => {
    const v = table.map((r) => r[j])
    const fit = fitArrow(coords.map((c, i) => ({ x: c[0], y: c[1], v: v[i] })))
    if (!fit) return []
    if (fast && v.every(finite)) {
      // BioChartist: the axes do not change between permutations, only the species does
      let over = 0
      const order = Float64Array.from(v)
      for (let k = 0; k < permutations; k++) {
        for (let i = n - 1; i > 0; i--) {
          const r = Math.floor(rand() * (i + 1))
          const t = order[i]
          order[i] = order[r]
          order[r] = t
        }
        const r2 = fast(order)
        if (r2 !== null && r2 >= fit.r2 - 1e-12) over++
      }
      return [{ index: j, x: fit.x, y: fit.y, r2: fit.r2, p: (over + 1) / (permutations + 1) }]
    }
    let over = 0
    const order = v.slice()
    for (let k = 0; k < permutations; k++) {
      for (let i = n - 1; i > 0; i--) {
        const r = Math.floor(rand() * (i + 1))
        ;[order[i], order[r]] = [order[r], order[i]]
      }
      const f = fitArrow(coords.map((c, i) => ({ x: c[0], y: c[1], v: order[i] })))
      if (f && f.r2 >= fit.r2 - 1e-12) over++
    }
    return [{ index: j, x: fit.x, y: fit.y, r2: fit.r2, p: (over + 1) / (permutations + 1) }]
  })
}

/**
 * Everything the chart needs from a table of abundances.
 * @param rows [{abund: [...], group}] one per sample
 * @param options {method: 'pcoa'|'nmds', distance, transform, permutations, axes: [0, 1]}
 * @returns {{coords, titles, proportion, stress, test, problem}} coords[i] = [x, y] of sample i;
 *   problem is a short text when it cannot be done
 */
export function ordinate(rows, { method = 'pcoa', distance = 'bray', transform = 'none', permutations = 999, axes = [0, 1], groups = true, dispersion = true, pairs = true, adjust = 'holm', species = false } = {}) {
  const n = rows.length
  if (n < 4) return { problem: { kind: 'few', text: 'At least 4 samples are needed' } }
  if (n > MAX_SAMPLES) return { problem: { kind: 'many', text: `Too many samples for this (${n}): the limit is ${MAX_SAMPLES}` } }
  const width = Math.max(...rows.map((r) => r.abund.length))
  if (width < 2) return { problem: { kind: 'columns', text: 'Choose two or more abundance columns' } }
  const table = abundanceTable(rows.map((r) => r.abund), transform)
  const dist = distanceMatrix(table, distance)
  let coords
  let proportion = null
  let stress = null
  if (method === 'nmds') {
    const r = nmds(dist)
    coords = r.coords
    stress = r.stress
  } else {
    const r = pcoa(dist, 3)
    proportion = axes.map((a) => r.proportion[a])
    coords = r.coords.map((c) => axes.map((a) => c[a]))
  }
  // the test uses the samples that have a group
  const labels = rows.map((r) => r.group)
  const keep = rows.map((_, i) => i).filter((i) => labels[i] !== undefined && labels[i] !== null && labels[i] !== '')
  const sub = keep.map((i) => keep.map((j) => dist[i][j]))
  const subLabels = keep.map((i) => String(labels[i]))
  const test = groups && keep.length >= 4 ? permanova(sub, subLabels, permutations) : null
  const disp = test && dispersion ? permdisp(sub, subLabels, permutations) : null
  // with two groups the pair is the whole test
  const pairTests = test && pairs && test.groups > 2 ? pairwisePermanova(sub, subLabels, permutations, 1, adjust) : null
  const vectors = species ? speciesVectors(coords, distance === 'hellinger' ? hellinger(table) : table, permutations) : null
  return { coords, proportion, stress, test, disp, pairs: pairTests, adjust, vectors, method, distance, axes, problem: null }
}
