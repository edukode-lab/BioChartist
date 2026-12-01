import { rowColor } from '../statchart'

// one row per individual: the curves are estimated per group in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['event', 'group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    time: d[mapping.duration.value],
    event: mapping.event.value ? d[mapping.event.value] : 1,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d),
  }))
}
