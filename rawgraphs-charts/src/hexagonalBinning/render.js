import * as d3 from 'd3'
import * as d3Hexbin from 'd3-hexbin'
import { legend, labelsOcclusion } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { createXAxis, createYAxis } from '../charts-utils'

export function colorDomain(data, mapping, visualOptions) {
  const {
    width,
    height,
    diameter,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    xOrigin,
    yOrigin,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  if (!data) {
    return {
      domain: [],
      type: 'number',
    }
  }

  // x scale
  const xDomain = xOrigin
    ? [0, d3.max(data, (d) => d.x)]
    : d3.extent(data, (d) => d.x)

  const x = mapping.x.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear()

  x.domain(xDomain).rangeRound([0, chartWidth]).nice()

  // y scale
  const yDomain = yOrigin
    ? [0, d3.max(data, (d) => d.y)]
    : d3.extent(data, (d) => d.y)

  const y = mapping.y.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear()

  y.domain(yDomain).rangeRound([chartHeight, 0]).nice()

  const hexbin = d3Hexbin
    .hexbin()
    .x((d) => x(d.x))
    .y((d) => y(d.y))
    .radius(diameter / 2)
    .extent([
      [margin.left, margin.top],
      [chartWidth, chartHeight],
    ])

  const bins = hexbin(data)
  const domain = bins.map((d) => d.length)
  return {
    domain,
    type: 'number',
  }
}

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
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    diameter,
    weightSize,
    showPoints,
    dotsDiameter,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showCountLabels,
    showLabelsOutline,
    autoHideLabels,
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

  // x scale
  const xDomain = xOrigin
    ? [0, d3.max(data, (d) => d.x)]
    : d3.extent(data, (d) => d.x)

  const x =
    mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear()

  x.domain(xDomain).rangeRound([0, chartWidth]).nice()

  // y scale
  const yDomain = yOrigin
    ? [0, d3.max(data, (d) => d.y)]
    : d3.extent(data, (d) => d.y)

  const y =
    mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear()

  y.domain(yDomain).rangeRound([chartHeight, 0]).nice()

  const xAxis = createXAxis({
    xScale: x,
    yScale: y,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: y.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
  })

  const yAxis = createYAxis({
    yScale: y,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
  })

  const artboardBackground = d3
    .select(svgNode)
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
    .attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')')
    .attr('id', 'visualization')

  const axisLayer = svg.append('g').attr('id', 'axis')

  axisLayer.append('g').call(xAxis)
  axisLayer.append('g').call(yAxis)

  const vizLayer = svg.append('g').attr('id', 'viz')

  const hexbin = d3Hexbin
    .hexbin()
    .x((d) => x(d.x))
    .y((d) => y(d.y))
    .radius(diameter / 2)
    .extent([
      [margin.left, margin.top],
      [chartWidth, chartHeight],
    ])

  const bins = hexbin(data)

  const size = d3
    .scaleSqrt()
    .domain([0, d3.max(bins, (d) => d.length)])
    .rangeRound([weightSize ? 0 : diameter / 2, diameter / 2])

  const hex = vizLayer.selectAll('g').data(bins).join('g')

  hex
    .append('path')
    .attr('d', (d) => hexbin.hexagon(size(d.length)))
    .attr('data-seg', (d, i) => 'hx' + i)
    .attr('transform', (d) => `translate(${d.x},${d.y})`)
    .attr('fill', (d) => colorScale(d.length))
    .attr('stroke', 'white')

  if (showPoints) {
    hex
      .selectAll('circle')
      .data((d) => d)
      .join('circle')
      .attr('cx', (d) => x(d.x))
      .attr('cy', (d) => y(d.y))
      .attr('fill', 'black')
      .attr('r', dotsDiameter / 2)
  }

  if (showCountLabels) {
    hex
      .append('text')
      .attr('class', 'ig-onfill') // the text colour follows the hexagon's fill
      .attr('data-seg', (d, i) => 'hx' + i)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('x', (d) => d.x)
      .attr('y', (d) => d.y)
      .text((d) => d.length)
      .styles(styles.labelSecondary)
      .style('fill', (d) => readableOn(colorScale(d.length)))
  }

  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    hex.selectAll('text').styles(styles.labelOutline)
  }

  if (autoHideLabels) {
    labelsOcclusion(hex.selectAll('text'), (d) => d.length)
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    if (colorScale.domain().length) {
      chartLegend.addColor('count', colorScale)
    }

    legendLayer.call(chartLegend)
  }
}
