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
 * @param delta  points closer than this (in x) to the last one fitted are interpolated instead of
 *   fitted, as the delta of statsmodels.lowess and R's lowess (whose default is 1% of the range);
 *   0 fits every point; left out, it is 0 up to 1000 points and 1% of the range of x past that
 *   (fitting every one of 10 000 points took about 20 s)
 * @returns {null | {kind, n, span, xs, ys, at}} xs are the sorted values of x, ys the curve there
 */
export function lowessFit(points, span = 0.66, iterations = 3, delta) {
  const pts = finite(points).sort((a, b) => a.x - b.x)
  const n = pts.length
  if (n < 3 || pts[0].x === pts[n - 1].x) return null
  if (delta === undefined || delta === null) delta = n > 1000 ? 0.01 * (pts[n - 1].x - pts[0].x) : 0
  const share = Math.min(1, Math.max(0.05, Number(span) || 0.66))
  const k = Math.min(n, Math.max(2, Math.floor(share * n + 1e-10)))
  const x = pts.map((p) => p.x)
  const y = pts.map((p) => p.y)
  let robust = new Array(n).fill(1)
  const fitted = new Array(n)
  // the points of each window and their weights, in buffers reused from one point to the next
  const nearJ = new Int32Array(n)
  const nearW = new Float64Array(n)
  for (let it = 0; it <= iterations; it++) {
    let left = 0
    const fitAt = (i) => {
      while (left + k < n && x[i] > (x[left] + x[left + k]) / 2) left++
      const radius = Math.max(x[i] - x[left], x[left + k - 1] - x[i])
      let count = 0
      let sum = 0
      // the window, and any later point tied at its edge
      for (let j = left; j < n; j++) {
        const d = radius > 0 ? Math.abs(x[j] - x[i]) / radius : x[j] === x[i] ? 0 : 2
        if (j >= left + k && d >= 1) break
        const w = d < 1 ? (1 - d ** 3) ** 3 * robust[j] : 0
        if (w > 0) {
          nearJ[count] = j
          nearW[count] = w
          count++
        }
        sum += w
      }
      if (count < 2) {
        fitted[i] = y[i]
        return
      }
      let mx = 0
      for (let c = 0; c < count; c++) mx += (nearW[c] / sum) * x[nearJ[c]]
      let sxx = 0
      for (let c = 0; c < count; c++) sxx += (nearW[c] / sum) * (x[nearJ[c]] - mx) ** 2
      let a = 0
      for (let c = 0; c < count; c++) {
        const j = nearJ[c]
        const slope = sxx > 1e-12 ? ((x[i] - mx) * (x[j] - mx)) / sxx : 0
        a += (nearW[c] / sum) * (1 + slope) * y[j]
      }
      fitted[i] = a
    }
    // as Cleveland's lowess: fit a point, skip the ones within delta of it (tied ones take its value)
    // and draw a straight line over the skipped ones
    let last = -1
    let i = 0
    while (i < n) {
      fitAt(i)
      for (let j = last + 1; j < i; j++) {
        const t = (x[j] - x[last]) / (x[i] - x[last])
        fitted[j] = t * fitted[i] + (1 - t) * fitted[last]
      }
      last = i
      if (!(delta > 0)) {
        i++
        continue
      }
      const cut = x[last] + delta
      let next = last + 1
      for (; next < n; next++) {
        if (x[next] > cut) break
        if (x[next] === x[last]) {
          fitted[next] = fitted[last]
          last = next
        }
      }
      i = Math.max(last + 1, next - 1)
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
      // the first x at or past v (binary search: the curve is drawn at every x, a scan made it n²)
      let lo = 1
      let hi = n - 1
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (x[mid] < v) lo = mid + 1
        else hi = mid
      }
      const i = lo
      const step = x[i] - x[i - 1]
      const f = step > 0 ? Math.min(1, Math.max(0, (v - x[i - 1]) / step)) : 1
      return { y: fitted[i - 1] + f * (fitted[i] - fitted[i - 1]), ci: NaN, pi: NaN, sd: NaN }
    },
  }
}

/** The curve of the chosen shape: 'linear' | 'poly2' | 'poly3' | 'lowess'. */
export function fitCurve(points, shape = 'linear', span, delta) {
  if (shape === 'poly2' || shape === 'poly3') return polynomialFit(points, shape === 'poly2' ? 2 : 3)
  if (shape === 'lowess') return lowessFit(points, span, 3, delta)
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
