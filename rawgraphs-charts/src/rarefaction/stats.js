// BioChartist: sample-based (incidence) rarefaction and Chao2 extrapolation. No dependencies.
// units: one array of species ids (0..nSpecies-1) per sampling unit.

function lcg(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

// Q[k]: number of species found in exactly k units
function frequencies(counts, T) {
  const Q = new Array(T + 2).fill(0)
  for (let j = 0; j < counts.length; j++) if (counts[j] > 0) Q[counts[j]]++
  return Q
}

// expected richness in m units: rarefaction when m <= T, Chao2 extrapolation beyond
function expected(Q, T, m) {
  let sObs = 0
  for (let k = 1; k <= T; k++) sObs += Q[k]
  if (m >= T) {
    if (m === T) return sObs
    const q1 = Q[1]
    const q2 = Q[2]
    const q0 =
      ((T - 1) / T) * (q2 > 0 ? (q1 * q1) / (2 * q2) : (q1 * (q1 - 1)) / 2)
    if (!(q0 > 0) || !(q1 > 0)) return sObs
    return sObs + q0 * (1 - Math.pow(1 - q1 / (T * q0 + q1), m - T))
  }
  // probability that a species found in k units is missed by m units: C(T-k, m) / C(T, m),
  // through the gamma function so m can be fractional and the curve comes out smooth
  const lgT = lgamma(T + 1) - lgamma(T - m + 1)
  let s = 0
  for (let k = 1; k <= T; k++) {
    if (!Q[k]) continue
    const room = T - k - m + 1
    const absent = room > 0 ? Math.exp(lgamma(T - k + 1) - lgamma(room) - lgT) : 0
    s += Q[k] * (1 - absent)
  }
  return s
}

// log gamma (Lanczos approximation)
const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
]
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x)
  x -= 1
  let a = 0.99999999999980993
  const t = x + 7.5
  for (let i = 0; i < 8; i++) a += LANCZOS[i] / (x + i + 1)
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a)
}

// estimated sample coverage of the T units (Chao & Jost 2012, incidence data)
function coverage(Q, T) {
  let u = 0
  for (let k = 1; k <= T; k++) u += k * Q[k]
  const q1 = Q[1]
  const q2 = Q[2]
  if (!u || !q1) return 1
  // a single unit has no doubletons to go by: the coverage cannot be estimated
  if (T < 2) return NaN
  return 1 - (q1 / u) * (((T - 1) * q1) / ((T - 1) * q1 + 2 * q2))
}

// curve over m = 1..maxM on a fine grid (so it draws smooth) with a bootstrap
// (resampling the units) 95% interval
export function rarefaction(units, nSpecies, maxM, reps = 100, seed = 7) {
  const T = units.length
  const M = Math.max(T, Math.round(maxM))
  const step = Math.max(0.25, (M - 1) / 200)
  const grid = []
  for (let m = 1; m < M; m += step) grid.push(m)
  grid.push(M)
  if (!grid.includes(T)) grid.push(T)
  grid.sort((a, b) => a - b)

  const tally = (pick) => {
    const counts = new Int32Array(nSpecies)
    for (let i = 0; i < T; i++) {
      const u = units[pick(i)]
      for (let j = 0; j < u.length; j++) counts[u[j]]++
    }
    return frequencies(counts, T)
  }
  const Q = tally((i) => i)
  const est = grid.map((m) => expected(Q, T, m))

  const sum = new Array(grid.length).fill(0)
  const sum2 = new Array(grid.length).fill(0)
  const next = lcg(seed)
  const n = T > 1 ? reps : 0
  for (let r = 0; r < n; r++) {
    const Qb = tally(() => Math.floor(next() * T))
    grid.forEach((m, i) => {
      const v = expected(Qb, T, m)
      sum[i] += v
      sum2[i] += v * v
    })
  }
  const sd = grid.map((_, i) => {
    const mean = n ? sum[i] / n : 0
    return n ? Math.sqrt(Math.max(0, sum2[i] / n - mean * mean)) : 0
  })
  // the spread of a bootstrap is noisy from point to point: average it over about two units
  const half = Math.max(1, Math.round(2 / step))
  const smooth = sd.map((_, i) => {
    let a = 0
    let c = 0
    for (let j = Math.max(0, i - half); j <= Math.min(sd.length - 1, i + half); j++) {
      a += sd[j]
      c++
    }
    return a / c
  })
  const curve = grid.map((m, i) => ({
    m,
    y: est[i],
    lo: Math.max(0, est[i] - 1.96 * smooth[i]),
    hi: est[i] + 1.96 * smooth[i],
  }))
  let observed = 0
  for (let k = 1; k <= T; k++) observed += Q[k]
  return { T, observed, coverage: coverage(Q, T), curve }
}
