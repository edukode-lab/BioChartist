// Format assistant: finds the usual problems of lab spreadsheets and fixes
// them on the raw rows (plain objects keyed by column, in `columns` order).
// Every fix is a pure function: (rows, columns, issue) -> { rows, columns }.
import { AUTO_HEADER } from './excelSession'
import { headerFor } from './reshape'

const str = (v) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim())
const blank = (v) => str(v) === ''
const PLAIN_NUM = /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/
const TOTAL_RE = /^(total(es)?|gran total|grand total|subtotal|sub-total|suma|sum|totals?)\b/i
const TOTAL_ONLY = /^(total(es)?|gran total|grand total|subtotal|suma|sum)$/i
// a number with an optional real unit after it ("12 cm", "3,5 %", "450 pb")
const UNIT_NUM = /^([-+]?[\d.,\s']+)\s*(%|‰|°c|ºc|cm|mm|nm|µm|um|km|m|mg|µg|ug|ng|kg|g|ml|µl|ul|l|h|min|s|ppm|ppb|bp|pb|kb|kpb)?$/i
const MISSING_RE = /^(-|—|–|na|n\/a|nd|n\.d\.|s\/d|sd|\?|null|nan)$/i

/** "1.234,5" "12,5 %" "3.2 cm" -> "1234.5" "12.5" "3.2"; "-" / "NA" -> ""; otherwise null. */
export function toNumberText(v) {
  let s = str(v)
  if (s === '') return ''
  if (MISSING_RE.test(s)) return ''
  const m = s.match(UNIT_NUM)
  if (!m) return null
  s = m[1].replace(/[\s']/g, '')
  if (!/\d/.test(s)) return null
  const dots = (s.match(/\./g) || []).length
  const commas = (s.match(/,/g) || []).length
  // a separator that repeats can only group thousands ("1.234.567");
  // "12.05.2023" (a date) or "1.2.3" (a code) are not numbers
  const grouped = (intPart, sep) => new RegExp(`^[-+]?\\d{1,3}(\\${sep}\\d{3})+$`).test(intPart)
  if (dots && commas) {
    // the last separator is the decimal one, and it appears once
    const decimal = s.lastIndexOf(',') > s.lastIndexOf('.') ? ',' : '.'
    const group = decimal === ',' ? '.' : ','
    const [intPart, ...rest] = s.split(decimal)
    if (rest.length !== 1 || !grouped(intPart, group)) return null
    s = intPart.split(group).join('') + '.' + rest[0]
  } else if (commas) {
    if (commas > 1 && !grouped(s, ',')) return null
    s = commas > 1 ? s.replace(/,/g, '') : s.replace(',', '.')
  } else if (dots > 1) {
    if (!grouped(s, '.')) return null
    s = s.replace(/\./g, '')
  }
  return PLAIN_NUM.test(s) ? String(Number(s)) : null
}

const isNumberish = (v) => toNumberText(v) !== null && !blank(v)

// ---------------------------------------------------------------- detection

function emptyRows(rows, columns) {
  const idx = rows.map((r, i) => (columns.every((c) => blank(r[c])) ? i : -1)).filter((i) => i >= 0)
  return idx.length ? { id: 'emptyRows', count: idx.length } : null
}

function emptyCols(rows, columns) {
  const cols = columns.filter((c) => rows.every((r) => blank(r[c])))
  return cols.length ? { id: 'emptyCols', count: cols.length, cols } : null
}

// header split over two rows: auto-named headers (merged cells) or a first row
// that is all text while the rows below are numbers
function twoRowHeader(rows, columns) {
  if (rows.length < 3) return null
  const first = rows[0]
  const filled = columns.filter((c) => !blank(first[c]))
  if (filled.length < columns.length * 0.6) return null
  const textFirst = filled.every((c) => !isNumberish(first[c]))
  const numericBelow = columns.filter((c) => {
    const vals = rows.slice(1, 30).map((r) => r[c]).filter((v) => !blank(v))
    return vals.length && vals.every(isNumberish)
  })
  const autoNamed = columns.filter((c) => AUTO_HEADER.test(c)).length
  if (textFirst && numericBelow.length >= (autoNamed > 0 ? 1 : Math.max(2, columns.length * 0.4))) {
    return { id: 'twoRowHeader', count: 1 }
  }
  return null
}

// merged cells in a category column: blanks under a value while the row has data.
// An Excel file tells which columns really have merged cells (`mergedCols`);
// pasted or CSV data is judged by its shape.
function fillDown(rows, columns, opts = {}) {
  const known = Array.isArray(opts.mergedCols)
  const cols = columns.filter((c) => {
    const vals = rows.map((r) => r[c])
    const blanks = vals.filter(blank).length
    if (blanks === 0 || blank(vals[0])) return false
    if (known) return opts.mergedCols.includes(c)
    // a merged block leaves most of its cells empty; a few scattered blanks
    // are just missing values (e.g. specimens not identified to species)
    if (blanks < rows.length * 0.3 || blanks > rows.length * 0.9) return false
    const nonBlank = vals.filter((v) => !blank(v))
    if (nonBlank.filter(isNumberish).length >= nonBlank.length * 0.8) return false
    // blank cells must sit in rows that still have data (not empty rows)
    const inDataRows = rows.filter((r) => blank(r[c]) && columns.some((o) => o !== c && !blank(r[o]))).length
    // in merged blocks two consecutive filled cells almost never repeat the value
    let pairs = 0
    let equal = 0
    for (let i = 1; i < nonBlank.length; i++) {
      pairs++
      if (str(nonBlank[i]) === str(nonBlank[i - 1])) equal++
    }
    return inDataRows >= blanks * 0.8 && (!pairs || equal / pairs < 0.2)
  })
  return cols.length ? { id: 'fillDown', count: cols.length, cols } : null
}

function totals(rows, columns) {
  const rowIdx = rows
    .map((r, i) => (columns.slice(0, 3).some((c) => TOTAL_RE.test(str(r[c]))) ? i : -1))
    .filter((i) => i >= 0)
  const cols = columns.filter((c, i) => TOTAL_ONLY.test(c.trim()) && i >= columns.length - 2)
  return rowIdx.length || cols.length ? { id: 'totals', count: rowIdx.length + cols.length, rowIdx, cols } : null
}

function textNumbers(rows, columns) {
  const cols = columns.filter((c) => {
    const vals = rows.map((r) => r[c]).filter((v) => !blank(v))
    if (vals.length < 2) return false
    const conv = vals.map(toNumberText)
    const ok = conv.filter((n) => n !== null).length
    const numbers = conv.filter((n) => n !== null && n !== '').length
    const realFix = vals.some((v, i) => conv[i] && !PLAIN_NUM.test(str(v)))
    return ok >= vals.length * 0.9 && numbers >= vals.length * 0.5 && realFix
  })
  return cols.length ? { id: 'textNumbers', count: cols.length, cols } : null
}

/**
 * Problems found, in the order they should be fixed.
 * opts.mergedCols: columns with merged cells in the source Excel, if known.
 */
export function analyzeTable(rows, columns, opts = {}) {
  if (!rows || !rows.length) return []
  return [emptyRows, emptyCols, twoRowHeader, totals, fillDown, textNumbers]
    .map((fn) => fn(rows, columns, opts))
    .filter(Boolean)
}

// ---------------------------------------------------------------- fixes

const FIX = {
  emptyRows: (rows, columns) => ({ rows: rows.filter((r) => columns.some((c) => !blank(r[c]))), columns }),

  emptyCols: (rows, columns, issue) => {
    const drop = new Set(issue.cols)
    const keep = columns.filter((c) => !drop.has(c))
    return { rows: rows.map((r) => Object.fromEntries(keep.map((c) => [c, r[c]]))), columns: keep }
  },

  twoRowHeader: (rows, columns) => {
    const second = rows[0]
    let base = ''
    const names = columns.map((c) => {
      if (!AUTO_HEADER.test(c)) base = c
      const sub = str(second[c])
      if (!base) return sub || c
      return sub && sub !== base ? `${base} · ${sub}` : base
    })
    // keep names unique
    const seen = {}
    const unique = names.map((n) => {
      seen[n] = (seen[n] || 0) + 1
      return seen[n] > 1 ? `${n} (${seen[n]})` : n
    })
    return {
      rows: rows.slice(1).map((r) => Object.fromEntries(columns.map((c, i) => [unique[i], r[c]]))),
      columns: unique,
    }
  },

  fillDown: (rows, columns, issue, opts = {}) => {
    const cols = opts.fillDownCols ? issue.cols.filter((c) => opts.fillDownCols.includes(c)) : issue.cols
    const last = {}
    return {
      rows: rows.map((r) => {
        const o = { ...r }
        cols.forEach((c) => {
          if (blank(o[c])) o[c] = last[c] ?? ''
          else last[c] = o[c]
        })
        return o
      }),
      columns,
    }
  },

  totals: (rows, columns, issue) => {
    const dropRows = new Set(issue.rowIdx)
    const dropCols = new Set(issue.cols)
    const keep = columns.filter((c) => !dropCols.has(c))
    return {
      rows: rows.filter((r, i) => !dropRows.has(i)).map((r) => Object.fromEntries(keep.map((c) => [c, r[c]]))),
      columns: keep,
    }
  },

  textNumbers: (rows, columns, issue) => ({
    rows: rows.map((r) => {
      const o = { ...r }
      issue.cols.forEach((c) => {
        const n = toNumberText(o[c])
        if (n !== null) o[c] = n
      })
      return o
    }),
    columns,
  }),
}

/** Apply the chosen fixes in order; each one is re-detected on the current rows. */
export function applyFixes(rows, columns, ids, opts = {}) {
  let state = { rows, columns }
  let o = opts
  ;['emptyRows', 'emptyCols', 'twoRowHeader', 'totals', 'fillDown', 'textNumbers'].forEach((id) => {
    if (!ids.includes(id)) return
    const issue = analyzeTable(state.rows, state.columns, o).find((i) => i.id === id)
    if (!issue) return
    const before = state.columns
    state = FIX[id](state.rows, state.columns, issue, o)
    if (id === 'twoRowHeader') {
      // columns keep their position but get new names: the column lists in the
      // options (chosen by the user, or merged in the Excel file) follow them
      const renamed = new Map(before.map((c, i) => [c, state.columns[i]]))
      const follow = (list) => (Array.isArray(list) ? list.map((c) => renamed.get(c) ?? c) : list)
      o = { ...o, fillDownCols: follow(o.fillDownCols), mergedCols: follow(o.mergedCols) }
    }
  })
  ;['totals', 'emptyRows', 'emptyCols'].forEach((id) => {
    const issue = ids.includes(id) && analyzeTable(state.rows, state.columns, o).find((i) => i.id === id)
    if (issue) state = FIX[id](state.rows, state.columns, issue)
  })
  return state
}

/**
 * Rows become columns: the first column holds the new headers.
 * @param {(n: number) => string} rowName  header for a row without a name, in the UI language
 */
export function transpose(rows, columns, rowName = (n) => `row ${n}`) {
  const [key, ...rest] = columns
  const used = { [key]: 1 } // a header equal to the key column would overwrite it
  const headers = rows.map((r, i) => {
    let h = headerFor(str(r[key]), key) || rowName(i + 1)
    used[h] = (used[h] || 0) + 1
    if (used[h] > 1) h = `${h} (${used[h]})`
    return h
  })
  const out = rest.map((c) => Object.fromEntries([[key, c], ...rows.map((r, i) => [headers[i], str(r[c])])]))
  return { rows: out, columns: [key, ...headers] }
}
