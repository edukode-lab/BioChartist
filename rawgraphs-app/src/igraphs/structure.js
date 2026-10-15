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

const GRAPH_HINT = {
  'rawgraphs.chorddiagram': 'Needs source, target and value columns.',
  'rawgraphs.sankeydiagram': 'Needs source, target and value columns.',
  'rawgraphs.alluvialdiagram': 'Needs two or more categorical columns and a size.',
  'rawgraphs.matrixplot': 'Needs two categorical columns and a value.',
  'rawgraphs.arcdiagram': 'Needs source, target and value columns.',
}
export const chartHint = (id) => GRAPH_HINT[id] || null

const s = (chartId, name, score, reason) => ({ chartId, name, score, reason })

/**
 * @param {{dataset: object[], dataTypes: object}} data  parsed RAWGraphs data
 * @returns {{kind: string, title: string, notes: string[], matrix: object|null,
 *            suggestions: object[]}}
 */
export function analyzeStructure(data) {
  const { dataset, dataTypes } = data
  const cols = columnsByType(dataTypes)
  const notes = []
  const nCols = Object.keys(dataTypes).length

  Object.keys(dataTypes).forEach((c) => {
    if (c.trim() === '') notes.push('A column has no header name.')
  })
  const empty = Object.keys(dataTypes).filter((c) => {
    const filled = dataset.filter((r) => clean(r[c]) !== '').length
    return filled / Math.max(dataset.length, 1) < 0.2
  })
  if (empty.length) notes.push(`Mostly empty columns: ${empty.join(', ')}.`)
  if (dataset.length < 2) notes.push('Very few rows; check the selected sheet.')

  const matrix = detectMatrix(dataset, cols)
  if (matrix) {
    return {
      kind: 'matrix',
      title: `Square matrix ${matrix.size}×${matrix.size}${matrix.symmetric ? ', symmetric' : ''}`,
      notes,
      matrix,
      suggestions: [
        s('rawgraphs.chorddiagram', 'Chord diagram', 0.9, 'Convert to a list (source, target, value) first.'),
        s('rawgraphs.matrixplot', 'Matrix plot', 0.8, 'Works after converting to a list.'),
        s('rawgraphs.sankeydiagram', 'Sankey diagram', 0.5, 'Only if the matrix is directed.'),
      ],
    }
  }

  const nStr = cols.string.length
  const nNum = cols.number.length

  if (nCols > 12) {
    notes.push('Large table: choose only the columns you need in the mapping step.')
    return {
      kind: 'table',
      title: `General table: ${dataset.length} rows × ${nCols} columns`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.barchart', 'Bar chart', 0.8, 'Count rows per category column.'),
        s('rawgraphs.treemap', 'Treemap', 0.7, 'Pick 2–3 category columns as levels.'),
        s('rawgraphs.sunburst', 'Sunburst', 0.7, 'Pick 2–3 category columns as levels.'),
        s('rawgraphs.alluvialdiagram', 'Alluvial diagram', 0.7, 'Compare 2–3 category columns.'),
      ],
    }
  }

  if (cols.date.length >= 1 && nNum >= 1) {
    return {
      kind: 'timeseries',
      title: `Time series: ${cols.date[0]} with ${nNum} numeric column${nNum > 1 ? 's' : ''}`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.linechart', 'Line chart', 0.9, 'Date on x, value on y.'),
        s('rawgraphs.streamgraph', 'Streamgraph', nStr ? 0.7 : 0.3, 'Needs a category to stack.'),
        s('rawgraphs.horizongraph', 'Horizon graph', nStr ? 0.6 : 0.3, 'Good for many series.'),
      ],
    }
  }

  if (nStr >= 2 && nNum >= 1 && nStr <= 2) {
    return {
      kind: 'flows',
      title: `Long format: ${nStr} categorical + ${nNum} numeric columns`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.sankeydiagram', 'Sankey diagram', 0.9, 'Source, target, value.'),
        s('rawgraphs.chorddiagram', 'Chord diagram', 0.9, 'Source, target, value.'),
        s('rawgraphs.alluvialdiagram', 'Alluvial diagram', 0.7, 'Categories as steps.'),
        s('rawgraphs.arcdiagram', 'Arc diagram', 0.6, 'Source, target, value.'),
      ],
    }
  }

  if (nStr >= 3 && nNum >= 1) {
    return {
      kind: 'hierarchy',
      title: `Nested categories: ${nStr} categorical columns + size`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.treemap', 'Treemap', 0.9, 'Columns are levels, numeric is size.'),
        s('rawgraphs.sunburst', 'Sunburst', 0.9, 'Columns are levels.'),
        s('rawgraphs.circlepacking', 'Circle packing', 0.8, 'Columns are levels.'),
        s('rawgraphs.alluvialdiagram', 'Alluvial diagram', 0.6, 'Columns as steps.'),
      ],
    }
  }

  if (nNum >= 3 && nStr <= 1) {
    return {
      kind: 'wide',
      title: `Wide format: ${dataset.length} rows × ${nNum} numeric columns`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.parallelcoordinates', 'Parallel coordinates', 0.85, 'One axis per numeric column.'),
        s('rawgraphs.radarchart', 'Radar chart', 0.7, 'Stack columns first for categories.'),
        s('rawgraphs.violinplot', 'Violin plot', 0.6, 'Use "Stack on" to unpivot the columns.'),
        s('rawgraphs.boxplot', 'Box plot', 0.6, 'Use "Stack on" to unpivot the columns.'),
      ],
    }
  }

  if (nStr >= 1 && nNum >= 1) {
    return {
      kind: 'categorical',
      title: `Categories with values: ${nStr} categorical + ${nNum} numeric`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.barchart', 'Bar chart', 0.9, 'Category on one axis, value on the other.'),
        s('rawgraphs.piechart', 'Pie chart', 0.5, 'Few categories only.'),
        s('rawgraphs.bubblechart', 'Bubble chart', 0.5, 'Category + size.'),
      ],
    }
  }

  if (nNum >= 2) {
    return {
      kind: 'numeric',
      title: `${nNum} numeric columns`,
      notes,
      matrix: null,
      suggestions: [
        s('rawgraphs.bubblechart', 'Scatter / bubble chart', 0.8, 'One column per axis.'),
        s('rawgraphs.hexagonalbinning', 'Hexagonal binning', 0.6, 'For many points.'),
        s('rawgraphs.contourplot', 'Contour plot', 0.5, 'For many points.'),
      ],
    }
  }

  notes.push(`Could not recognise the structure (${nCols} columns).`)
  return { kind: 'unknown', title: 'Structure not recognised', notes, matrix: null, suggestions: [] }
}

const csvCell = (v) => {
  const str = clean(v)
  return /[",\x0a\x0d]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

/** Square matrix -> CSV text with columns source,target,value (zeros dropped). */
export function matrixToListCsv(data, matrix, { keepZeros = false, upperOnly = matrix.symmetric } = {}) {
  const { dataset, dataTypes } = data
  const labels = dataset.map((r) => clean(r[matrix.labelCol]))
  const numeric = Object.keys(dataTypes).filter((c) => c !== matrix.labelCol)
  const lines = ['source,target,value']
  dataset.forEach((row, i) => {
    numeric.forEach((col, j) => {
      const v = row[col]
      if (v == null || v === '') return
      if (!keepZeros && Number(v) === 0) return
      if (upperOnly && j < i) return
      lines.push([labels[i], clean(col), v].map(csvCell).join(','))
    })
  })
  return lines.join('\n')
}
