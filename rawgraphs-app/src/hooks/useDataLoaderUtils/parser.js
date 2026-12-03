import { dsvFormat } from 'd3'
import { DefaultSeparator, separatorsList } from '../../constants'

// BioChartist: a column called like a property every object has (__proto__, constructor, toString…) gets a
// "_" appended. As "__proto__" the column vanished (assigning it sets the prototype); as "constructor",
// checks such as `column in dataTypes` were always true.
export function safeColumnName(name, taken = new Set()) {
  let out = String(name)
  if (!(out in Object.prototype)) return out
  do out += '_'
  while (out in Object.prototype || taken.has(out))
  return out
}

// d3's dsv parse builds each row with an object literal, so it has the same problem: build the rows here
function parseDsv(separator, text) {
  const [header = [], ...body] = dsvFormat(separator).parseRows(text)
  const taken = new Set(header)
  const columns = header.map((h) => {
    if (!(h in Object.prototype)) return h
    const safe = safeColumnName(h, taken)
    taken.add(safe)
    return safe
  })
  const rows = body.map((cells) => {
    const row = {}
    columns.forEach((c, i) => {
      row[c] = cells[i] === undefined ? '' : cells[i]
    })
    return row
  })
  rows.columns = columns
  return rows
}

function JsonParser(dataString) {
  //Removing white lines (useful when pasting from sheets, ecc)
  const trimmedDataString = dataString
    .trim()
    .replace(/^(?=\n)$|^\s*|\s*$|\n\n+/gm, '')
  
  return [JSON.parse(trimmedDataString), {}]
}

function CsvParser(dataString, opts) {
  // Removing white lines (useful when pasting from sheets, ecc). Only spaces
  // are trimmed at the line edges: a leading or trailing tab is an empty cell
  // (merged cells pasted from Excel) and dropping it shifts the whole row.
  const trimmedDataString = dataString
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => line.replace(/^ +| +$/g, ''))
    .join('\n')

  // Use the separator the user gives me, if any
  if (opts.separator) {
    return [
      parseDsv(opts.separator, trimmedDataString),
      {
        separator: opts.separator,
      },
    ]
  }
  // Otherwise, try to infer it
  const candidates = []
  for (const _separator of separatorsList) {
    const separator = _separator
      .replace(/\\r/g, '\r')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
    try {
      const parsed = parseDsv(separator, trimmedDataString)
      if (
        (parsed.length > 0 && Object.keys(parsed[0]).length > 1) ||
        separator === DefaultSeparator
      ) {
        candidates.push({
          separator,
          score: Object.keys(parsed[0]).length,
          parsed,
        })
      }
    } catch (e) {}
  }
  candidates.sort((a, b) => b.score - a.score)
  return [candidates[0].parsed, { separator: candidates[0].separator }]
}

const PARSERS = [
  { dataType: 'json', parse: JsonParser },
  { dataType: 'csv', parse: CsvParser },
]

export function parseData(data, opts) {
  for (const parser of PARSERS) {
    try {
      const [parsed, extra] = parser.parse(data, opts)
      return [parser.dataType, parsed, extra]
    } catch (e) {
      // console.error('Parsing error', e)
    }
  }
  return [null, null]
}

export function parseAndCheckData(dataString, opts) {
  const [dataType, data, extra] = parseData(dataString, opts)
  if (dataType === null) {
    // This should never happen
    return [
      dataType,
      data,
      'PARSE_FAILED',
      {},
    ]
  } else {
    if (dataType === 'json') {
      return ['json', data, null, extra]
    } else if (data.length > 0) {
      return [dataType, data, null, extra]
    } else {
      return [null, null, 'PARSE_EMPTY', {}]
    }
  }
}

function isScalarType(item) {
  return ['string', 'number', 'boolean'].includes(typeof item)
}

export function normalizeJsonArray(jsonArray) {
  return jsonArray
    .map((element) => {
      let iterateElement = element
      if (Array.isArray(iterateElement)) {
        const tmp = {}
        iterateElement.forEach((item, i) => {
          tmp[`Column ${i + 1}`] = item
        })
        iterateElement = tmp
      }
      if (isScalarType(iterateElement) || iterateElement === null) {
        iterateElement = { value: iterateElement }
      }
      const outElement = {}
      for (const key of Object.keys(iterateElement)) {
        const value = iterateElement[key]
        const property = key in Object.prototype ? safeColumnName(key) : key
        const valueType = typeof value
        if (Array.isArray(value)) {
          outElement[property] = value.filter(isScalarType).join(' ')
        } else if (valueType === 'object' && valueType !== null) {
          for (const nestedProperty in value) {
            const nestedValue = value[nestedProperty]
            if (isScalarType(nestedValue)) {
              outElement[`${property}.${nestedProperty}`] = nestedValue
            }
          }
        } else if (isScalarType(value)) {
          outElement[property] = value
        }
      }
      return outElement
    })
    .filter((item) => item !== null)
}
