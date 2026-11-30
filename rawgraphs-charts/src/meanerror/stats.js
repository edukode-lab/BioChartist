// BioChartist: summary statistics for the mean ± error chart. No dependencies,
// so the app can test them directly.

// two-sided 95 % critical values of Student's t for 1..30 degrees of freedom
const T975 = [
  12.7062, 4.3027, 3.1824, 2.7764, 2.5706, 2.4469, 2.3646, 2.306, 2.2622,
  2.2281, 2.201, 2.1788, 2.1604, 2.1448, 2.1314, 2.1199, 2.1098, 2.1009,
  2.093, 2.086, 2.0796, 2.0739, 2.0687, 2.0639, 2.0595, 2.0555, 2.0518,
  2.0484, 2.0452, 2.0423,
]

/** 0.975 quantile of Student's t with df degrees of freedom. */
export function tCritical95(df) {
  if (!(df >= 1)) return NaN
  if (df <= 30 && Number.isInteger(df)) return T975[df - 1]
  // Cornish-Fisher expansion around the normal quantile, exact to 4 decimals for df > 30
  const z = 1.959964
  const z3 = z ** 3
  const z5 = z ** 5
  const z7 = z ** 7
  return (
    z +
    (z3 + z) / (4 * df) +
    (5 * z5 + 16 * z3 + 3 * z) / (96 * df ** 2) +
    (3 * z7 + 19 * z5 + 17 * z3 - 15 * z) / (384 * df ** 3)
  )
}

/**
 * Mean, sample standard deviation (n - 1), standard error and the half width
 * of the 95 % confidence interval of a list of numbers. Values that are not
 * finite numbers are left out. With one value the spread is NaN.
 */
export function summarize(values) {
  const v = values.filter((x) => typeof x === 'number' && Number.isFinite(x))
  const n = v.length
  if (!n) return { n: 0, mean: NaN, sd: NaN, se: NaN, ci95: NaN }
  const mean = v.reduce((a, b) => a + b, 0) / n
  if (n < 2) return { n, mean, sd: NaN, se: NaN, ci95: NaN }
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1))
  const se = sd / Math.sqrt(n)
  return { n, mean, sd, se, ci95: se * tCritical95(n - 1) }
}

/** The error half width for the chosen kind: 'sd' | 'se' | 'ci95'. */
export function errorOf(stats, kind) {
  return kind === 'se' ? stats.se : kind === 'ci95' ? stats.ci95 : stats.sd
}
