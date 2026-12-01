import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per element found in a set; the regions are worked out in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator(
    'color',
    mapping,
    dataTypes,
    dimensions
  )

  'color' in mapping ? null : (mapping.color = { value: undefined })

  const results = []
  d3.rollups(
    data,
    (v) => {
      const color = mapping.color.value
        ? colorAggregator(v.map((e) => e[mapping.color.value]))
        : v[0][mapping.set.value]
      v.forEach((d) => {
        results.push({
          set: d[mapping.set.value],
          element: d[mapping.element.value],
          color,
        })
      })
    },
    (d) => d[mapping.set.value]
  )
  return results
}
