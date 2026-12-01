// BioChartist: pairwise correlations of numeric variables
import { tTwoSided, holm } from '../significance/significance'
import { linkage, leafOrder } from '../clustermap/cluster'

/** Ranks starting at 1; tied values share the mean of their ranks. */
export function ranks(values) {
  const order = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0])
  const out = new Array(values.length)
  for (let i = 0; i < order.length; ) {
    let j = i
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++
    for (let k = i; k <= j; k++) out[order[k][1]] = (i + j) / 2 + 1
    i = j + 1
  }
  return out
}

export function pearson(x, y) {
  const n = x.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += x[i] / n
    my += y[i] / n
  }
  let sxy = 0
  let sxx = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my)
    sxx += (x[i] - mx) * (x[i] - mx)
    syy += (y[i] - my) * (y[i] - my)
  }
  if (!(sxx > 0) || !(syy > 0)) return NaN
  return Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)))
}

/**
 * The correlation of two columns over the rows where both have a number.
 * @returns {{r: number, n: number, p: number}} p is two-sided, from t with n - 2 degrees of freedom
 */
export function correlate(a, b, method = 'pearson') {
  let x = []
  let y = []
  for (let i = 0; i < a.length; i++) {
    if (Number.isFinite(a[i]) && Number.isFinite(b[i])) {
      x.push(a[i])
      y.push(b[i])
    }
  }
  const n = x.length
  if (n < 3) return { r: NaN, n, p: NaN }
  if (method === 'spearman') {
    x = ranks(x)
    y = ranks(y)
  }
  const r = pearson(x, y)
  if (!Number.isFinite(r)) return { r, n, p: NaN }
  const left = 1 - r * r
  const p = left <= 1e-15 ? 0 : tTwoSided(r * Math.sqrt((n - 2) / left), n - 2)
  return { r, n, p }
}

/** Benjamini-Hochberg adjusted p-values (false discovery rate). */
export function benjaminiHochberg(ps) {
  const order = ps.map((p, i) => [p, i]).filter(([p]) => Number.isFinite(p)).sort((x, y) => y[0] - x[0])
  const m = order.length
  const out = ps.map(() => NaN)
  let running = 1
  order.forEach(([p, i], r) => {
    running = Math.min(running, (p * m) / (m - r))
    out[i] = running
  })
  return out
}

/**
 * Every pair of columns. The p-values are adjusted over the distinct pairs.
 * @returns {{r, n, p, adjusted}[][]} the diagonal has r = 1
 */
export function correlationMatrix(columns, { method = 'pearson', adjust = 'none' } = {}) {
  const k = columns.length
  const m = Array.from({ length: k }, () => new Array(k))
  const pairs = []
  for (let i = 0; i < k; i++) {
    m[i][i] = { r: 1, n: columns[i].filter(Number.isFinite).length, p: NaN, adjusted: NaN }
    for (let j = i + 1; j < k; j++) pairs.push([i, j, correlate(columns[i], columns[j], method)])
  }
  const ps = pairs.map((q) => q[2].p)
  const adjusted = adjust === 'holm' ? holm(ps) : adjust === 'bh' ? benjaminiHochberg(ps) : ps
  pairs.forEach(([i, j, c], q) => {
    m[i][j] = m[j][i] = { ...c, adjusted: adjusted[q] }
  })
  return m
}

/** Order that puts the variables that vary together side by side (average linkage on 1 - r). */
export function similarOrder(matrix) {
  const dist = matrix.map((row) => row.map((c) => (Number.isFinite(c.r) ? 1 - c.r : 1)))
  return matrix.length < 3 ? matrix.map((_, i) => i) : leafOrder(linkage(dist, 'average'))
}
