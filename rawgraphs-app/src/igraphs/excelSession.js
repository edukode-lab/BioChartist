// Keeps the last loaded workbook outside React so the sheet picker can live
// in the assistant, after the file dropzone has been unmounted. Also turns a
// worksheet into clean CSV: skips title rows, trims to the first table and
// normalises header names (real lab spreadsheets are rarely tidy).
let session = null
const listeners = new Set()

export const getExcelSession = () => session

export function setExcelSession(next) {
  session = next
  listeners.forEach((fn) => fn(session))
}

export function subscribeExcelSession(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

const pad = (n) => String(n).padStart(2, '0')
const isEmpty = (v) => v === '' || v == null

function formatCell(v) {
  if (v instanceof Date) {
    const date = `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`
    const time = `${pad(v.getHours())}:${pad(v.getMinutes())}:${pad(v.getSeconds())}`
    return time === '00:00:00' ? date : `${date}T${time}`
  }
  const str = v == null ? '' : String(v)
  return /[",\x0a\x0d]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

const stringShare = (row) => {
  const filled = row.filter((c) => !isEmpty(c))
  return filled.length
    ? filled.filter((c) => typeof c === 'string').length / filled.length
    : 0
}

/** Index of the header row: first wide, mostly-text row followed by a similar row. */
export function detectHeaderRow(rows) {
  const n = Math.min(rows.length, 40)
  // only the first table counts: a summary or pivot table to the right would
  // make a data row look wider than the real header
  const top = rows.slice(0, n)
  const sheetWidth = Math.max(0, ...top.map((r) => r.length))
  const colEmpty = (c) => top.every((r) => isEmpty(r[c]))
  let first = 0
  while (first < sheetWidth && colEmpty(first)) first++
  let end = first
  while (end < sheetWidth && !colEmpty(end)) end++
  const counts = top.map((r) => r.slice(first, end).filter((c) => !isEmpty(c)).length)
  const width = Math.max(0, ...counts)
  const need = Math.max(2, Math.min(0.5 * width, width - 1))
  for (let r = 0; r < n - 1; r++) {
    if (
      counts[r] >= need &&
      counts[r + 1] >= 0.25 * counts[r] &&
      stringShare(top[r].slice(first, end)) >= 0.6
    ) {
      return r
    }
  }
  return Math.max(0, counts.indexOf(Math.max(0, ...counts)))
}

/** [first, last] column of the first table: stops at the first fully empty column. */
function detectColumns(rows, headerRow) {
  const header = rows[headerRow] || []
  const sample = rows.slice(headerRow, headerRow + 60)
  const width = Math.max(0, ...sample.map((r) => r.length))
  const colEmpty = (c) => sample.every((r) => isEmpty(r[c]))
  let first = 0
  while (first < width && colEmpty(first)) first++
  let last = first
  while (last + 1 < width && !colEmpty(last + 1)) last++
  return [first, Math.max(last, Math.min(header.length - 1, first))]
}

const cleanHeader = (h) =>
  String(h == null ? '' : h)
    .replace(/\s*[\r\n]+\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

// Excel-like column letter (0 -> A, 27 -> AB)
const colLetter = (i) => (i >= 26 ? colLetter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))

// headers left empty (usually the tail of a merged cell) get a placeholder
// name, so their columns are not lost; the format assistant can merge them
// with the row below
export const AUTO_HEADER = /^col_[A-Z]+$/
const nameEmpty = (names, first) => names.map((n, i) => (n === '' ? 'col_' + colLetter(first + i) : n))

// Header over two rows where the upper one is merged across columns
// ("P. Sitio B" over "Total | Seleccion"): combine both into one name.
function mergeUpperHeader(rows, header, first, last) {
  if (header === 0) return null
  const up = (rows[header - 1] || []).slice(first, last + 1)
  const names = (rows[header] || []).slice(first, last + 1).map(cleanHeader)
  const upFilled = up.filter((c) => !isEmpty(c))
  if (upFilled.length < 2 || upFilled.some((c) => typeof c !== 'string')) return null
  const repeated = names.filter((n, i) => n && names.indexOf(n) !== i).length
  // the same sub-headers repeat under each upper label (Total | Seleccion ...)
  if (repeated < Math.max(2, upFilled.length - 1)) return null
  // only repeated sub-headers get the upper label; unique names stay as they are
  const isRepeated = (n) => n && names.indexOf(n) !== names.lastIndexOf(n)
  let base = ''
  return names.map((n, i) => {
    const u = cleanHeader(up[i])
    if (u) base = u
    if (!n) return base
    return base && isRepeated(n) ? `${base} · ${n}` : n
  })
}

function dedupe(names) {
  const seen = {}
  return names.map((name) => {
    seen[name] = (seen[name] || 0) + 1
    return seen[name] > 1 && name !== '' ? `${name}_${seen[name]}` : name
  })
}

export function readRows(XLSX, workbook, sheetName) {
  return XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
    header: 1,
    raw: true,
    defval: '',
    blankrows: false,
  })
}

// Columns of the table that hold real merged cells (a block spanning several
// rows below the header). `readRows` drops blank rows, so the header index is
// mapped back to a sheet row first. null when it cannot be worked out.
function mergedColumns(XLSX, sheet, rows, header, first, names) {
  const ref = sheet['!ref']
  if (!ref) return null
  const range = XLSX.utils.decode_range(ref)
  const sheetRows = []
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })]
      if (cell && !isEmpty(cell.v)) {
        sheetRows.push(r)
        break
      }
    }
  }
  if (sheetRows.length !== rows.length) return null
  const headerRow = sheetRows[header]
  const cols = new Set()
  ;(sheet['!merges'] || []).forEach((m) => {
    if (m.e.r <= m.s.r || m.s.r <= headerRow) return
    for (let c = m.s.c; c <= m.e.c; c++) {
      const i = c - range.s.c - first
      if (i >= 0 && i < names.length) cols.add(names[i])
    }
  })
  return [...cols]
}

/**
 * One worksheet -> { csv, info }.  `headerRow` is 0-based; null = auto-detect.
 */
export function sheetToCsv(XLSX, workbook, sheetName, headerRow = null) {
  const rows = readRows(XLSX, workbook, sheetName)
  const header = headerRow == null ? detectHeaderRow(rows) : headerRow
  const [first, last] = detectColumns(rows, header)
  const body = rows.slice(header).map((r) => r.slice(first, last + 1))
  if (body.length) {
    body[0] = dedupe(nameEmpty(mergeUpperHeader(rows, header, first, last) || body[0].map(cleanHeader), first))
  }
  const csv = body.map((row) => row.map(formatCell).join(',')).join('\n')
  return {
    csv,
    info: {
      headerRow: header,
      detected: headerRow == null,
      skippedRows: header,
      firstCol: first,
      lastCol: last,
      dataRows: Math.max(body.length - 1, 0),
      mergedCols: body.length ? mergedColumns(XLSX, workbook.Sheets[sheetName], rows, header, first, body[0]) : null,
      hasMoreColumns: rows.slice(header, header + 60).some((r) =>
        r.slice(last + 2).some((c) => !isEmpty(c))
      ),
    },
  }
}
