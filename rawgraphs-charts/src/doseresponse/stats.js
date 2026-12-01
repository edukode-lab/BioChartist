// BioChartist: four parameter logistic fit of a dose-response curve (least squares).
import { tCritical95 } from '../significance/stats'
import { toNumber } from '../statchart'
import { invert } from '../linalg'

/** The usable measurements: a dose of 0 or more and a response. */
export const doseRows = (rows) =>
  rows
    .map((d) => ({ ...d, dose: toNumber(d.dose), response: toNumber(d.response) }))
    .filter((d) => Number.isFinite(d.dose) && d.dose >= 0 && Number.isFinite(d.response))

// parameters: [bottom, top, log10 of the midpoint, Hill slope]
function model([bottom, top, mid, hill], dose) {
  // a dose of 0 is the limit of ever smaller doses
  if (dose <= 0) {
    const g = hill > 0 ? 0 : hill < 0 ? 1 : 0.5
    return { y: bottom + (top - bottom) * g, d: [1 - g, g, 0, 0] }
  }
  const x = Math.log10(dose)
  const g = 1 / (1 + Math.pow(10, (mid - x) * hill))
  const slope = -Math.LN10 * g * (1 - g) * (top - bottom)
  return { y: bottom + (top - bottom) * g, d: [1 - g, g, slope * hill, slope * (mid - x)] }
}

/** The response of a fitted curve at a dose. */
export const responseAt = (fit, dose) => model([fit.bottom, fit.top, fit.logEc50, fit.hill], dose).y

const sumSquares = (p, rows) => rows.reduce((a, r) => a + (r.response - model(p, r.dose).y) ** 2, 0)

const normalMatrix = (p, rows, free) => {
  const jj = free.map(() => free.map(() => 0))
  const jr = free.map(() => 0)
  rows.forEach((r) => {
    const m = model(p, r.dose)
    free.forEach((a, i) => {
      jr[i] += m.d[a] * (r.response - m.y)
      free.forEach((b, j) => (jj[i][j] += m.d[a] * m.d[b]))
    })
  })
  return { jj, jr }
}

// Levenberg-Marquardt from one starting point
function descend(start, rows, free) {
  let p = [...start]
  let rss = sumSquares(p, rows)
  let lambda = 1e-3
  for (let it = 0; it < 300 && lambda < 1e12; it++) {
    const { jj, jr } = normalMatrix(p, rows, free)
    const inverse = invert(jj.map((row, i) => row.map((v, j) => (i === j ? v * (1 + lambda) + lambda * 1e-9 : v))))
    if (!inverse) {
      lambda *= 10
      continue
    }
    const next = [...p]
    free.forEach((a, i) => (next[a] += inverse[i].reduce((s, v, j) => s + v * jr[j], 0)))
    const nextRss = sumSquares(next, rows)
    if (!(nextRss <= rss)) {
      lambda *= 10
      continue
    }
    const gain = rss - nextRss
    p = next
    rss = nextRss
    lambda = Math.max(lambda / 10, 1e-12)
    if (gain <= 1e-15 * (rss + 1e-30)) break
  }
  return { p, rss }
}

/**
 * @param rows    [{dose, response}] already clean (see doseRows)
 * @param options bottom / top: a number holds that end of the curve fixed
 * @returns {null | {bottom, top, hill, logEc50, ec50, lower, upper, r2, n, rss, inside}} with
 *   the 95% interval of the midpoint (symmetric on the log scale; NaN when it cannot be told) and
 *   inside = the midpoint lies within the tested doses. null with fewer than 4 different doses, a
 *   flat response or no curve that fits better than a flat line.
 */
export function fitDoseResponse(rows, { bottom, top } = {}) {
  const doses = [...new Set(rows.map((r) => r.dose))].sort((a, b) => a - b)
  const positive = doses.filter((d) => d > 0)
  if (doses.length < 4 || positive.length < 3) return null
  const fixed = [bottom, top].map((v) => (Number.isFinite(v) ? v : null))
  const free = [0, 1, 2, 3].filter((i) => i > 1 || fixed[i] === null)
  const n = rows.length
  if (n <= free.length) return null
  const means = doses.map((d) => {
    const own = rows.filter((r) => r.dose === d)
    return own.reduce((a, r) => a + r.response, 0) / own.length
  })
  const low = Math.min(...means)
  const high = Math.max(...means)
  if (!(high > low)) return null
  const mean = rows.reduce((a, r) => a + r.response, 0) / n
  const total = rows.reduce((a, r) => a + (r.response - mean) ** 2, 0)
  const first = Math.log10(positive[0])
  const last = Math.log10(positive[positive.length - 1])

  let best = null
  const starts = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => first + (last - first) * f)
  starts.forEach((mid) => {
    ;[-3, -1, -0.5, 0.5, 1, 3].forEach((hill) => {
      const found = descend([fixed[0] ?? low, fixed[1] ?? high, mid, hill], rows, free)
      if (Number.isFinite(found.rss) && (!best || found.rss < best.rss)) best = found
    })
  })
  if (!best || !(best.rss < total * (1 - 1e-9))) return null
  let [b, t, mid, hill] = best.p
  // (bottom, top, slope) and (top, bottom, -slope) are the same curve: keep the top above
  if (fixed[0] === null && fixed[1] === null && b > t) [b, t, hill] = [t, b, -hill]
  // a midpoint far outside the doses, or a step with no slope to measure, is no answer
  if (mid < first - 2 || mid > last + 2 || Math.abs(hill) > 60) return null

  const df = n - free.length
  const inverse = invert(normalMatrix([b, t, mid, hill], rows, free).jj)
  const variance = inverse ? (inverse[free.indexOf(2)][free.indexOf(2)] * best.rss) / df : NaN
  const half = variance >= 0 ? tCritical95(df) * Math.sqrt(variance) : NaN
  return {
    bottom: b,
    top: t,
    hill,
    logEc50: mid,
    ec50: Math.pow(10, mid),
    lower: Math.pow(10, mid - half),
    upper: Math.pow(10, mid + half),
    r2: 1 - best.rss / total,
    n,
    rss: best.rss,
    inside: mid >= first && mid <= last,
  }
}
