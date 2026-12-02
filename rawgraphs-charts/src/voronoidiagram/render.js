import * as d3 from 'd3'
import { legend, dateFormats, labelsOcclusion } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { createXAxis, createYAxis } from '../charts-utils'

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn(color) {
  const c = d3.rgb(color)
  if (Number.isNaN(c.r)) return '#1b1f27'
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255
  return lum > 0.6 ? '#1b1f27' : '#ffffff'
}

export function render(
  node,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    showStroke,
    showPoints,
    dotsDiameter,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    labelStyles,
    //ticks
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  const chartWidth = width - margin.left - margin.right
  // The titles of the axes used to sit over the data. The plot gives them the room the margins do not
  // have: the title of x below the ticks, the title of y above the axis.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) - margin.top)
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom)
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom

  // select the SVG element
  const svg = d3.select(node)

  svg
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  // scales
  // x scale
  const xDomain = xOrigin
    ? [0, d3.max(data, (d) => d.x)]
    : d3.extent(data, (d) => d.x)

  const xScale =
    mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear()

  xScale.domain(xDomain).rangeRound([0, chartWidth]).nice()

  // y scale
  const yDomain = yOrigin
    ? [0, d3.max(data, (d) => d.y)]
    : d3.extent(data, (d) => d.y)

  const yScale =
    mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear()

  yScale.domain(yDomain).rangeRound([chartHeight, 0]).nice()

  // axes
  const xAxis = createXAxis({
    xScale,
    yScale,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: yScale.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
  })

  const yAxis = createYAxis({
    yScale,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
  })

  const vizLayer = svg
    .append('g')
    .attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')')
    .attr('id', 'visualization')

  // BioChartist: a point without x or y has no cell (one NaN spoils the whole triangulation)
  data = data.filter((d) => Number.isFinite(xScale(d.x)) && Number.isFinite(yScale(d.y)))
  let points = data.map((d) => [xScale(d.x), yScale(d.y)])

  const delaunay = d3.Delaunay.from(points)

  const voronoi = delaunay.voronoi([0, 0, chartWidth, chartHeight])

  const cells = vizLayer
    .append('g')
    .attr('id', 'cells')
    .attr('stroke', showStroke ? '#ccc' : null)
    .selectAll('path')
    .data(points)
    .join('path')
    .attr('fill', (d, i) => colorScale(data[i].color))
    .attr('data-seg', (d, i) => 'vo' + i)
    .attr('d', (d, i) => voronoi.renderCell(i))

  if (showPoints) {
    const dots = vizLayer
      .append('g')
      .selectAll('cicle')
      .data(data)
      .join('circle')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', dotsDiameter / 2)
      .attr('fill', 'black')
  }

  const axisLayer = vizLayer.append('g').attr('id', 'axis')

  axisLayer.append('g').call(xAxis)
  axisLayer.append('g').call(yAxis)

  const labelsLayer = vizLayer.append('g').attr('id', 'labels')

  labelsLayer
    .selectAll('g')
    .data(mapping.label.value ? data : [])
    .join('g')
    .attr('transform', (d) => `translate(${xScale(d.x)},${yScale(d.y)})`)
    .append('text')
    .attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the cell's fill
    .attr('data-seg', (d) => 'vo' + data.indexOf(d))
    .attr('x', 0)
    .attr('y', 0)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'text-before-edge')
    .selectAll('tspan')
    .data((d) => (Array.isArray(d.label) ? d.label : [d.label]))
    .join('tspan')
    .attr('x', 0)
    .attr('y', 0)
    .attr('dy', (d, i) => i * 12)
    .text((d, i) => {
      if (d && mapping.label.dataType[i].type === 'date') {
        return d3.timeFormat(dateFormats[mapping.label.dataType[i].dateFormat])(
          d
        )
      } else {
        return d
      }
    })
    .styles((d, i) => styles[labelStyles[i]])

  // the name takes the colour that reads on its cell
  labelsLayer.selectAll('text').each(function (d) {
    const ink = readableOn(colorScale(d.color))
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink)
  })

  labelsLayer.selectAll('text').call((sel) => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height
      return `translate(0,${
        showPoints ? -height - dotsDiameter / 2 - 2 : -height / 2
      })`
    })
  })

  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline)
  }

  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), (d) => d.size)
  }

  if (showLegend) {
    const legendLayer = svg
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale)
    }

    legendLayer.call(chartLegend)
  }
}
