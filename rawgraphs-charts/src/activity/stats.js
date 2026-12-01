// BioChartist: daily activity as a von Mises kernel density, and the overlap of two
// activities (Ridout & Linkie 2009). The bandwidth follows Taylor's (2008) rule with the
// largest concentration of the first three harmonics, so two daily peaks are not smoothed away.
import { resultant } from '../circular'

const TAU = 2 * Math.PI

/** exp(-x) times the modified Bessel function I_order(x), for x >= 0. */
export function besselScaled(order, x) {
  if (x <= 30) {
    let term = 1
    for (let k = 1; k <= order; k++) term *= x / 2 / k
    let sum = term
    for (let k = 1; k < 200 && term > sum * 1e-16; k++) {
      term *= (x * x) / 4 / (k * (k + order))
      sum += term
    }
    return sum * Math.exp(-x)
  }
  const mu = 4 * order * order
  let term = 1
  let sum = 1
  for (let k = 1; k <= 8; k++) {
    term *= -(mu - (2 * k - 1) ** 2) / (k * 8 * x)
    sum += term
  }
  return sum / Math.sqrt(TAU * x)
}

/** Concentration of a von Mises distribution from its mean resultant length (Fisher 1993). */
export function concentration(r) {
  if (r < 0.53) return 2 * r + r ** 3 + (5 * r ** 5) / 6
  if (r < 0.85) return -0.4 + 1.39 * r + 0.43 / (1 - r)
  return 1 / Math.max(1e-4, r ** 3 - 4 * r ** 2 + 3 * r)
}

/** The concentration of the kernel: the larger, the less smoothing. */
export function bandwidth(angles) {
  const n = angles.length
  const kappa = Math.max(...[1, 2, 3].map((k) => concentration(resultant(angles, k).length / n)))
  const nu = Math.pow(
    (3 * n * kappa * kappa * besselScaled(2, 2 * kappa)) / (4 * Math.sqrt(Math.PI) * besselScaled(0, kappa) ** 2),
    0.4
  )
  return Math.min(500, nu)
}

// records of the same minute are added together: large files stay quick
function compact(angles) {
  const counts = new Map()
  angles.forEach((a) => counts.set(a, (counts.get(a) || 0) + 1))
  return { at: Array.from(counts.keys()), weight: Array.from(counts.values()), n: angles.length }
}

function densityOf(sample, nu, where) {
  const norm = sample.n * TAU * besselScaled(0, nu)
  return where.map((x) => {
    let sum = 0
    for (let i = 0; i < sample.at.length; i++) sum += sample.weight[i] * Math.exp(nu * (Math.cos(x - sample.at[i]) - 1))
    return sum / norm
  })
}

export const circleGrid = (steps) => Array.from({ length: steps }, (_, i) => (TAU * i) / steps)

/** Density per radian at each angle of `where`. */
export function activityDensity(angles, where, nu = bandwidth(angles)) {
  return densityOf(compact(angles), nu, where)
}

const GRID = circleGrid(256)

// area shared by the two densities (for small samples)
function delta1(a, b) {
  const f = densityOf(compact(a), bandwidth(a) / 0.8, GRID)
  const g = densityOf(compact(b), bandwidth(b) / 0.8, GRID)
  return (f.reduce((s, v, i) => s + Math.min(v, g[i]), 0) * TAU) / GRID.length
}

// mean ratio of the densities at the records themselves (for large samples)
function delta4(a, b) {
  const [A, B] = [compact(a), compact(b)]
  const [ka, kb] = [bandwidth(a), bandwidth(b)]
  const half = (own, other, nuOwn, nuOther) => {
    const f = densityOf(own, nuOwn, own.at)
    const g = densityOf(other, nuOther, own.at)
    return own.at.reduce((s, _, i) => s + own.weight[i] * Math.min(1, g[i] / f[i]), 0) / own.n
  }
  return (half(A, B, ka, kb) + half(B, A, kb, ka)) / 2
}

function lcg(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Coefficient of overlap (0: never active at the same time, 1: same activity).
 * Delta1 when the smaller sample has fewer than 75 records, Delta4 otherwise. The 95%
 * interval is the estimate ± 1.96 times the standard deviation of a bootstrap.
 * @returns {null | {estimator: 1|4, value, lower, upper}} null with fewer than 3 records in a sample
 */
export function overlap(a, b, reps = 200, seed = 11) {
  if (a.length < 3 || b.length < 3) return null
  const estimator = Math.min(a.length, b.length) < 75 ? 1 : 4
  const estimate = estimator === 1 ? delta1 : delta4
  const value = Math.min(1, estimate(a, b))
  if (!reps) return { estimator, value, lower: NaN, upper: NaN }
  const rand = lcg(seed)
  const again = (list) => list.map(() => list[Math.floor(rand() * list.length)])
  const boot = Array.from({ length: reps }, () => estimate(again(a), again(b)))
  const mean = boot.reduce((s, v) => s + v, 0) / reps
  const sd = Math.sqrt(boot.reduce((s, v) => s + (v - mean) ** 2, 0) / (reps - 1))
  return { estimator, value, lower: Math.max(0, value - 1.96 * sd), upper: Math.min(1, value + 1.96 * sd) }
}
