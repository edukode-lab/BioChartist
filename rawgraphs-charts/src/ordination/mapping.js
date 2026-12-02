import * as d3 from 'd3'
import { getDimensionAggregator } from '@rawgraphs/rawgraphs-core'

// one row per record; the ellipses are fitted in the render, which knows the options
export const mapData = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions)

  ;['x', 'y', 'abundances'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const species = [].concat(mapping.abundances.value || [])
  'group' in mapping ? null : (mapping.group = { value: undefined })
  'label' in mapping ? null : (mapping.label = { value: undefined })
  'color' in mapping ? null : (mapping.color = { value: undefined })

  const arrows = [].concat((mapping.arrows && mapping.arrows.value) || [])
  const results = []
  d3.rollups(
    data,
    (v) => {
      const color = mapping.color.value
        ? colorAggregator(v.map((e) => e[mapping.color.value]))
        : v[0][mapping.group.value]
      v.forEach((d) => {
        results.push({
          x: mapping.x.value ? d[mapping.x.value] : undefined,
          y: mapping.y.value ? d[mapping.y.value] : undefined,
          abund: species.length >= 2 ? species.map((c) => d[c]) : undefined,
          group: d[mapping.group.value],
          label: mapping.label.value ? d[mapping.label.value] : undefined,
          color,
          arrows: arrows.map((c) => d[c]),
        })
      })
    },
    (d) => d[mapping.group.value]
  )
  return results
}
