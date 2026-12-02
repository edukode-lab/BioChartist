import { rowColor } from '../statchart'

// one row per record: the density, the box and the dots are made in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    value: d[mapping.value.value],
    color: color(d),
  }))
}
