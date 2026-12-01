// BioChartist: ordinary least squares line with its confidence and prediction intervals.
import { tTwoSided } from '../significance/significance'
import { tCritical95 } from '../significance/stats'

/**
 * Straight line y = a + b x through the points, with the numbers a paper reports.
 * @param {{x: number, y: number}[]} points  (points that are not finite are left out)
 * @returns {null | {n, slope, intercept, r, r2, p, se, df, s, xbar, sxx, at: (x) => {y, ci, pi}}}
 *   null with fewer than 3 points or no spread in x. `ci` and `pi` are the half widths of the 95 %
 *   confidence interval of the line and of the prediction interval for a new observation.
 */
export function linearFit(points) {
  const pts = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
  const n = pts.length
  if (n < 3) return null
  const xbar = pts.reduce((a, p) => a + p.x, 0) / n
  const ybar = pts.reduce((a, p) => a + p.y, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  pts.forEach((p) => {
    sxx += (p.x - xbar) ** 2
    sxy += (p.x - xbar) * (p.y - ybar)
    syy += (p.y - ybar) ** 2
  })
  if (!(sxx > 0)) return null
  const slope = sxy / sxx
  const intercept = ybar - slope * xbar
  const df = n - 2
  const rss = Math.max(0, syy - slope * sxy)
  const s = Math.sqrt(rss / df)
  const se = s / Math.sqrt(sxx)
  const r2 = syy > 0 ? 1 - rss / syy : 1
  const r = syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN
  // a perfect line has no residual: the test statistic is infinite and p is 0
  const p = se > 0 ? tTwoSided(slope / se, df) : 0
  const t = tCritical95(df)
  return {
    n,
    slope,
    intercept,
    r,
    r2,
    p,
    se,
    df,
    s,
    xbar,
    sxx,
    at: (x) => {
      const lever = 1 / n + (x - xbar) ** 2 / sxx
      return {
        y: intercept + slope * x,
        ci: t * s * Math.sqrt(lever),
        pi: t * s * Math.sqrt(1 + lever),
        // one standard deviation of the residuals: the same width all along the line
        sd: s,
      }
    },
  }
}
