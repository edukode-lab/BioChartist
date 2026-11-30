import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per measurement; the bins are worked out in the render, which knows the options
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator(
    'color',
    mapping,
    dataTypes,
    dimensions
  )

  'group' in mapping ? null : (mapping.group = { value: undefined })
  'color' in mapping ? null : (mapping.color = { value: undefined })

  const results = []
  d3.rollups(
    data,
    (v) => {
      const color = mapping.color.value
        ? colorAggregator(v.map((e) => e[mapping.color.value]))
        : v[0][mapping.group.value]
      v.forEach((d) => {
        results.push({
          value: d[mapping.value.value],
          group: d[mapping.group.value],
          color,
        })
      })
    },
    (d) => d[mapping.group.value]
  )
  return results
}
