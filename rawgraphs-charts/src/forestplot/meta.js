// BioChartist: pooled effect of a set of studies from their estimates and 95% intervals.
import { chi2Upper } from '../significance/significance'

const Z975 = 1.959964

/**
 * Inverse-variance pooling, fixed effect and random effects (DerSimonian-Laird).
 * The standard error of each study comes from the width of its 95% interval, as the
 * estimates of a published forest plot do. With `log` the estimates are ratios (odds, risk or
 * hazard ratios): they are pooled on the log scale and returned as ratios.
 * A study that already has its standard error (`se`, of the logarithm for ratios) uses it.
 * @param {{estimate: number, lower?: number, upper?: number, se?: number}[]} studies
 * @returns {null | {k, fixed: {estimate, lower, upper, se}, random: {estimate, lower, upper, se},
 *   Q, df, p, i2, tau2}}  null with fewer than 2 usable studies
 */
export function pool(studies, { log = false } = {}) {
  const f = log ? Math.log : (v) => v
  const g = log ? Math.exp : (v) => v
  const rows = studies
    .map((s) => ({ y: f(s.estimate), se: s.se !== undefined ? s.se : (f(s.upper) - f(s.lower)) / (2 * Z975) }))
    .filter((r) => Number.isFinite(r.y) && Number.isFinite(r.se) && r.se > 0)
  const k = rows.length
  if (k < 2) return null
  const w = rows.map((r) => 1 / (r.se * r.se))
  const sw = w.reduce((a, b) => a + b, 0)
  const yFixed = rows.reduce((a, r, i) => a + w[i] * r.y, 0) / sw
  const Q = rows.reduce((a, r, i) => a + w[i] * (r.y - yFixed) ** 2, 0)
  const df = k - 1
  const sw2 = w.reduce((a, b) => a + b * b, 0)
  const tau2 = Math.max(0, (Q - df) / (sw - sw2 / sw))
  const wr = rows.map((r) => 1 / (r.se * r.se + tau2))
  const swr = wr.reduce((a, b) => a + b, 0)
  const yRandom = rows.reduce((a, r, i) => a + wr[i] * r.y, 0) / swr
  const summary = (y, se) => ({ estimate: g(y), lower: g(y - Z975 * se), upper: g(y + Z975 * se), se })
  return {
    k,
    fixed: summary(yFixed, 1 / Math.sqrt(sw)),
    random: summary(yRandom, 1 / Math.sqrt(swr)),
    Q,
    df,
    p: chi2Upper(Q, df),
    i2: Q > 0 ? Math.max(0, (Q - df) / Q) : 0,
    tau2,
  }
}
