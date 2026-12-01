// BioChartist: Gaussian kernel density estimate of a list of numbers, no dependencies.

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length

/** Linear-interpolated quantile of a sorted list (the same rule as numpy percentile). */
export function quantileSorted(sorted, p) {
  const k = (sorted.length - 1) * p
  const lo = Math.floor(k)
  const hi = Math.ceil(k)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (k - lo)
}

/**
 * Bandwidth of the rule of thumb of Silverman: 0.9 min(sd, IQR / 1.34) n^(-1/5).
 * `smoothing` scales it (100 = the rule itself, 50 = half, 200 = twice).
 */
export function silvermanBandwidth(values, smoothing = 100) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b)
  const n = v.length
  if (n < 2) return NaN
  const m = mean(v)
  const sd = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1))
  const iqr = quantileSorted(v, 0.75) - quantileSorted(v, 0.25)
  const spread = Math.min(sd, iqr / 1.34) || sd
  const span = v[n - 1] - v[0]
  const rule = spread ? 0.9 * spread * Math.pow(n, -0.2) : span / 40
  return Math.max(rule * ((smoothing || 100) / 100), span / 400, 1e-9)
}

/** Density at x: the mean of Gaussian bumps of width h centred on the values. */
export function densityAt(values, h, x) {
  const norm = 1 / (h * Math.sqrt(2 * Math.PI))
  let s = 0
  for (const v of values) s += Math.exp(-0.5 * ((x - v) / h) ** 2)
  return (s * norm) / values.length
}

/**
 * The density curve over [lo, hi].
 * @returns {{x: number, d: number}[]}
 */
export function densityCurve(values, h, lo, hi, points = 120) {
  return Array.from({ length: points + 1 }, (_, i) => {
    const x = lo + ((hi - lo) * i) / points
    return { x, d: densityAt(values, h, x) }
  })
}
