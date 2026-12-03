import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

/*
Credits:
Inspired by https://observablehq.com/@d3/parallel-coordinates
*/

// width of a text in the axis font, to leave room for the numbers and titles of the axes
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
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart
    orientation,
    strokeWidth,
    strokeOpacity,
    // color
    colorScale,
    // legend
    showLegend,
    legendWidth,
    // add below other options defined in visualOptions.js
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  const horizontal = orientation == 'horizontal'
  const keys = mapping.dimensions.value

  // The numbers of an axis stand on its left and its title above it: the plot leaves room for the
  // first axis' numbers, the last title's half width and one line above (what the margins lack).
  const firstScale = d3.scaleLinear(d3.extent(data, (d) => d.dimensions[0]), [0, 100])
  const firstTick = firstScale.tickFormat(10)
  const numbersWidth = d3.max(firstScale.ticks(10), (t) => textWidth(firstTick(t))) || 0
  const titleHalf = (d3.max(keys, (k) => textWidth(k)) || 0) / 2
  const extraLeft = Math.max(0, (horizontal ? titleHalf : Math.max(numbersWidth + 12, titleHalf)) - margin.left)
  const extraRight = Math.max(0, titleHalf + 4 - margin.right)
  const extraTop = Math.max(0, 18 - margin.top)
  let chartWidth = width - margin.left - margin.right - extraLeft - extraRight
  let chartHeight = height - margin.top - margin.bottom - extraTop

  // select the SVG element
  const svg = d3.select(node)
  // add background
  svg
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')
  //add viz group
  let viz = svg
    .append('g')
    .attr('id', 'viz')
    .attr('transform', `translate(${margin.left + extraLeft},${margin.top + extraTop})`)

  // create a boolean variable for simplicity

  const axesScales = new Map(
    Array.from(keys, (key, i) => [
      key,
      d3.scaleLinear(
        d3.extent(data, (d) => d.dimensions[i]),
        [0, horizontal ? chartWidth : chartHeight]
      ),
    ])
  )

  const catScales = d3.scalePoint(keys, [
    0,
    horizontal ? chartHeight : chartWidth,
  ])

  // BioChartist: an empty cell leaves a gap instead of a NaN that blanks the whole path
  const line = d3.line().defined((d, i) => Number.isFinite(axesScales.get(keys[i])(d)))

  if (horizontal) {
    line.x((d, i) => axesScales.get(keys[i])(d)).y((d, i) => catScales(keys[i]))
  } else {
    line.y((d, i) => axesScales.get(keys[i])(d)).x((d, i) => catScales(keys[i]))
  }

  //add lines
  viz
    .append('g')
    .attr('id', 'lines')
    .attr('fill', 'none')
    .selectAll('path')
    .data(data)
    .join('path')
    .attr('d', (d) => line(d.dimensions))
    .attr('stroke', (d) => colorScale(d.color))
    .attr('stroke-width', strokeWidth)
    .attr('stroke-opacity', strokeOpacity)

  // add axes
  viz
    .append('g')
    .selectAll('g')
    .data(keys)
    .join('g')
    .attr('transform', (d) =>
      horizontal
        ? `translate(0,${catScales(d)})`
        : `translate(${catScales(d)},0)`
    )
    .each(function (d) {
      if (horizontal) {
        d3.select(this).call(d3.axisBottom(axesScales.get(d)))
      } else {
        d3.select(this).call(d3.axisLeft(axesScales.get(d)))
      }
    })
    .call((g) =>
      g
        .append('text')
        .attr('y', -6)
        .attr('text-anchor', horizontal ? 'start' : 'middle')
        .attr('fill', 'currentColor')
        .text((d) => d)
        .styles(styles.axisLabel)
    )

  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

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
