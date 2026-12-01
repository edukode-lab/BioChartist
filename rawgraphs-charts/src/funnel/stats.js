// BioChartist: the studies of a funnel plot and Egger's regression test of its asymmetry
import { toNumber } from '../statchart'
import { tTwoSided } from '../significance/significance'

export const Z975 = 1.959964

/**
 * Each study with its effect on the analysis scale (the logarithm for ratios) and its
 * standard error: the one given, else the width of the 95% interval divided by 3.92.
 * @returns {{...row, y: number, se: number}[]} studies without a positive error are left out
 */
export function studies(rows, { log = false, hasError = false } = {}) {
  const f = log ? (v) => (v > 0 ? Math.log(v) : NaN) : (v) => v
  return rows
    .map((d) => ({
      ...d,
      y: f(toNumber(d.estimate)),
      se: hasError ? toNumber(d.stderr) : (f(toNumber(d.upper)) - f(toNumber(d.lower))) / (2 * Z975),
    }))
    .filter((d) => Number.isFinite(d.y) && Number.isFinite(d.se) && d.se > 0)
}

/**
 * Egger et al. (1997): least squares of effect / error on 1 / error. An intercept away from
 * zero tells of a funnel that is not symmetric.
 * @returns {null | {k, intercept, se, t, df, p, slope}} null with fewer than 3 studies or
 *   when every study has the same error
 */
export function egger(list) {
  const k = list.length
  if (k < 3) return null
  const x = list.map((d) => 1 / d.se)
  const z = list.map((d) => d.y / d.se)
  const mean = (v) => v.reduce((a, b) => a + b, 0) / k
  const [mx, mz] = [mean(x), mean(z)]
  let sxx = 0
  let sxz = 0
  for (let i = 0; i < k; i++) {
    sxx += (x[i] - mx) ** 2
    sxz += (x[i] - mx) * (z[i] - mz)
  }
  if (!(sxx > 1e-12 * mx * mx * k)) return null
  const slope = sxz / sxx
  const intercept = mz - slope * mx
  const rss = z.reduce((a, v, i) => a + (v - intercept - slope * x[i]) ** 2, 0)
  const se = Math.sqrt((rss / (k - 2)) * (1 / k + (mx * mx) / sxx))
  const t = se > 0 ? intercept / se : 0
  return { k, intercept, se, t, df: k - 2, p: se > 0 ? tTwoSided(t, k - 2) : 1, slope }
}
