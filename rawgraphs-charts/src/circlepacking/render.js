import * as d3 from 'd3'
import { legend, labelsOcclusion } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

/*
Credits:
Inspired by https://observablehq.com/@d3/circle-packing
*/

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn(color) {
  const c = d3.rgb(color)
  if (Number.isNaN(c.r)) return '#1b1f27'
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255
  return lum > 0.6 ? '#1b1f27' : '#ffffff'
}

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    // artboard
    width,
    height,
    background,
    // margin
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legend
    showLegend,
    legendWidth,
    // chart options
    padding,
    sortCirclesBy,
    // color
    colorScale,
    // labels
    showLabelsOutline,
    showHierarchyLabels,
    hierarchyLabelsStyle,
    autoHideLabels,
    labelStyles,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  //check if there are negative values, in case throw error
  data.forEach((d) => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative')
    }
  })

  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  // create the hierarchical structure
  const nest = d3.rollup(
    data,
    (v) => v[0],
    ...mapping.hierarchy.value.map((level) => (d) => d.hierarchy.get(level))
  )

  const hierarchy = d3
    .hierarchy(nest)
    .sum((d) => (d[1] instanceof Map ? 0 : d[1].size)) // since maps have a .size porperty in native javascript, sum only values for leaves, and not for Maps
    .sort((a, b) => {
      if (sortCirclesBy !== 'original') {
        return d3[sortCirclesBy](a.value, b.value)
      }
    })

  const pack = (data) =>
    d3
      .pack()
      .size([chartWidth, chartHeight])
      .padding(showHierarchyLabels ? padding + 4 : padding)(hierarchy)

  // BioChartist: with every size at 0 the pack has nothing to share out (every circle at NaN)
  if (!(hierarchy.value > 0)) throw new Error('"Size" needs values above zero')
  const root = pack(nest)
  root.leaves().forEach((d, i) => (d.segId = 'cp' + i))

  const circle = d3
    .arc()
    .innerRadius(0)
    .outerRadius((d) => d)
    .startAngle(-Math.PI)
    .endAngle(Math.PI)

  // add background
  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('transform', 'translate(' + margin.left + ',' + margin.top + ')')
    .attr('id', 'viz')

  const node = svg
    .append('g')
    .attr('id', 'nodes')
    .selectAll('g')
    .data(root.descendants())
    .join('g')
    .attr('transform', (d) => `translate(${d.x + 1},${d.y + 1})`)
    .attr('id', (d) => d.data[0])

  node
    .append('path')
    .attr('id', (d) => 'p_' + (d.x + d.y + d.r + d.depth + d.height))
    .attr('d', (d) => circle(d.r))
    .attr('fill', (d) => (d.children ? 'none' : colorScale(d.data[1].color)))
    .attr('stroke', (d) => (d.children ? '#ccc' : 'none'))
    .attr('data-seg', (d) => d.segId || null)

  const leaves = node.filter((d) => !d.children)

  if (showHierarchyLabels) {
    const parents = node.filter((d) => d.children)
    if (hierarchyLabelsStyle === 'onPath') {
      parents
        .append('text')
        .attr('fill', 'black')
        .attr('text-anchor', 'middle')
        .attr('font-family', "'Arial', sans-serif")
        .attr('font-size', 8)
        .attr('dominant-baseline', 'middle')
        .append('textPath')
        .attr('href', (d) => '#p_' + (d.x + d.y + d.r + d.depth + d.height))
        .attr('startOffset', '50%')
        .text((d) => d.data[0])
    }
    if (hierarchyLabelsStyle === 'onPoint') {
      parents
        .append('text')
        .attr('fill', 'black')
        .attr('text-anchor', 'middle')
        .attr('font-family', "'Arial', sans-serif")
        .attr('font-size', 8)
        .attr('dominant-baseline', 'middle')
        .attr('x', (d) => 0)
        .attr('y', (d) => -d.r)
        .text((d) => d.data[0])
    }
  }

  const labelsLayer = svg.append('g').attr('id', 'labels')

  // without a Label variable, each circle is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length)

  labelsLayer
    .selectAll('g')
    .data(hasLabel || showLeafNames ? root.leaves() : [])
    .join('g')
    .attr('transform', (d) => `translate(${d.x + 1},${d.y + 1})`)
    .append('text')
    .attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the circle's fill
    .attr('data-seg', (d) => d.segId)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'text-before-edge')
    .selectAll('tspan')
    .data((d, i, a) => {
      if (!hasLabel) return [d.data[0]]
      return Array.isArray(d.data[1].label)
        ? d.data[1].label
        : [d.data[1].label]
    })
    .join('tspan')
    .attr('x', 0)
    .attr('y', 0)
    .attr('dy', (d, i) => i * 12)
    .text((d, i) => {
      if (d && hasLabel && mapping.label.dataType[i].type === 'date') {
        return d3.timeFormat(dateFormats[mapping.label.dataType[i].dateFormat])(
          d
        )
      } else {
        return d
      }
    })
    .styles((d, i) => styles[labelStyles[i]] || styles.labelPrimary)

  // the name takes the colour that reads on its circle
  labelsLayer.selectAll('text.ig-onfill').each(function (d) {
    const ink = readableOn(colorScale(d.data[1].color))
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink)
  })

  labelsLayer.selectAll('text').call((sel) => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height
      return `translate(0,${-height / 2})`
    })
  })

  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr

    labelsLayer.selectAll('text').styles(styles.labelOutline)
  }

  if (autoHideLabels) {
    //labelsOcclusion(texts, (d) => d.r)
    labelsOcclusion(labelsLayer.selectAll('text'), (d) => d.r)
  }

  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    if (mapping.color.value) {
      chartLegend.addColor(
        mapping.color.value + ` [${mapping.color.config.aggregation}]`,
        colorScale
      )
    }
    // calculate the scale
    let sizeScale = d3
      .scaleSqrt()
      .domain(d3.extent(hierarchy.leaves(), (d) => d.value))
      .rangeRound(d3.extent(hierarchy.leaves(), (d) => d.r))

    // if the maximum radius is bigger than a quarter of the legend width,
    // we must rescale it to fit in it. In this way, the maximum diameter in the legend
    // will be the half of legend width
    if (sizeScale.range()[1] > legendWidth / 4) {
      sizeScale
        .domain([
          sizeScale.invert(legendWidth / 8),
          sizeScale.invert(legendWidth / 4),
        ])
        .rangeRound([legendWidth / 8, legendWidth / 4])
    }

    chartLegend.addSize(
      mapping.size.value
        ? mapping.size.value + ` [${mapping.size.config.aggregation}]`
        : 'Number of records',
      sizeScale,
      'circle'
    )

    legendLayer.call(chartLegend)
  }
}
