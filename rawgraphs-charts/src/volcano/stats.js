// BioChartist: the points of a volcano plot and their class.
import { toNumber } from '../statchart'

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
