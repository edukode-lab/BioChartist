import { rowColor } from '../statchart'

// one row per record: the Hill numbers are computed in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'count', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    species: d[mapping.species.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    count: mapping.count.value ? d[mapping.count.value] : undefined,
    color: color(d),
  }))
}
