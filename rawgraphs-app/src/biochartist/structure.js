// Heuristic detection of the table structure of a parsed dataset and of the
// charts that fit it. Pure functions, no React: easy to test and extend.

const typeOf = (t) => (typeof t === 'string' ? t : t && t.type) || 'string'

function columnsByType(dataTypes) {
  const out = { number: [], string: [], date: [], boolean: [] }
  Object.entries(dataTypes).forEach(([name, t]) => {
    const kind = typeOf(t)
    ;(out[kind] || out.string).push(name)
  })
  return out
}

const clean = (v) => (v == null ? '' : String(v).trim())

// A square matrix: one label column whose values are the numeric headers.
function detectMatrix(dataset, cols) {
  if (cols.number.length < 2 || dataset.length !== cols.number.length) return null
  const labelCol = cols.string.length === 1 ? cols.string[0] : null
  if (labelCol === null) return null
  const labels = dataset.map((r) => clean(r[labelCol]))
  const headers = new Set(cols.number.map(clean))
  const matches = labels.filter((l) => headers.has(l)).length
  if (matches / labels.length < 0.8) return null

  const byLabel = Object.fromEntries(dataset.map((r) => [clean(r[labelCol]), r]))
  let symmetric = true
  for (const a of labels) {
    for (const b of labels) {
      const va = byLabel[a] && byLabel[a][b]
      const vb = byLabel[b] && byLabel[b][a]
      if (va != null && vb != null && Number(va) !== Number(vb)) symmetric = false
    }
  }
  return { labelCol, size: labels.length, symmetric }
}

// charts that suit each kind of table, with how well (0..1)
const SUGGESTIONS = {
  matrix: [['rawgraphs.chorddiagram', 0.9], ['rawgraphs.matrixplot', 0.8], ['rawgraphs.sankeydiagram', 0.5]],
  table: [['rawgraphs.barchart', 0.8], ['rawgraphs.treemap', 0.7], ['rawgraphs.sunburst', 0.7], ['rawgraphs.alluvialdiagram', 0.7]],
  flows: [['rawgraphs.sankeydiagram', 0.9], ['rawgraphs.chorddiagram', 0.9], ['rawgraphs.alluvialdiagram', 0.7], ['rawgraphs.arcdiagram', 0.6]],
  hierarchy: [['rawgraphs.treemap', 0.9], ['rawgraphs.sunburst', 0.9], ['rawgraphs.circlepacking', 0.8], ['rawgraphs.alluvialdiagram', 0.6]],
  wide: [['rawgraphs.parallelcoordinates', 0.85], ['rawgraphs.radarchart', 0.7], ['rawgraphs.violinplot', 0.6], ['rawgraphs.boxplot', 0.6]],
  categorical: [['rawgraphs.barchart', 0.9], ['rawgraphs.piechart', 0.5], ['rawgraphs.bubblechart', 0.5]],
  numeric: [['rawgraphs.bubblechart', 0.8], ['rawgraphs.hexagonalbinning', 0.6], ['rawgraphs.contourplot', 0.5]],
  unknown: [],
}

const result = (kind, matrix = null, suggestions = SUGGESTIONS[kind]) => ({
  kind,
  matrix,
  suggestions: suggestions.map(([chartId, score]) => ({ chartId, score })),
})

/**
 * @param {{dataset: object[], dataTypes: object}} data  parsed RAWGraphs data
 * @returns {{kind: string, matrix: object|null, suggestions: {chartId: string, score: number}[]}}
 */
export function analyzeStructure(data) {
  const { dataset, dataTypes } = data
  const cols = columnsByType(dataTypes)
  const nCols = Object.keys(dataTypes).length

  const matrix = detectMatrix(dataset, cols)
  if (matrix) return result('matrix', matrix)

  const nStr = cols.string.length
  const nNum = cols.number.length
  // a large table: count rows per category, or nest a few category columns
  if (nCols > 12) return result('table')
  if (cols.date.length >= 1 && nNum >= 1) {
    // stacked or many series need a category column
    return result('timeseries', null, [
      ['rawgraphs.linechart', 0.9],
      ['rawgraphs.streamgraph', nStr ? 0.7 : 0.3],
      ['rawgraphs.horizongraph', nStr ? 0.6 : 0.3],
    ])
  }
  if (nStr === 2 && nNum >= 1) return result('flows')
  if (nStr >= 3 && nNum >= 1) return result('hierarchy')
  if (nNum >= 3 && nStr <= 1) return result('wide')
  if (nStr >= 1 && nNum >= 1) return result('categorical')
  if (nNum >= 2) return result('numeric')
  return result('unknown')
}

const csvCell = (v) => {
  const str = clean(v)
  return /[",\x0a\x0d]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

/**
 * Square matrix -> CSV text with columns source, target, value (zeros dropped).
 * A symmetric matrix holds every relation twice (A→B and B→A) plus the
 * diagonal (each item with itself): each pair is listed once, by its labels,
 * whatever the order of the columns.
 * @param {string[]} headers  names of the three new columns, in the UI language
 */
export function matrixToListCsv(
  data,
  matrix,
  {
    keepZeros = false,
    upperOnly = matrix.symmetric,
    keepDiagonal = !matrix.symmetric,
    headers = ['source', 'target', 'value'],
  } = {}
) {
  const { dataset, dataTypes } = data
  const labels = dataset.map((r) => clean(r[matrix.labelCol]))
  const numeric = Object.keys(dataTypes).filter((c) => c !== matrix.labelCol)
  const lines = [headers.map(csvCell).join(',')]
  const seen = new Set()
  dataset.forEach((row, i) => {
    numeric.forEach((col) => {
      const v = row[col]
      if (v == null || v === '') return
      if (!keepZeros && Number(v) === 0) return
      const source = labels[i]
      const target = clean(col)
      if (source === target && !keepDiagonal) return
      if (upperOnly) {
        const pair = [source, target].sort().join('\u0001')
        if (seen.has(pair)) return
        seen.add(pair)
      }
      lines.push([source, target, v].map(csvCell).join(','))
    })
  })
  return lines.join('\n')
}
