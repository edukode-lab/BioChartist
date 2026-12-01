import { rowColor } from '../statchart'

// one row per record: the quantiles are computed per group in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    value: d[mapping.value.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d),
  }))
}
