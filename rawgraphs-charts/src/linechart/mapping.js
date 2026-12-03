import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

export const mapData = function (data, mapping, dataTypes, dimensions) {
  
  const colorAggregator = getDimensionAggregator(
    'color',
    mapping,
    dataTypes,
    dimensions
  )
  const yAggregator = getDimensionAggregator(
    'y',
    mapping,
    dataTypes,
    dimensions
  )

  // add the non-compulsory dimensions.
  'color' in mapping ? null : (mapping.color = { value: undefined })
  'series' in mapping ? null : (mapping.series = { value: undefined })
  'lines' in mapping ? null : (mapping.lines = { value: undefined })

  let results = []

  const result = d3.rollups(
    data,
    (v) => {
      // BioChartist: the colour of the line, once (it was aggregated over the whole line at every x: n²)
      const color = colorAggregator(v.map((d) => d[mapping.color.value]))
      return d3.rollups(
        v,
        (vv) => {
          const item = {
            x: vv[0][mapping.x.value], //get the first one since it's grouped
            y: yAggregator(vv.map((d) => d[mapping.y.value])), // aggregate
            color, // aggregate
            series: vv[0][mapping.series.value], //get the first one since it's grouped
            lines: vv[0][mapping.lines.value], //get the first one since it's grouped
          }
          results.push(item)
        },
        (d) => String(d[mapping.x.value] ?? '') // sub-group functions. String() to enable grouping on dates (an empty cell is null)
      )
    },
    (d) => d[mapping.series.value], // series grouping
    (d) => d[mapping.lines.value] // group functions
  )

  return results
}
