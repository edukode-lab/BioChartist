// BioChartist: the rows of a lollipop or dumbbell chart.
import { toNumber } from '../statchart'

const empty = (v) => v === undefined || v === null || v === ''

/**
 * One entry per category: its value and, for a dumbbell, a second value. A category that
 * appears in several rows is the mean of them (of each value).
 * @param rows [{category, series, value}] one per category and series (the name of the value column)
 * @param order original | value (largest first) | difference (largest first, by size) | name
 * @returns {{name, color, first, second, change}[]} second and change are null for a lollipop
 */
export function dumbbellRows(rows, { order = 'original', first, second } = {}) {
  const cats = new Map()
  rows.forEach((d) => {
    const v = toNumber(d.value)
    if (empty(d.category) || !Number.isFinite(v)) return
    if (!cats.has(d.category)) cats.set(d.category, { name: d.category, color: d.color, sums: [0, 0], counts: [0, 0] })
    const c = cats.get(d.category)
    const k = d.series === second && second !== undefined && second !== first ? 1 : 0
    c.sums[k] += v
    c.counts[k]++
  })
  const out = [...cats.values()].map((c) => {
    const a = c.counts[0] ? c.sums[0] / c.counts[0] : NaN
    const b = c.counts[1] ? c.sums[1] / c.counts[1] : null
    return { name: c.name, color: c.color, first: a, second: b, change: b === null ? null : b - a }
  })
  const rank = (d) => (d.second === null ? d.first : d.second)
  if (order === 'value') out.sort((a, b) => rank(b) - rank(a))
  else if (order === 'difference') out.sort((a, b) => Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0))
  else if (order === 'name') out.sort((a, b) => String(a.name).localeCompare(String(b.name)))
  return out.filter((d) => Number.isFinite(d.first))
}
