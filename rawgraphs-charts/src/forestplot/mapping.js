import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per estimate: nothing is aggregated, the render lays the rows out as they come
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions)

  ;['weight', 'group', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })

  return data.map((d) => ({
    label: d[mapping.label.value],
    estimate: d[mapping.estimate.value],
    lower: d[mapping.lower.value],
    upper: d[mapping.upper.value],
    weight: mapping.weight.value ? d[mapping.weight.value] : undefined,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: mapping.color.value ? colorAggregator([d[mapping.color.value]]) : mapping.group.value ? d[mapping.group.value] : 'estimates',
  }))
}
