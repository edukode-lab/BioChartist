import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { createXAxis, createYAxis } from '../charts-utils'

// width of a text in the axis font, to leave room for the names of the groups
function textWidth(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = '10px Arial, sans-serif'
    return ctx.measureText(String(text)).width
  } catch (e) {
    return String(text).length * 5.5
  }
}

export function render(
  node,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  // destructurate visual visualOptions
  const {
    // default options
    width,
    height,
    background,
    showLegend = false,
    //margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    padding,
    interpolation,
    bands: bandsOption,
    negativeStyle,
    // color
    colorScale,
    // ticks
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
  } = visualOptions

  // a whole number of bands, at least one (the field accepts any number)
  const bands = Math.max(1, Math.round(bandsOption) || 1)

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  // select the SVG element
  const svg = d3.select(node)

  // nest data
  let nestedData = d3.groups(data, (d) => d.group)

  // the names of the groups stand on the left and the title of the x axis goes below the ticks:
  // the plot gives them the room the margins do not have
  const widestName = d3.max(nestedData, (d) => textWidth(d[0])) || 0
  const extraLeft = Math.max(0, widestName + 14 - margin.left)
  const extraBottom = Math.max(0, 15 + (mapping.x.value ? 16 : 0) - margin.bottom)
  const chartWidth = width - margin.left - extraLeft - margin.right
  const chartHeight = height - margin.top - margin.bottom - extraBottom

  const groupsDomain = nestedData.map((d) => d[0])

  const groupsScale = d3
    .scaleBand()
    .range([0, chartHeight])
    .domain(groupsDomain)
    .paddingOuter(0)
    .paddingInner(padding / (chartWidth / groupsDomain.length))

  // x scale
  const xDomain = d3.extent(data, (e) => e.x)
  const xScale =
    mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear()

  xScale.domain(xDomain).range([0, chartWidth])

  // y scale

  const yDomain = [
    0,
    d3.max([-d3.min(data, (e) => e.y), d3.max(data, (e) => e.y)]) / bands,
  ]
  const yScale = d3
    .scaleLinear()
    .domain(yDomain)
    .range([groupsScale.bandwidth(), 0])

  // area function
  // BioChartist: an empty cell leaves a gap instead of a NaN that blanks the whole path
  let area = d3
    .area()
    .defined((d) => d.x != null && Number.isFinite(xScale(d.x)) && Number.isFinite(yScale(d.y)))
    .curve(d3[interpolation])
    .x((d) => xScale(d.x))
    .y0(groupsScale.bandwidth())
    .y1((d) => yScale(d.y))

  // create the clip path
  svg
    .append('clipPath')
    .attr('id', 'groupClipPath')
    .append('rect')
    .attr('x', 0)
    .attr('y', 0)
    .attr('width', chartWidth)
    .attr('height', groupsScale.bandwidth())

  // add background
  svg
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  // append areas
  let viz = svg
    .append('g')
    .attr(
      'transform',
      (d) => 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')'
    )

  let horizons = viz
    .attr('id', 'areas')
    .selectAll('g')
    .data(nestedData)
    .join('g')
    .attr('transform', (d) => 'translate(0,' + groupsScale(d[0]) + ')')
    .attr('id', (d) => d[0])
    .attr('clip-path', 'url(#groupClipPath)')

  //draw the positive areas
  horizons
    .append('g')
    .attr('id', 'positive')
    .selectAll('path')
    // create an array corresponding to the amount of required bands
    .data((d) =>
      [...Array(bands).keys()].map((e, i) => ({
        index: i,
        data: d,
      }))
    )
    .join('path')
    .attr('d', (d) => area(d.data[1]))
    .attr('fill', colorScale('positive'))
    .attr('opacity', 1 / bands)
    .attr(
      'transform',
      (d) => `translate(0, ${groupsScale.bandwidth() * d.index})`
    )

  // draw the negative areas
  horizons
    .append('g')
    .attr('id', 'negative')
    .selectAll('path')
    .data((d) =>
      [...Array(bands).keys()].map((e, i) => ({
        index: i,
        data: d,
      }))
    )
    .join('path')
    .attr('d', (d) => area(d.data[1]))
    .attr('fill', colorScale('negative'))
    .attr('opacity', 1 / bands)
    // if negative style is "top", just translate it.
    // otherwise, flip it and move to bottm.
    .attr('transform', (d) => {
      if (negativeStyle == 'top') {
        return `translate(0, ${
          -groupsScale.bandwidth() - groupsScale.bandwidth() * d.index
        })`
      } else if (negativeStyle == 'mirrored') {
        return `scale(1,-1) translate(0, ${
          -2 * groupsScale.bandwidth() - groupsScale.bandwidth() * d.index
        })`
      }
    })

  const yAxis = createYAxis({
    yScale: groupsScale,
    yTicksAuto: true,
    label: null,
    showLabel: false,
    tickSizeOuter: 0,
  })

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
    tickSizeOuter: 0,
  })

  const axisLayer = viz.append('g').attr('id', 'axis')

  axisLayer.append('g').call(yAxis)
  axisLayer.append('g').call(xAxis)
}
