import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one value per cell of the matrix (rows x columns); the clustering is done in the render
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions)

  return d3
    .rollups(
      data,
      (v) => ({
        row: v[0][mapping.rows.value],
        column: v[0][mapping.columns.value],
        color: colorAggregator(v.map((d) => d[mapping.color.value])),
      }),
      (d) => d[mapping.rows.value] + '\u0001' + d[mapping.columns.value]
    )
    .map((d) => d[1])
}
