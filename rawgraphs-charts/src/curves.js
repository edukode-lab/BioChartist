// BioChartist: curved trends: polynomials by least squares and LOWESS (Cleveland's local regression).
import { linearFit } from './regression/stats'
import { tCritical95 } from './significance/stats'
import { fUpper } from './significance/significance'
import { invert } from './linalg'

const finite = (points) => points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
const SUP = ['', '', '²', '³']

const number = (v) => {
  const a = Math.abs(v)
  return a >= 10000 || (a < 0.01 && a > 0) ? v.toPrecision(3) : String(+v.toPrecision(3))
}

/** "y = 0.5·x² − 2·x + 3" from the coefficients of 1, x, x², … */
export function polynomialText(coefficients, yName = 'y', xName = 'x') {
  let text = ''
  for (let k = coefficients.length - 1; k >= 0; k--) {
    const c = coefficients[k]
    const size = number(Math.abs(c))
    const term = k === 0 ? size : `${size}·${xName}${SUP[k]}`
    if (!text) text = (c < 0 ? '−' : '') + term
    else text += ` ${c < 0 ? '−' : '+'} ${term}`
  }
  return `${yName} = ${text}`
}

/**
 * Least squares polynomial.
 * @returns {null | {kind, degree, n, r2, p, s, coefficients, at}} coefficients of 1, x, x², …;
 *   p is the F test of the whole curve; at(x) gives {y, ci, pi, sd} (95% half widths). null
 *   without more points than coefficients and enough different x values.
 */
export function polynomialFit(points, degree = 2) {
  const pts = finite(points)
  const n = pts.length
  const k = degree + 1
  if (n <= k || new Set(pts.map((p) => p.x)).size < k) return null
  // fitted on the standardized x, which keeps the numbers small (years, large counts)
  const mean = pts.reduce((a, p) => a + p.x, 0) / n
  const scale = Math.sqrt(pts.reduce((a, p) => a + (p.x - mean) ** 2, 0) / (n - 1))
  const powers = (x) => Array.from({ length: k }, (_, j) => ((x - mean) / scale) ** j)
  const rows = pts.map((p) => powers(p.x))
  const inverse = invert(
    Array.from({ length: k }, (_, i) => Array.from({ length: k }, (__, j) => rows.reduce((a, r) => a + r[i] * r[j], 0)))
  )
  if (!inverse) return null
  const xy = Array.from({ length: k }, (_, i) => rows.reduce((a, r, m) => a + r[i] * pts[m].y, 0))
  const beta = inverse.map((row) => row.reduce((a, v, j) => a + v * xy[j], 0))
  const value = (row) => row.reduce((a, v, j) => a + v * beta[j], 0)
  const ybar = pts.reduce((a, p) => a + p.y, 0) / n
  const total = pts.reduce((a, p) => a + (p.y - ybar) ** 2, 0)
  const rss = pts.reduce((a, p, m) => a + (p.y - value(rows[m])) ** 2, 0)
  const df = n - k
  const s = Math.sqrt(rss / df)
  const r2 = total > 0 ? 1 - rss / total : 1
  const p = rss > 0 ? fUpper((total - rss) / degree / (rss / df), degree, df) : 0
  const t = tCritical95(df)
  // expand the standardized polynomial back into powers of x
  const coefficients = new Array(k).fill(0)
  beta.forEach((b, j) => {
    let choose = 1
    for (let i = 0; i <= j; i++) {
      coefficients[i] += (b / scale ** j) * choose * (-mean) ** (j - i)
      choose = (choose * (j - i)) / (i + 1)
    }
  })
  return {
    kind: 'polynomial',
    degree,
    n,
    r2,
    p,
    s,
    coefficients,
    at: (x) => {
      const row = powers(x)
      const lever = row.reduce((a, v, i) => a + v * inverse[i].reduce((b, w, j) => b + w * row[j], 0), 0)
      return { y: value(row), ci: t * s * Math.sqrt(lever), pi: t * s * Math.sqrt(1 + lever), sd: s }
    },
  }
}

const median = (values) => {
  const v = [...values].sort((a, b) => a - b)
  const h = v.length >> 1
  return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2
}

/**
 * LOWESS: a straight line fitted around every point with tricube weights, repeated with smaller
 * weights for the outliers (as statsmodels.lowess and R's lowess).
 * @param span share of the points that take part in each local line
 * @returns {null | {kind, n, span, xs, ys, at}} xs are the sorted values of x, ys the curve there
 */
export function lowessFit(points, span = 0.66, iterations = 3) {
  const pts = finite(points).sort((a, b) => a.x - b.x)
  const n = pts.length
  if (n < 3 || pts[0].x === pts[n - 1].x) return null
  const share = Math.min(1, Math.max(0.05, Number(span) || 0.66))
  const k = Math.min(n, Math.max(2, Math.floor(share * n + 1e-10)))
  const x = pts.map((p) => p.x)
  const y = pts.map((p) => p.y)
  let robust = new Array(n).fill(1)
  const fitted = new Array(n)
  for (let it = 0; it <= iterations; it++) {
    let left = 0
    for (let i = 0; i < n; i++) {
      while (left + k < n && x[i] > (x[left] + x[left + k]) / 2) left++
      const radius = Math.max(x[i] - x[left], x[left + k - 1] - x[i])
      const near = []
      let sum = 0
      // the window, and any later point tied at its edge
      for (let j = left; j < n; j++) {
        const d = radius > 0 ? Math.abs(x[j] - x[i]) / radius : x[j] === x[i] ? 0 : 2
        if (j >= left + k && d >= 1) break
        const w = d < 1 ? (1 - d ** 3) ** 3 * robust[j] : 0
        if (w > 0) near.push([j, w])
        sum += w
      }
      if (near.length < 2) {
        fitted[i] = y[i]
        continue
      }
      let mx = 0
      near.forEach(([j, w]) => (mx += (w / sum) * x[j]))
      let sxx = 0
      near.forEach(([j, w]) => (sxx += (w / sum) * (x[j] - mx) ** 2))
      fitted[i] = near.reduce((a, [j, w]) => {
        const slope = sxx > 1e-12 ? ((x[i] - mx) * (x[j] - mx)) / sxx : 0
        return a + (w / sum) * (1 + slope) * y[j]
      }, 0)
    }
    if (it === iterations) break
    const residuals = y.map((v, i) => Math.abs(v - fitted[i]))
    const m = median(residuals)
    robust = residuals.map((r) => {
      const u = m > 0 ? r / (6 * m) : r > 0 ? 1 : 0
      return u >= 1 ? 0 : (1 - u * u) ** 2
    })
  }
  return {
    kind: 'lowess',
    n,
    span: share,
    xs: x,
    ys: [...fitted],
    at: (v) => {
      let i = 1
      while (i < n - 1 && x[i] < v) i++
      const step = x[i] - x[i - 1]
      const f = step > 0 ? Math.min(1, Math.max(0, (v - x[i - 1]) / step)) : 1
      return { y: fitted[i - 1] + f * (fitted[i] - fitted[i - 1]), ci: NaN, pi: NaN, sd: NaN }
    },
  }
}

/** The curve of the chosen shape: 'linear' | 'poly2' | 'poly3' | 'lowess'. */
export function fitCurve(points, shape = 'linear', span) {
  if (shape === 'poly2' || shape === 'poly3') return polynomialFit(points, shape === 'poly2' ? 2 : 3)
  if (shape === 'lowess') return lowessFit(points, span)
  return linearFit(points)
}

/** The x values a fitted curve is drawn through, between a and b. */
export function curveXs(fit, a, b, steps) {
  if (fit.kind === 'lowess') return [...new Set(fit.xs)]
  const n = steps || (fit.kind === 'polynomial' ? 80 : 40)
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}

/** The shapes a trend can take, for the option lists. */
export const SHAPES = [
  { label: 'Straight line (least squares)', value: 'linear' },
  { label: 'Polynomial of degree 2', value: 'poly2' },
  { label: 'Polynomial of degree 3', value: 'poly3' },
  { label: 'LOWESS (local regression)', value: 'lowess' },
]
