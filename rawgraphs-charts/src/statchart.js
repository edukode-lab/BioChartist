// BioChartist: the frame shared by the statistical charts: background, plot group, titled axes and legend.
import * as d3 from 'd3'
import { legend, getDimensionAggregator } from '@rawgraphs/rawgraphs-core'
import './d3-styles.js'

/** The color dimension shared by the grouped charts. */
export const colorDimension = {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: { number: 'sum', string: 'csvDistinct', date: 'csvDistinct' },
}

/**
 * The color of one row: the color variable, else its group, else a single shared one.
 * @returns {(row) => any}
 */
export function rowColor(mapping, dataTypes, dimensions) {
  const aggregate = getDimensionAggregator('color', mapping, dataTypes, dimensions)
  return (d) => {
    if (mapping.color && mapping.color.value) return aggregate([d[mapping.color.value]])
    return mapping.group && mapping.group.value ? d[mapping.group.value] : 'points'
  }
}

export function frame(svgNode, visualOptions) {
  const { width, height, background, marginTop, marginRight, marginBottom, marginLeft, showLegend, legendWidth } = visualOptions
  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${marginLeft},${marginTop})`).attr('id', 'viz')
  return { svg, chartWidth: width - marginLeft - marginRight, chartHeight: height - marginTop - marginBottom }
}

/**
 * Left and bottom axes of a plot spanned by the ranges of the two scales.
 * @returns the two title texts, so a chart can tag them for translation
 */
export function axes(svg, { xScale, yScale, xTitle, yTitle, styles }) {
  const [x0, x1] = xScale.range()
  const [bottom, top] = yScale.range()
  const y = svg
    .append('g')
    .attr('id', 'y axis')
    .attr('transform', `translate(${x0},0)`)
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', top - 10)
    .attr('text-anchor', 'start')
    .text(yTitle)
  const x = svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${bottom})`)
    .call(d3.axisBottom(xScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', (x0 + x1) / 2)
    .attr('y', 34)
    .attr('text-anchor', 'middle')
    .text(xTitle)
  return { x, y }
}

/** The color legend at the right of the artboard. */
export function colorLegend(svgNode, visualOptions, name, colorScale) {
  const { width, marginTop, showLegend, legendWidth } = visualOptions
  if (!showLegend || !name) return
  const layer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`)
  const chartLegend = legend().legendWidth(legendWidth)
  chartLegend.addColor(name, colorScale)
  layer.call(chartLegend)
}

/** The margins every one of these charts has. */
export const frameOptions = ({ top = 30, right = 20, bottom = 50, left = 55 } = {}) => ({
  marginTop: { type: 'number', label: 'Margin (top)', default: top, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: right, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: bottom, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: left, group: 'artboard' },
})

export const legendOptions = {
  showLegend: { type: 'boolean', label: 'Show legend', default: false, group: 'artboard' },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: { showLegend: false },
    container: 'width',
    containerCondition: { showLegend: true },
  },
}

export const colorScaleOption = {
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: { scaleType: 'ordinal', interpolator: 'interpolateSpectral' },
    group: 'colors',
  },
}

/** A number the user may have left empty. */
export const sized = (value, fallback) => (Number.isFinite(value) ? value : fallback)

/** A cell as a number; empty cells are not zeros. */
export const toNumber = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v))
