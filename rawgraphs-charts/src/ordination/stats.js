// BioChartist: confidence ellipses of the groups of an ordination.
import { fUpper } from '../significance/significance'

/** The f with upper tail `tail` in F(df1, df2), by bisection (fUpper falls as f grows). */
export function fQuantileUpper(tail, df1, df2) {
  let lo = 0
  let hi = 1
  while (fUpper(hi, df1, df2) > tail && hi < 1e12) hi *= 2
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (fUpper(mid, df1, df2) > tail) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/**
 * The ellipse of a group of points.
 *  kind 'data': where `level` of the points are expected to fall (normal theory; the radius is
 *  sqrt(2 F(level; 2, n - 1)), as in the "norm" ellipse of ggplot2)
 *  kind 'mean': the confidence region of the centroid (Hotelling T squared)
 * @returns null with fewer than 3 points or no spread; else
 *   {n, cx, cy, a, b, angle} semi-axes a >= b and the angle of a from the x axis, in radians
 */
export function confidenceEllipse(points, level = 0.95, kind = 'data') {
  const pts = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
  const n = pts.length
  if (n < 3) return null
  const cx = pts.reduce((s, p) => s + p.x, 0) / n
  const cy = pts.reduce((s, p) => s + p.y, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  pts.forEach((p) => {
    sxx += (p.x - cx) ** 2
    sxy += (p.x - cx) * (p.y - cy)
    syy += (p.y - cy) ** 2
  })
  sxx /= n - 1
  sxy /= n - 1
  syy /= n - 1
  const half = (sxx + syy) / 2
  const spread = Math.sqrt(((sxx - syy) / 2) ** 2 + sxy ** 2)
  const l1 = half + spread
  const l2 = half - spread
  if (!(l2 > 1e-12 * Math.max(1, l1))) return null
  const tail = 1 - level
  const radius2 =
    kind === 'mean'
      ? ((2 * (n - 1)) / (n * (n - 2))) * fQuantileUpper(tail, 2, n - 2)
      : 2 * fQuantileUpper(tail, 2, n - 1)
  const r = Math.sqrt(radius2)
  return { n, cx, cy, a: r * Math.sqrt(l1), b: r * Math.sqrt(l2), angle: 0.5 * Math.atan2(2 * sxy, sxx - syy) }
}

/** Points along the ellipse, to draw it as a closed path. */
export function ellipsePoints(e, steps = 90) {
  const c = Math.cos(e.angle)
  const s = Math.sin(e.angle)
  return Array.from({ length: steps }, (_, i) => {
    const t = (2 * Math.PI * i) / steps
    const u = e.a * Math.cos(t)
    const v = e.b * Math.sin(t)
    return { x: e.cx + u * c - v * s, y: e.cy + u * s + v * c }
  })
}
