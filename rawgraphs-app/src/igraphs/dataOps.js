// Edits on the raw table (rows of plain values keyed by column name).
// Every function returns new rows / types and never mutates its input, so the
// previous state can be kept for undo.

const typeOf = (t) => (typeof t === 'string' ? t : t && t.type) || 'string'
const str = (v) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v))

export function setCell(rows, index, column, value) {
  const next = rows.slice()
  next[index] = { ...rows[index], [column]: value }
  return next
}

export function addRow(rows, columns, at = rows.length) {
  const next = rows.slice()
  next.splice(at, 0, Object.fromEntries(columns.map((c) => [c, ''])))
  return next
}

export function deleteRows(rows, indexes) {
  const drop = new Set(indexes)
  return rows.filter((r, i) => !drop.has(i))
}

/** Rename keeping column order. Returns null when the new name is taken. */
export function renameColumn(rows, types, from, to) {
  const name = to.trim()
  if (!name || name === from) return null
  if (Object.prototype.hasOwnProperty.call(types, name)) return null
  const order = Object.keys(types)
  const rename = (obj) => Object.fromEntries(order.map((c) => [c === from ? name : c, obj[c]]))
  return { rows: rows.map(rename), types: rename(types), name }
}

export function deleteColumn(rows, types, column) {
  const nextTypes = { ...types }
  delete nextTypes[column]
  return {
    rows: rows.map((r) => {
      const o = { ...r }
      delete o[column]
      return o
    }),
    types: nextTypes,
  }
}

export function addColumn(rows, types, name) {
  let n = name
  for (let i = 2; Object.prototype.hasOwnProperty.call(types, n); i++) n = `${name} ${i}`
  return { rows: rows.map((r) => ({ ...r, [n]: '' })), types: { ...types, [n]: 'string' }, name: n }
}

/** A new empty column at a position (0 = first), the other columns keeping their order. */
export function insertColumn(rows, types, name, at) {
  let n = name
  for (let i = 2; Object.prototype.hasOwnProperty.call(types, n); i++) n = `${name} ${i}`
  const order = Object.keys(types)
  const pos = Math.max(0, Math.min(order.length, at))
  order.splice(pos, 0, n)
  const build = (obj, fill) => Object.fromEntries(order.map((c) => [c, c === n ? fill : obj[c]]))
  return { rows: rows.map((r) => build(r, '')), types: build(types, 'string'), name: n }
}

/** Each listed row is copied right below itself. */
export function duplicateRows(rows, indexes) {
  const dup = new Set(indexes)
  const out = []
  rows.forEach((r, i) => {
    out.push(r)
    if (dup.has(i)) out.push({ ...r })
  })
  return out
}

const fold = (text, matchCase) => (matchCase ? text : text.toLowerCase())

/**
 * Cells that contain (or, with wholeCell, equal) the text, in reading order.
 * @param {string[]} columns  the columns to search
 * @returns {{r: number, col: string}[]}
 */
export function findMatches(rows, columns, query, { matchCase = false, wholeCell = false } = {}) {
  if (!query) return []
  const q = fold(query, matchCase)
  const hits = []
  rows.forEach((row, r) => {
    columns.forEach((col) => {
      const text = fold(str(row[col]), matchCase)
      if (wholeCell ? text === q : text.includes(q)) hits.push({ r, col })
    })
  })
  return hits
}

/** The cell text with the match replaced (every occurrence, or all of it with wholeCell). */
export function replaceInText(text, query, replacement, { matchCase = false, wholeCell = false } = {}) {
  if (!query) return text
  if (wholeCell) return fold(text, matchCase) === fold(query, matchCase) ? replacement : text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.replace(new RegExp(escaped, matchCase ? 'g' : 'gi'), () => replacement)
}

export function setColumnType(types, column, type) {
  if (typeOf(types[column]) === type) return types
  return { ...types, [column]: type }
}

/** Distinct values of a column in order of first appearance, with counts. */
export function categoryValues(rows, column) {
  const counts = new Map()
  rows.forEach((r) => {
    const v = str(r[column])
    counts.set(v, (counts.get(v) || 0) + 1)
  })
  return Array.from(counts, ([value, count]) => ({ value, count }))
}

/**
 * Rename / merge / drop category values and optionally reorder the rows so
 * charts that keep the data order show categories in the given order.
 * @param {{value: string, to: string, drop: boolean}[]} plan  in the wanted order
 */
export function applyCategoryPlan(rows, column, plan, reorder) {
  const byValue = new Map(plan.map((p) => [p.value, p]))
  let next = rows
    .filter((r) => !(byValue.get(str(r[column])) || {}).drop)
    .map((r) => {
      const p = byValue.get(str(r[column]))
      return p && p.to !== p.value ? { ...r, [column]: p.to } : r
    })
  if (reorder) {
    const rank = new Map()
    plan.forEach((p, i) => !rank.has(p.to) && rank.set(p.to, i))
    next = next
      .map((r, i) => [r, i])
      .sort((a, b) => (rank.get(str(a[0][column])) ?? 1e9) - (rank.get(str(b[0][column])) ?? 1e9) || a[1] - b[1])
      .map((x) => x[0])
  }
  return next
}

/** Rows as typed by the user are strings; keep that so the parser re-reads them. */
export const toRawRows = (rows) =>
  rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, str(v)])))

/** Mapping after a column rename / delete. */
export function remapColumns(mapping, from, to) {
  const next = {}
  Object.entries(mapping || {}).forEach(([dim, m]) => {
    const keep = m.value.map((c, i) => [c, i]).filter(([c]) => to !== null || c !== from)
    if (!keep.length) return
    next[dim] = {
      ...m,
      ids: keep.map(([, i]) => m.ids[i]),
      value: keep.map(([c]) => (c === from ? to : c)),
      config: m.config && m.config.aggregation
        ? { ...m.config, aggregation: keep.map(([, i]) => m.config.aggregation[i]) }
        : m.config,
    }
  })
  return next
}

// formats rawgraphs-core can read; the check makes sure a "15/03/2024" really
// is day/month (03/15/2024, written month first, cannot be read)
const day = (d) => +d >= 1 && +d <= 31
const month = (m) => +m >= 1 && +m <= 12
const DATE_PATTERNS = [
  ['YYYY-MM-DD', /^\d{4}-(\d{2})-(\d{2})$/, (m, d) => month(m) && day(d)],
  ['YYYY-MM-DDTHH:mm:ss', /^\d{4}-(\d{2})-(\d{2})T\d{2}:\d{2}:\d{2}$/, (m, d) => month(m) && day(d)],
  ['YYYY-MM-DD HH:mm:ss', /^\d{4}-(\d{2})-(\d{2}) \d{2}:\d{2}:\d{2}$/, (m, d) => month(m) && day(d)],
  ['DD/MM/YYYY', /^(\d{1,2})\/(\d{1,2})\/\d{4}$/, (d, m) => day(d) && month(m)],
  ['YYYY-MM', /^\d{4}-(\d{2})$/, (m) => month(m)],
  ['MM/YYYY', /^(\d{1,2})\/\d{4}$/, (m) => month(m)],
  ['YYYY', /^\d{4}$/, () => true],
]

function dateFormatOf(rows, column, patterns = DATE_PATTERNS) {
  const values = rows.map((r) => str(r[column]).trim()).filter(Boolean).slice(0, 500)
  if (!values.length) return null
  const hit = patterns.find(([, re, ok]) =>
    values.every((v) => {
      const m = v.match(re)
      return m && ok(...m.slice(1))
    })
  )
  return hit ? hit[0] : null
}

/** Date type with the format the column's values are written in. */
export function dateTypeFor(rows, column) {
  const format = dateFormatOf(rows, column)
  return format ? { type: 'date', dateFormat: format } : 'date'
}

/**
 * Types guessed by rawgraphs-core, which only recognises ISO dates
 * (2024-03-15): text columns written as 15/03/2024, 03/2024 or 2024-03
 * become dates too. Years alone stay numbers.
 */
export function inferTypesWithDates(inferTypes, rows, parsingOptions) {
  const types = inferTypes(rows, parsingOptions)
  const textDates = DATE_PATTERNS.filter(([format]) => format !== 'YYYY')
  Object.keys(types).forEach((c) => {
    if (typeOf(types[c]) !== 'string') return
    const format = dateFormatOf(rows, c, textDates)
    if (format) types[c] = { type: 'date', dateFormat: format }
  })
  return types
}
