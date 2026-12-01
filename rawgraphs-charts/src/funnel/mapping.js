import { rowColor } from '../statchart'

// one row per study: the pooled effect and the test are computed in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['estimate', 'lower', 'upper', 'stderr', 'label', 'group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  const read = (d, id) => (mapping[id].value ? d[mapping[id].value] : undefined)
  return data.map((d) => ({
    estimate: read(d, 'estimate'),
    lower: read(d, 'lower'),
    upper: read(d, 'upper'),
    stderr: read(d, 'stderr'),
    label: read(d, 'label'),
    group: read(d, 'group'),
    color: color(d),
  }))
}
