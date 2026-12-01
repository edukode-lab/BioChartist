import { rowColor } from '../statchart'

// one row per sample with its measurements: each cell of the matrix reads two of them
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  const columns = [].concat(mapping.variables.value || [])
  return data.map((d) => ({
    values: columns.map((c) => d[c]),
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d),
  }))
}
