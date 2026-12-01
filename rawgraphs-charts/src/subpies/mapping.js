import { rowColor } from '../statchart'

// one row per record or per amount: the sums are made in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['size', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    group: d[mapping.group.value],
    subgroup: d[mapping.subgroup.value],
    size: mapping.size.value ? d[mapping.size.value] : undefined,
    color: color(d),
  }))
}
