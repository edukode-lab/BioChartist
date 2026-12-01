import { rowColor } from '../statchart'

// one row per measurement: the curves are fitted per group in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    dose: d[mapping.dose.value],
    response: d[mapping.response.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d),
  }))
}
