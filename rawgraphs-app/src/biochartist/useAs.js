// "Use as…": the column-first view of the chart's variables (dimensions).
// Pure functions over the mapping, so the columns pane stays thin and these are testable.
import { acceptsType, buildDimensionMapping, dimensionsOf, typeOf } from './autoMap'

export const columnsOf = (mapping, dim) => (mapping && mapping[dim.id] && mapping[dim.id].value) || []
export const aggsOf = (mapping, dim) =>
  (mapping && mapping[dim.id] && mapping[dim.id].config && mapping[dim.id].config.aggregation) || []

export const isDone = (mapping, dim) => columnsOf(mapping, dim).length >= (dim.minValues || 1)

/** required variables that still lack a column */
export const missingDims = (chart, mapping) =>
  dimensionsOf(chart, mapping).filter((d) => d.required && !isDone(mapping, d))

/** the variables a column is used in, with its position inside each (variables with several columns) */
export function usesOf(chart, mapping, col) {
  const uses = []
  ;((chart && chart.dimensions) || []).forEach((dim) => {
    const i = columnsOf(mapping, dim).indexOf(col)
    if (i >= 0) uses.push({ dim, index: i })
  })
  return uses
}

/**
 * What choosing `col` for `dim` would do:
 * 'here' it already is there · 'free' goes in an empty variable · 'replace' takes the place of another
 * column · 'add' joins the others · 'no' its type does not fit.
 */
export function relation(mapping, dim, col, dataTypes) {
  const cols = columnsOf(mapping, dim)
  if (cols.includes(col)) return 'here'
  if (!acceptsType(dim, typeOf(dataTypes[col]))) return 'no'
  if (!cols.length) return 'free'
  return dim.multiple ? 'add' : 'replace'
}

function withDim(mapping, dim, cols, aggs, dataTypes) {
  const next = { ...mapping }
  if (cols.length) next[dim.id] = buildDimensionMapping(dim, cols, dataTypes, aggs)
  else delete next[dim.id]
  return next
}

export function assign(mapping, dim, col, dataTypes) {
  const cols = columnsOf(mapping, dim)
  if (!dim.multiple) return withDim(mapping, dim, [col], [], dataTypes)
  if (cols.includes(col)) return mapping
  return withDim(mapping, dim, [...cols, col], [...aggsOf(mapping, dim), undefined], dataTypes)
}

export function unassign(mapping, dim, col, dataTypes) {
  const cols = columnsOf(mapping, dim)
  const aggs = aggsOf(mapping, dim)
  const i = cols.indexOf(col)
  if (i < 0) return mapping
  return withDim(mapping, dim, cols.filter((x, j) => j !== i), aggs.filter((x, j) => j !== i), dataTypes)
}

/** moves a column one place earlier (-1) or later (+1) among the columns of a variable */
export function moveIn(mapping, dim, col, delta, dataTypes) {
  const cols = [...columnsOf(mapping, dim)]
  const aggs = [...aggsOf(mapping, dim)]
  const i = cols.indexOf(col)
  const j = i + delta
  if (i < 0 || j < 0 || j >= cols.length) return mapping
  ;[cols[i], cols[j]] = [cols[j], cols[i]]
  ;[aggs[i], aggs[j]] = [aggs[j], aggs[i]]
  return withDim(mapping, dim, cols, aggs, dataTypes)
}

export function setAggregation(mapping, dim, col, agg, dataTypes) {
  const cols = columnsOf(mapping, dim)
  const i = cols.indexOf(col)
  if (i < 0) return mapping
  const aggs = cols.map((c, j) => aggsOf(mapping, dim)[j])
  aggs[i] = agg
  return withDim(mapping, dim, cols, aggs, dataTypes)
}
