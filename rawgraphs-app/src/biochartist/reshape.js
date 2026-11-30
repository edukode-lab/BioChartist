// Table layout changes that charts often need:
// - wide -> long: one column per sample/treatment/site becomes two columns
//   (which one, value), e.g. for box plots, line charts or matrices;
// - long -> wide: the values of one category become columns, e.g. for stacked
//   or grouped bars, pies and radar charts.

const str = (v) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v))

// Rows are plain objects, and objects always list integer-like keys ("1",
// "2023") before any other key: such a new column would jump in front of the
// identifier columns. Prefixing it with its source column keeps the order.
export const headerFor = (value, source) => (/^(0|[1-9]\d*)$/.test(value) ? `${source} ${value}` : value)

/**
 * @param {object[]} rows      raw rows
 * @param {string[]} idCols    columns copied to every new row
 * @param {string[]} valueCols columns turned into rows
 */
export function wideToLong(rows, { idCols, valueCols, keyName, valueName, skipEmpty = true }) {
  const out = []
  rows.forEach((r) => {
    valueCols.forEach((c) => {
      const v = str(r[c])
      if (skipEmpty && v.trim() === '') return
      const o = {}
      idCols.forEach((k) => (o[k] = str(r[k])))
      o[keyName] = c
      o[valueName] = v
      out.push(o)
    })
  })
  return out
}

const AGG = {
  sum: (xs) => xs.reduce((a, b) => a + b, 0),
  mean: (xs) => xs.reduce((a, b) => a + b, 0) / xs.length,
  count: (xs) => xs.length,
  first: (xs) => xs[0],
}
export const AGGREGATIONS = Object.keys(AGG)

// an empty cell is a missing value, not a 0 (Number('') is 0)
const toNum = (v) => {
  const s = v == null ? '' : String(v).trim()
  if (s === '') return null
  const n = Number(s.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

/**
 * @param {string[]} rowKeys  columns that identify an output row
 * @param {string}   colKey   category whose values become columns
 * @param {string}   valueCol numbers placed in the new columns (ignored for count)
 */
export function longToWide(rows, { rowKeys, colKey, valueCol, agg = 'sum', fill }) {
  // no rows means 0 for a count or a sum, but an unknown mean or first value
  if (fill === undefined) fill = agg === 'count' || agg === 'sum' ? '0' : ''
  const colValues = []
  const rawOf = new Map()
  const groups = new Map()
  rows.forEach((r) => {
    const raw = str(r[colKey]) || '—'
    const cv = headerFor(raw, colKey)
    if (!rawOf.has(cv)) {
      rawOf.set(cv, raw)
      colValues.push(cv)
    }
    const key = rowKeys.map((k) => str(r[k])).join('\u0001')
    if (!groups.has(key)) groups.set(key, { ids: r, cells: new Map() })
    const cells = groups.get(key).cells
    if (!cells.has(cv)) cells.set(cv, [])
    const n = agg === 'count' ? 1 : toNum(r[valueCol])
    if (n !== null) cells.get(cv).push(n)
  })
  // years, doses, sites numbered 1..n: columns in ascending order
  if (colValues.every((cv) => Number.isFinite(toNum(rawOf.get(cv))))) {
    colValues.sort((a, b) => toNum(rawOf.get(a)) - toNum(rawOf.get(b)))
  }
  const fn = AGG[agg] || AGG.sum
  const out = []
  groups.forEach(({ ids, cells }) => {
    const o = {}
    rowKeys.forEach((k) => (o[k] = str(ids[k])))
    colValues.forEach((cv) => {
      const xs = cells.get(cv)
      o[cv] = xs && xs.length ? String(Math.round(fn(xs) * 1e6) / 1e6) : fill
    })
    out.push(o)
  })
  return { rows: out, columns: [...rowKeys, ...colValues] }
}
