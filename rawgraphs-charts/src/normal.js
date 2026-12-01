// BioChartist: quantile of the standard normal distribution.
import { normCdf } from './significance/significance'

const A = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
const B = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
const C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
const D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]

const poly = (c, x) => c.reduce((a, k) => a * x + k, 0)

/** Inverse of the normal CDF: Acklam's rational approximation plus one Halley step. */
export function normQuantile(p) {
  if (!(p > 0 && p < 1)) return p === 0 ? -Infinity : p === 1 ? Infinity : NaN
  if (p > 0.5) return -normQuantile(1 - p)
  let x
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p))
    x = poly(C, q) / (poly(D, q) * q + 1)
  } else {
    const q = p - 0.5
    const r = q * q
    x = (poly(A, r) * q) / (poly(B, r) * r + 1)
  }
  const e = normCdf(x) - p
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2)
  return x - u / (1 + (x * u) / 2)
}
