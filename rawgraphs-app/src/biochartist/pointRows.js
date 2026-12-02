// Which row of the table a point of the figure is. The charts draw each point with its mapped values
// (x, y, colour, group...) as its data, not with the row it came from, so the row is found again by
// comparing those values with the columns they were taken from.

export const typeName = (t) => (typeof t === 'string' ? t : t && t.type) || 'string'

// the same value, whatever way it is held: a number, a date, a text
const norm = (v) => {
  if (v === null || v === undefined) return ''
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') return Number.isFinite(v) ? v : ''
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN
  return Number.isFinite(n) ? n : String(v).trim()
}
const same = (a, b) => norm(a) === norm(b)

/** The variables of the chart that take one column each: [{ dim, column }]. */
export function mappedColumns(mapping) {
  return Object.entries(mapping || {})
    .filter(([, m]) => m && Array.isArray(m.value) && m.value.length === 1 && typeof m.value[0] === 'string')
    .map(([dim, m]) => ({ dim, column: m.value[0] }))
}

/**
 * The rows that a point can be: those that hold, in every column the point carries a value for,
 * that very value. An empty list when the point is not a plain row (a mean, a count...).
 */
export function candidateRows(datum, rows, mapping) {
  if (!datum || typeof datum !== 'object' || !Array.isArray(rows)) return []
  const dims = mappedColumns(mapping).filter(({ dim }) => Object.prototype.hasOwnProperty.call(datum, dim))
  if (!dims.length) return []
  const out = []
  rows.forEach((row, i) => {
    if (dims.every(({ dim, column }) => same(datum[dim], row[column]))) out.push(i)
  })
  return out
}

/**
 * The row of each point: [{ index, ambiguous }] (null where it cannot be told). Points with identical
 * values take the identical rows in order, so each one gets a row of its own; `ambiguous` says that
 * more than one row could have been it.
 */
export function rowsOfPoints(data, rows, mapping) {
  const taken = new Set()
  return data.map((datum) => {
    const cands = candidateRows(datum, rows, mapping)
    if (!cands.length) return null
    const free = cands.find((i) => !taken.has(i))
    const index = free === undefined ? cands[0] : free
    taken.add(index)
    return { index, ambiguous: cands.length > 1 }
  })
}

/** n, mean, min and max of a numeric column over some rows (null when it holds no numbers). */
export function columnStats(rows, indexes, column) {
  const v = indexes.map((i) => rows[i][column]).filter((x) => typeof x === 'number' && Number.isFinite(x))
  if (!v.length) return null
  const sum = v.reduce((a, b) => a + b, 0)
  return { n: v.length, mean: sum / v.length, min: Math.min(...v), max: Math.max(...v) }
}

/** How many of the rows hold each value of a column, most frequent first: [[value, count], ...]. */
export function countBy(rows, indexes, column) {
  const counts = new Map()
  indexes.forEach((i) => {
    const k = String(rows[i][column] ?? '')
    counts.set(k, (counts.get(k) || 0) + 1)
  })
  return Array.from(counts).sort((a, b) => b[1] - a[1])
}

/** A value for people: dates as a day, numbers without long tails, the rest as they are. */
export function showValue(v) {
  if (v === null || v === undefined || v === '') return '–'
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? '–' : v.toISOString().slice(0, 10)
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000)
  return String(v)
}

/** The text of a label made from some columns of a row: "S-014 · 15.1 · 12.7". */
export const labelText = (row, columns) => columns.map((c) => showValue(row[c])).join(' · ')

/**
 * The columns that make the first suggestion for a label: the one the chart already uses as label,
 * else the first text column, else the first column.
 */
export function defaultLabelColumns(mapping, types) {
  const label = mapping && mapping.label && Array.isArray(mapping.label.value) ? mapping.label.value : []
  if (label.length) return label.slice(0, 2)
  const names = Object.keys(types || {})
  const text = names.find((c) => typeName(types[c]) === 'string')
  return [text || names[0]].filter(Boolean)
}

/** The column that splits the points into groups, to count them: colour, else group/series, else any text column. */
export function groupColumn(mapping, types) {
  const cols = mappedColumns(mapping)
  const order = ['color', 'group', 'series']
  for (const dim of order) {
    const m = cols.find((c) => c.dim === dim)
    if (m && typeName((types || {})[m.column]) !== 'number') return m.column
  }
  const any = cols.find((c) => typeName((types || {})[c.column]) === 'string')
  return any ? any.column : null
}
