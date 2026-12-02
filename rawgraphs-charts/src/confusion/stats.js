// BioChartist: confusion matrix of a classification and the numbers that come from it.
import { toNumber } from '../statchart'

const text = (v) => (v === null || v === undefined ? '' : String(v).trim())

const sorted = (names) => {
  const numeric = names.every((n) => n !== '' && Number.isFinite(Number(n)))
  return [...names].sort(numeric ? (a, b) => Number(a) - Number(b) : (a, b) => a.localeCompare(b))
}

/**
 * @param rows    [{actual, predicted, size}] one per record, or per amount when `size` is given
 * @param options order: alphabetical | frequency (the most frequent real class first)
 * @returns {null | {classes, matrix, total, accuracy, balancedAccuracy, kappa, macroF1, perClass}}
 *   matrix[i][j] counts the records of real class i predicted as class j. perClass holds precision
 *   (of what was called this class, how much was), recall (of this class, how much was found), F1
 *   and the support (records of the class); a ratio with nothing to divide is 0, as scikit-learn's
 *   default. The classes are every value that appears as real or predicted.
 */
export function confusion(rows, { order = 'alphabetical' } = {}) {
  const records = rows
    .map((d) => ({ a: text(d.actual), p: text(d.predicted), w: d.size === undefined ? 1 : toNumber(d.size) }))
    .filter((d) => d.a !== '' && d.p !== '' && Number.isFinite(d.w) && d.w > 0)
  if (!records.length) return null
  let classes = sorted([...new Set(records.flatMap((d) => [d.a, d.p]))])
  const support = (name) => records.filter((d) => d.a === name).reduce((s, d) => s + d.w, 0)
  if (order === 'frequency') classes = [...classes].sort((a, b) => support(b) - support(a) || classes.indexOf(a) - classes.indexOf(b))
  const index = new Map(classes.map((c, i) => [c, i]))
  const k = classes.length
  const matrix = Array.from({ length: k }, () => new Array(k).fill(0))
  records.forEach((d) => (matrix[index.get(d.a)][index.get(d.p)] += d.w))
  const total = records.reduce((s, d) => s + d.w, 0)
  const rowSum = matrix.map((r) => r.reduce((a, b) => a + b, 0))
  const colSum = classes.map((_, j) => matrix.reduce((s, r) => s + r[j], 0))
  const diagonal = matrix.reduce((s, r, i) => s + r[i], 0)
  const perClass = classes.map((name, i) => {
    const tp = matrix[i][i]
    const precision = colSum[i] ? tp / colSum[i] : 0
    const recall = rowSum[i] ? tp / rowSum[i] : 0
    return { name, support: rowSum[i], predicted: colSum[i], tp, precision, recall, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0 }
  })
  const expected = rowSum.reduce((s, r, i) => s + (r * colSum[i]) / total, 0) / total
  const observed = diagonal / total
  const present = perClass.filter((c) => c.support > 0)
  return {
    classes,
    matrix,
    total,
    accuracy: observed,
    balancedAccuracy: present.reduce((s, c) => s + c.recall, 0) / present.length,
    kappa: expected === 1 ? 1 : (observed - expected) / (1 - expected),
    macroF1: perClass.reduce((s, c) => s + c.f1, 0) / k,
    perClass,
  }
}
