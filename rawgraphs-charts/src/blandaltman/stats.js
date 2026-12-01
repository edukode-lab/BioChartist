// BioChartist: agreement between two measurements (Bland and Altman 1986, 1999).
import { summarize, tCritical95 } from '../significance/stats'
import { toNumber } from '../statchart'

/**
 * @param pairs   [{a, b}]
 * @param options percent: differences as a percentage of the mean of the pair
 *                k: half width of the limits of agreement in standard deviations
 * @returns {{points, n, bias, sd, upper, lower, ciBias, ciLimit}} points are the rows with their
 *   mean (x) and difference (y); the ci values are half widths of 95% intervals (NaN with n < 2)
 */
export function blandAltman(pairs, { percent = false, k = 1.96 } = {}) {
  const points = pairs
    .map((d) => {
      const a = toNumber(d.a)
      const b = toNumber(d.b)
      const x = (a + b) / 2
      return { ...d, x, y: percent ? (100 * (a - b)) / x : a - b }
    })
    .filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y))
  const s = summarize(points.map((d) => d.y))
  const t = s.n > 1 ? tCritical95(s.n - 1) : NaN
  return {
    points,
    n: s.n,
    bias: s.mean,
    sd: s.sd,
    upper: s.mean + k * s.sd,
    lower: s.mean - k * s.sd,
    ciBias: s.ci95,
    ciLimit: t * s.sd * Math.sqrt(1 / s.n + (k * k) / (2 * (s.n - 1))),
  }
}
