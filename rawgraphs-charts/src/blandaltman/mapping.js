import { rowColor } from '../statchart'

// one point per pair of measurements; the differences and their limits are computed in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'label', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    a: d[mapping.methodA.value],
    b: d[mapping.methodB.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    label: mapping.label.value ? d[mapping.label.value] : undefined,
    color: color(d),
  }))
}
