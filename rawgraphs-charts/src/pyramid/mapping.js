import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per individual (or per count): the classes are made in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['individuals', 'panel', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = getDimensionAggregator('color', mapping, dataTypes, dimensions)
  return data.map((d) => ({
    age: d[mapping.age.value],
    sex: d[mapping.sex.value],
    count: mapping.individuals.value ? d[mapping.individuals.value] : undefined,
    panel: mapping.panel.value ? d[mapping.panel.value] : undefined,
    color: mapping.color.value ? color([d[mapping.color.value]]) : d[mapping.sex.value],
  }))
}
