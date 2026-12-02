// BioChartist: ROC curve, its area with DeLong's interval and the best cut by Youden's index.
import { toNumber } from '../statchart'
import { normCdf } from '../significance/significance'

const text = (v) => (v === null || v === undefined ? '' : String(v).trim())
const POSITIVE = ['1', 'true', 'yes', 'si', 'sí', 'positive', 'positivo', 'pos', '+', 'case', 'caso', 'disease', 'enfermo', 'present', 'presente']

/**
 * Which value of the real class counts as positive: the one the user wrote, else a usual name for
 * it (1, yes, positive, case…), else the last one in alphabetical order.
 */
export function positiveClass(values, chosen = '') {
  const found = [...new Set(values.map(text).filter((v) => v !== ''))].sort()
  const wanted = text(chosen).toLowerCase()
  if (wanted) return found.find((v) => v.toLowerCase() === wanted) ?? text(chosen)
  return found.find((v) => POSITIVE.includes(v.toLowerCase())) ?? found[found.length - 1]
}

/** Rank of each value among all of them, ties sharing their average (1 based). */
function midranks(values) {
  const order = values.map((v, i) => i).sort((a, b) => values[a] - values[b])
  const ranks = new Array(values.length)
  for (let i = 0; i < order.length; ) {
    let j = i
    while (j + 1 < order.length && values[order[j + 1]] === values[order[i]]) j++
    for (let k = i; k <= j; k++) ranks[order[k]] = (i + j) / 2 + 1
    i = j + 1
  }
  return ranks
}

const variance = (v) => {
  const mean = v.reduce((a, b) => a + b, 0) / v.length
  return v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1)
}

/**
 * @param rows    [{outcome, score}]
 * @param options positive: the class that counts as positive
 *                lowerIsPositive: small scores point to the positive class
 * @returns {null | {positives, negatives, points, auc, se, lower, upper, best}} points go from
 *   (0, 0) to (1, 1) as {fpr, tpr, cut}; best is the point with the largest tpr - fpr; the interval
 *   (DeLong, 95%) is NaN with fewer than 2 of either class. null without both classes.
 */
export function rocCurve(rows, { positive, lowerIsPositive = false } = {}) {
  const sign = lowerIsPositive ? -1 : 1
  const clean = rows
    .map((d) => ({ pos: text(d.outcome) === positive, known: text(d.outcome) !== '', s: sign * toNumber(d.score) }))
    .filter((d) => d.known && Number.isFinite(d.s))
  const x = clean.filter((d) => d.pos).map((d) => d.s)
  const y = clean.filter((d) => !d.pos).map((d) => d.s)
  const m = x.length
  const n = y.length
  if (!m || !n) return null

  const sorted = [...clean].sort((a, b) => b.s - a.s)
  const points = [{ fpr: 0, tpr: 0, cut: null }]
  let tp = 0
  let fp = 0
  sorted.forEach((d, i) => {
    if (d.pos) tp++
    else fp++
    if (i + 1 === sorted.length || sorted[i + 1].s !== d.s) points.push({ fpr: fp / n, tpr: tp / m, cut: sign * d.s })
  })

  const all = midranks([...x, ...y])
  const ownX = midranks(x)
  const ownY = midranks(y)
  const v10 = x.map((_, i) => (all[i] - ownX[i]) / n)
  const v01 = y.map((_, j) => 1 - (all[m + j] - ownY[j]) / m)
  const auc = v10.reduce((a, b) => a + b, 0) / m
  const se = m > 1 && n > 1 ? Math.sqrt(variance(v10) / m + variance(v01) / n) : NaN
  const best = points.slice(1).reduce((a, p) => (p.tpr - p.fpr > a.tpr - a.fpr ? p : a), points[1])
  return {
    positives: m,
    negatives: n,
    points,
    auc,
    se,
    lower: Math.max(0, auc - 1.959964 * se),
    upper: Math.min(1, auc + 1.959964 * se),
    best,
    // the share of the other class each positive and each negative beats, for DeLong's test
    v10,
    v01,
  }
}

/**
 * Precision-recall curve of a score (every cut at once, tied scores together).
 * @returns {null | {positives, negatives, prevalence, points, ap, best}} points go from (recall 0, precision 1)
 *   to recall 1 as {recall, precision, cut}; ap is the average precision (the area under the curve
 *   taken as steps, as scikit-learn's average_precision_score); best is the cut with the largest F1.
 *   null without both classes.
 */
export function prCurve(rows, { positive, lowerIsPositive = false } = {}) {
  const sign = lowerIsPositive ? -1 : 1
  const clean = rows
    .map((d) => ({ pos: text(d.outcome) === positive, known: text(d.outcome) !== '', s: sign * toNumber(d.score) }))
    .filter((d) => d.known && Number.isFinite(d.s))
  const m = clean.filter((d) => d.pos).length
  const n = clean.length - m
  if (!m || !n) return null
  const sorted = [...clean].sort((a, b) => b.s - a.s)
  const points = [{ recall: 0, precision: 1, cut: null }]
  let tp = 0
  let fp = 0
  let ap = 0
  let before = 0
  let best = null
  sorted.forEach((d, i) => {
    if (d.pos) tp++
    else fp++
    if (i + 1 === sorted.length || sorted[i + 1].s !== d.s) {
      const recall = tp / m
      const precision = tp / (tp + fp)
      ap += (recall - before) * precision
      before = recall
      const p = { recall, precision, cut: sign * d.s, f1: (2 * precision * recall) / (precision + recall || 1) }
      points.push(p)
      if (!best || p.f1 > best.f1) best = p
    }
  })
  return { positives: m, negatives: n, prevalence: m / (m + n), points, ap, best }
}

/**
 * DeLong's test of two areas under ROC curves.
 * @param a, b    rows [{outcome, score, row}] of each curve
 * @param options those of rocCurve, plus paired: both scores belong to the same records (matched
 *   by row; only the records with both scores count)
 * @returns {null | {z, p, difference, paired}} null when it cannot be computed (no spread)
 */
export function delongTest(a, b, { positive, lowerIsPositive = false, paired = false } = {}) {
  const usable = (d) => text(d.outcome) !== '' && Number.isFinite(toNumber(d.score))
  let first = a
  let second = b
  if (paired) {
    const other = new Map(b.filter(usable).map((d) => [d.row, d]))
    first = a.filter((d) => usable(d) && other.has(d.row))
    second = first.map((d) => other.get(d.row))
  }
  const x = rocCurve(first, { positive, lowerIsPositive })
  const y = rocCurve(second, { positive, lowerIsPositive })
  if (!x || !y) return null
  let spread = x.se ** 2 + y.se ** 2
  if (paired) {
    if (x.positives < 2 || x.negatives < 2) return null
    // the same records in the same order: the two curves are correlated
    spread =
      variance(x.v10.map((v, i) => v - y.v10[i])) / x.positives + variance(x.v01.map((v, i) => v - y.v01[i])) / x.negatives
  }
  if (!(spread > 1e-15)) return null
  const z = (x.auc - y.auc) / Math.sqrt(spread)
  return { z, p: Math.min(1, 2 * normCdf(-Math.abs(z))), difference: x.auc - y.auc, paired }
}
