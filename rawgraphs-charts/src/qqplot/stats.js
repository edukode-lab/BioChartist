// BioChartist: normal quantile-quantile points, their reference line and the Shapiro-Wilk test.
import { normCdf } from '../significance/significance'
import { normQuantile } from '../normal'
import { linearFit } from '../regression/stats'

const sortNumbers = (values) => values.filter((v) => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b)

/** Quantile of sorted numbers, linear between the order statistics (R type 7, NumPy default). */
export function quantile(sorted, p) {
  const h = (sorted.length - 1) * p
  const i = Math.floor(h)
  return i + 1 < sorted.length ? sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]) : sorted[i]
}

/** Filliben's estimate of the median of each uniform order statistic, as scipy.stats.probplot. */
export function plottingPositions(n) {
  const last = Math.pow(0.5, 1 / n)
  return Array.from({ length: n }, (_, i) =>
    i === n - 1 ? last : i === 0 ? 1 - last : (i + 1 - 0.3175) / (n + 0.365)
  )
}

/** [{z, y, p}] theoretical normal quantile against sample value, in order. */
export function qqPoints(values) {
  const v = sortNumbers(values)
  return plottingPositions(v.length).map((p, i) => ({ z: normQuantile(p), y: v[i], p }))
}

/**
 * The straight line normal data would follow.
 * @param kind 'quartiles' (through the first and third quartiles, R qqline), 'fit' (least squares,
 *   scipy probplot) or 'moments' (mean and standard deviation)
 * @returns {null | {slope, intercept}}
 */
export function referenceLine(values, kind = 'quartiles') {
  const v = sortNumbers(values)
  const n = v.length
  if (n < 3 || v[0] === v[n - 1]) return null
  if (kind === 'fit') {
    const fit = linearFit(qqPoints(v).map((q) => ({ x: q.z, y: q.y })))
    return fit && { slope: fit.slope, intercept: fit.intercept }
  }
  if (kind === 'moments') {
    const mean = v.reduce((a, b) => a + b, 0) / n
    return { intercept: mean, slope: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) }
  }
  const q1 = quantile(v, 0.25)
  const q3 = quantile(v, 0.75)
  const z = normQuantile(0.75)
  const slope = (q3 - q1) / (2 * z)
  return { slope, intercept: (q1 + q3) / 2 }
}

/** Half width of the 95% pointwise band at the theoretical quantile z, for n values on a line of that slope. */
export function bandHalfWidth(z, n, slope) {
  const p = normCdf(z)
  const density = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)
  return (1.959964 * Math.abs(slope) * Math.sqrt((p * (1 - p)) / n)) / density
}

const horner = (c, x) => c.reduceRight((a, k) => a * x + k, 0)

/**
 * Shapiro-Wilk test of normality (Royston's algorithm AS R94, as R and SciPy).
 * @returns {null | {w, p, n}} null with fewer than 3 values, more than 5000 or no spread
 */
export function shapiroWilk(values) {
  const x = sortNumbers(values)
  const n = x.length
  if (n < 3 || n > 5000 || x[0] === x[n - 1]) return null
  const a = new Array(n).fill(0)
  if (n === 3) {
    a[0] = -Math.SQRT1_2
    a[2] = Math.SQRT1_2
  } else {
    const m = Array.from({ length: n }, (_, i) => normQuantile((i + 1 - 0.375) / (n + 0.25)))
    const mm = m.reduce((s, v) => s + v * v, 0)
    const u = 1 / Math.sqrt(n)
    const an = m[n - 1] / Math.sqrt(mm) + horner([0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056], u)
    let fixed = 1
    let top = 2 * m[n - 1] ** 2
    let used = 2 * an ** 2
    if (n > 5) {
      const an1 = m[n - 2] / Math.sqrt(mm) + horner([0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633], u)
      a[n - 2] = an1
      a[1] = -an1
      fixed = 2
      top += 2 * m[n - 2] ** 2
      used += 2 * an1 ** 2
    }
    const phi = (mm - top) / (1 - used)
    for (let i = fixed; i < n - fixed; i++) a[i] = m[i] / Math.sqrt(phi)
    a[n - 1] = an
    a[0] = -an
  }
  const mean = x.reduce((s, v) => s + v, 0) / n
  const ss = x.reduce((s, v) => s + (v - mean) ** 2, 0)
  const w = Math.min(1, x.reduce((s, v, i) => s + a[i] * (v - mean), 0) ** 2 / ss)
  let p
  if (n === 3) {
    p = Math.max(0, (6 / Math.PI) * (Math.asin(Math.sqrt(w)) - Math.asin(Math.sqrt(0.75))))
  } else {
    const logN = Math.log(n)
    let y = Math.log(1 - w)
    let mu
    let sigma
    if (n <= 11) {
      const gamma = -2.273 + 0.459 * n
      if (y >= gamma) return { w, p: 1e-19, n }
      y = -Math.log(gamma - y)
      mu = horner([0.544, -0.39978, 0.025054, -6.714e-4], n)
      sigma = Math.exp(horner([1.3822, -0.77857, 0.062767, -0.0020322], n))
    } else {
      mu = horner([-1.5861, -0.31082, -0.083751, 0.0038915], logN)
      sigma = Math.exp(horner([-0.4803, -0.082676, 0.0030302], logN))
    }
    p = normCdf(-(y - mu) / sigma)
  }
  return { w, p, n }
}
