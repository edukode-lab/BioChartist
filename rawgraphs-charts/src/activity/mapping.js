import { rowColor } from '../statchart'

// one row per record: the densities are computed in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    time: d[mapping.time.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d),
  }))
}
