import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per record; the curves are computed in the render, which knows the options
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator(
    'color',
    mapping,
    dataTypes,
    dimensions
  )

  'group' in mapping ? null : (mapping.group = { value: undefined })
  'count' in mapping ? null : (mapping.count = { value: undefined })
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
          sample: d[mapping.sample.value],
          species: d[mapping.species.value],
          group: d[mapping.group.value],
          count: mapping.count.value ? d[mapping.count.value] : undefined,
          color,
        })
      })
    },
    (d) => d[mapping.group.value]
  )
  return results
}
