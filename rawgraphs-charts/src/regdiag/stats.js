// BioChartist: least squares with one or more predictors and the numbers that check it (residuals,
// leverage, Cook's distance), plus the LOWESS smoother the diagnostic plots draw.
import { invert } from '../linalg'
import { chi2Upper } from '../significance/significance'
import { normQuantile } from '../normal'

/** Ordinary least squares of y on the columns of xs (an intercept is added). */
function ols(y, xs) {
  const n = y.length
  const k = xs[0].length
  const mean = (f) => {
    let s = 0
    for (let i = 0; i < n; i++) s += f(i)
    return s / n
  }
  // centred predictors keep the normal equations well conditioned
  const xm = Array.from({ length: k }, (_, j) => mean((i) => xs[i][j]))
  const ym = mean((i) => y[i])
  const xc = xs.map((r) => r.map((v, j) => v - xm[j]))
  const xtx = Array.from({ length: k }, (_, a) => Array.from({ length: k }, (__, b) => xc.reduce((s, r) => s + r[a] * r[b], 0)))
  const inv = invert(xtx)
  if (!inv) return null
  const xty = Array.from({ length: k }, (_, a) => xc.reduce((s, r, i) => s + r[a] * (y[i] - ym), 0))
  const beta = inv.map((row) => row.reduce((s, v, b) => s + v * xty[b], 0))
  const fitted = xc.map((r) => ym + r.reduce((s, v, j) => s + v * beta[j], 0))
  const lever = xc.map((r) => 1 / n + r.reduce((s, v, a) => s + v * inv[a].reduce((t, w, b) => t + w * r[b], 0), 0))
  const intercept = ym - beta.reduce((s, b, j) => s + b * xm[j], 0)
  return { beta, intercept, fitted, lever }
}

/**
 * The fit and its diagnostics, as R's lm and plot.lm.
 * @param rows [{y, xs: [..], label, row}] rows with a missing number are left out
 * @returns {null | {n, k, coefficients, intercept, r2, adjR2, sigma, points, shapiro?, bp}}
 *   points: [{row, label, fitted, residual, std, lever, cook}] where std is the standardized
 *   (internally studentized) residual and cook Cook's distance; bp is the studentized Breusch-Pagan
 *   test (Koenker), as statsmodels' het_breuschpagan and R's lmtest::bptest
 */
export function diagnose(rows) {
  const use = rows.filter((r) => Number.isFinite(r.y) && r.xs.length && r.xs.every(Number.isFinite))
  const n = use.length
  const k = use.length ? use[0].xs.length : 0
  const p = k + 1
  if (!k || n < p + 2) return null
  const y = use.map((r) => r.y)
  const fit = ols(y, use.map((r) => r.xs))
  if (!fit) return null
  const resid = y.map((v, i) => v - fit.fitted[i])
  const rss = resid.reduce((s, e) => s + e * e, 0)
  const ym = y.reduce((a, b) => a + b, 0) / n
  const tss = y.reduce((s, v) => s + (v - ym) ** 2, 0)
  const sigma = Math.sqrt(rss / (n - p))
  const points = use.map((r, i) => {
    const h = fit.lever[i]
    const std = h < 1 - 1e-10 && sigma > 0 ? resid[i] / (sigma * Math.sqrt(1 - h)) : NaN
    return { row: r.row, label: r.label, fitted: fit.fitted[i], residual: resid[i], std, lever: h, cook: (std * std * h) / (p * (1 - h)) }
  })
  // Breusch-Pagan: n R² of the squared residuals on the predictors
  const e2 = resid.map((e) => e * e)
  const aux = ols(e2, use.map((r) => r.xs))
  let bp = null
  if (aux) {
    const m = e2.reduce((a, b) => a + b, 0) / n
    const t = e2.reduce((s, v) => s + (v - m) ** 2, 0)
    const r = e2.reduce((s, v, i) => s + (v - aux.fitted[i]) ** 2, 0)
    const lm = t > 0 ? n * (1 - r / t) : 0
    bp = { lm, df: k, p: chi2Upper(lm, k) }
  }
  return {
    n,
    k,
    coefficients: fit.beta,
    intercept: fit.intercept,
    r2: tss > 0 ? 1 - rss / tss : 1,
    adjR2: tss > 0 ? 1 - (rss / (n - p)) / (tss / (n - 1)) : 1,
    sigma,
    points,
    bp,
  }
}

/** Probability points of the normal Q-Q plot, as R's ppoints. */
export function ppoints(n) {
  const a = n <= 10 ? 3 / 8 : 1 / 2
  return Array.from({ length: n }, (_, i) => normQuantile((i + 1 - a) / (n + 1 - 2 * a)))
}

const tricube = (u) => (u >= 1 ? 0 : (1 - u * u * u) ** 3)

/**
 * Cleveland's robust LOWESS, as R's lowess and statsmodels' lowess with delta = 0.
 * @param pts  [{x, y}]
 * @param frac share of the points in each local fit
 * @param iter robustness iterations after the first fit
 * @param delta points this close (in x) to the last one fitted are interpolated, as in R and statsmodels
 * @returns [{x, y}] sorted by x
 */
export function lowess(pts, frac = 2 / 3, iter = 3, delta = 0) {
  const s = pts.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x)
  const n = s.length
  if (n < 3) return s.map((p) => ({ ...p }))
  const x = s.map((p) => p.x)
  const y = s.map((p) => p.y)
  const ns = Math.max(2, Math.min(n, Math.floor(frac * n + 1e-7)))
  const robust = new Array(n).fill(1)
  let out = new Array(n)
  // one buffer for the weights: only the window is written and read (a new array of n per point made
  // the smoother allocate n² numbers)
  const w = new Float64Array(n)
  for (let it = 0; it <= iter; it++) {
    let left = 0
    let right = ns - 1
    const fitAt = (i) => {
      // slide the window of the ns nearest points
      while (right < n - 1 && x[i] - x[left] > x[right + 1] - x[i]) {
        left++
        right++
      }
      const h = Math.max(x[i] - x[left], x[right] - x[i])
      let sw = 0
      for (let j = left; j <= right; j++) {
        const d = Math.abs(x[j] - x[i])
        const t = h > 0 ? (d <= 0.001 * h ? 1 : d <= 0.999 * h ? tricube(d / h) : 0) : 1
        w[j] = t * robust[j]
        sw += w[j]
      }
      if (!(sw > 0)) {
        out[i] = y[i]
        return
      }
      let mx = 0
      let my = 0
      for (let j = left; j <= right; j++) {
        mx += (w[j] * x[j]) / sw
        my += (w[j] * y[j]) / sw
      }
      let sxx = 0
      let sxy = 0
      for (let j = left; j <= right; j++) {
        sxx += w[j] * (x[j] - mx) ** 2
        sxy += w[j] * (x[j] - mx) * (y[j] - my)
      }
      const range = x[n - 1] - x[0]
      out[i] = Math.sqrt(sxx / sw) > 0.001 * range ? my + (sxy / sxx) * (x[i] - mx) : my
    }
    let last = -1
    let i = 0
    while (i < n) {
      fitAt(i)
      for (let j = last + 1; j < i; j++) {
        const t = (x[j] - x[last]) / (x[i] - x[last])
        out[j] = t * out[i] + (1 - t) * out[last]
      }
      last = i
      if (!(delta > 0)) {
        i++
        continue
      }
      let next = last + 1
      for (; next < n; next++) {
        if (x[next] > x[last] + delta) break
        if (x[next] === x[last]) {
          out[next] = out[last]
          last = next
        }
      }
      i = Math.max(last + 1, next - 1)
    }
    if (it === iter) break
    const res = y.map((v, i) => Math.abs(v - out[i]))
    const sorted = [...res].sort((a, b) => a - b)
    const half = Math.floor(n / 2)
    const median = n % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2
    const c = 6 * median
    if (!(c > 0)) break
    res.forEach((r, i) => (robust[i] = r <= 0.001 * c ? 1 : r <= 0.999 * c ? (1 - (r / c) ** 2) ** 2 : 0))
  }
  return s.map((p, i) => ({ x: p.x, y: out[i] }))
}
