// BioChartist: the points of a volcano plot and their class.
import { toNumber } from '../statchart'
import { welch, mannWhitney, holm } from '../significance/significance'
import { benjaminiHochberg } from '../correlation/stats'

const REFERENCE = /^(control|ctrl|ctl|contr[oó]l|referen|ref$|basal|base|wt$|wild|mock|veh|untreated|sin[ _-]|no[ _-]?trat)/i
const empty = (v) => v === undefined || v === null || v === ''

/**
 * The two conditions compared, the reference first: the one written by the user, else
 * the one named like a control, else the first to appear.
 */
export function conditionOrder(names, reference = '') {
  const wanted = String(reference).trim().toLowerCase()
  const first =
    names.find((n) => wanted && String(n).trim().toLowerCase() === wanted) ??
    names.find((n) => REFERENCE.test(String(n).trim())) ??
    names[0]
  return [first, ...names.filter((n) => n !== first)]
}

/**
 * Each feature compared between two conditions. Linear measurements are turned into log2
 * (after adding `pseudocount`), so the effect is the log2 ratio of the geometric means,
 * second condition over the reference, and the test is made on the log2 values.
 * @param rows [{feature, condition, measurement}] one per sample and feature
 * @returns {{groups: any[], points: {label, effect, average, p, adjusted, n: number[]}[], left: number,
 *   unusable: number}} points is empty unless there are exactly two groups; left counts the
 *   features without 2 usable values in each group (or without variation), unusable the
 *   values that have no logarithm
 */
export function compareConditions(rows, { reference = '', logged = false, pseudocount = 0, test = 'welch', adjust = 'bh' } = {}) {
  const usable = rows.filter((d) => !empty(d.feature) && !empty(d.condition))
  const names = Array.from(new Set(usable.map((d) => d.condition)))
  const groups = conditionOrder(names, reference)
  if (groups.length !== 2) return { groups, points: [], left: 0, unusable: 0 }
  const add = Number.isFinite(pseudocount) ? pseudocount : 0
  const features = new Map()
  let unusable = 0
  usable.forEach((d) => {
    if (!features.has(d.feature)) features.set(d.feature, [[], []])
    const raw = toNumber(d.measurement)
    if (!Number.isFinite(raw)) return
    const value = logged ? raw : raw + add > 0 ? Math.log2(raw + add) : NaN
    if (!Number.isFinite(value)) {
      unusable++
      return
    }
    features.get(d.feature)[d.condition === groups[0] ? 0 : 1].push(value)
  })
  const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length
  const points = []
  let left = 0
  features.forEach(([a, b], label) => {
    const p = a.length > 1 && b.length > 1 ? (test === 'mannwhitney' ? mannWhitney(b, a).p : welch(b, a).p) : NaN
    if (!Number.isFinite(p)) {
      left++
      return
    }
    // the average of the two group means (the A of an MA plot), on the log2 scale of the values
    points.push({ label, effect: mean(b) - mean(a), average: (mean(a) + mean(b)) / 2, p, n: [a.length, b.length] })
  })
  const ps = points.map((d) => d.p)
  const adjusted = adjust === 'holm' ? holm(ps) : adjust === 'bh' ? benjaminiHochberg(ps) : ps
  points.forEach((d, i) => (d.adjusted = adjusted[i]))
  return { groups, points, left, unusable }
}

/**
 * @param rows            [{effect, p, label}]
 * @param effectThreshold smallest absolute effect that counts
 * @param pThreshold      largest p-value that counts
 * @param logged          the p column already holds -log10(p)
 * @returns [{effect, y, label, kind: 'up'|'down'|'ns'}]; a p of 0 is drawn at a tenth of the
 *   smallest positive p, and rows without a usable effect or p are left out
 */
export function volcanoPoints(rows, { effectThreshold = 1, pThreshold = 0.05, logged = false } = {}) {
  const clean = rows
    .map((d) => ({ effect: toNumber(d.effect), v: toNumber(d.p), label: d.label }))
    .filter((d) => Number.isFinite(d.effect) && Number.isFinite(d.v) && d.v >= 0 && (logged || d.v <= 1))
  const smallest = clean.reduce((a, d) => (d.v > 0 && d.v < a ? d.v : a), 1)
  const cut = -Math.log10(pThreshold)
  const size = Math.abs(effectThreshold) || 0
  return clean.map((d) => {
    const y = logged ? d.v : -Math.log10(d.v > 0 ? d.v : smallest / 10)
    const significant = y >= cut - 1e-12 && Math.abs(d.effect) >= size && d.effect !== 0
    return { effect: d.effect, y, label: d.label, kind: significant ? (d.effect > 0 ? 'up' : 'down') : 'ns' }
  })
}

/** The significant points that deserve a name: smallest p first, then largest effect. */
export const topPoints = (points, n) =>
  points
    .filter((d) => d.kind !== 'ns' && d.label !== undefined && d.label !== null && d.label !== '')
    .sort((a, b) => b.y - a.y || Math.abs(b.effect) - Math.abs(a.effect))
    .slice(0, Math.max(0, Math.round(n) || 0))
