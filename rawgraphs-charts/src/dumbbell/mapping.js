import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one entry per category and value column: the name of the column is the color of its dots (so
// the two values of a dumbbell are told apart and have a legend); the means are made in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['value2', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions)
  const series = [mapping.value.value, mapping.value2.value].filter(Boolean).map(String)
  return data.flatMap((d) =>
    series.map((name) => ({
      category: d[mapping.category.value],
      series: name,
      value: d[name],
      // a color column, when there is one, colors the rows; else every value column has its own color
      color: mapping.color.value ? colorAggregator([d[mapping.color.value]]) : name,
    }))
  )
}
