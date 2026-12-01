import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { pool } from './meta'

// BioChartist: forest plot, one row per estimate with its interval and an optional pooled effect

const textWidth = (text) => String(text).length * 6.2

export const intervalText = (e, decimals) => `${e.estimate.toFixed(decimals)} [${e.lower.toFixed(decimals)}, ${e.upper.toFixed(decimals)}]`
export const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    isRatio,
    nullValue,
    summary,
    showHeterogeneity,
    sizeByWeight,
    squareSize,
    strokeWidth,
    showValues,
    decimals,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const rows = data.filter((d) => [d.estimate, d.lower, d.upper].every(Number.isFinite))
  const log = !!isRatio && rows.length > 0 && rows.every((d) => d.estimate > 0 && d.lower > 0 && d.upper > 0)
  const nullAt = Number.isFinite(nullValue) ? (log && nullValue <= 0 ? 1 : nullValue) : log ? 1 : 0
  const dec = Math.max(0, Math.min(6, Math.round(Number(decimals)) || 0))
  const pooled = summary === 'fixed' || summary === 'random' ? pool(rows, { log }) : null
  const total = pooled ? pooled[summary] : null

  // rows in the order of the data, grouped under a header when there are subgroups
  const hasGroups = !!mapping.group.value
  const items = []
  if (hasGroups) {
    d3.groups(rows, (d) => d.group).forEach(([group, list]) => {
      items.push({ header: String(group) })
      list.forEach((d) => items.push({ row: d }))
    })
  } else rows.forEach((d) => items.push({ row: d }))
  const slots = items.length + (total ? 2 : 0)

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom
  const rowH = Math.max(14, Math.min(30, chartHeight / Math.max(1, slots + 1)))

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
    .attr('transform', `translate(${margin.left},${margin.top})`)
    .attr('id', 'viz')

  const labelW = Math.min(
    chartWidth * 0.38,
    (d3.max(items, (it) => (it.header ? textWidth(it.header) : textWidth(it.row.label) + 12)) || 0) + 8,
    chartWidth * 0.5
  )
  const valuesW = showValues ? textWidth(`-00.${'0'.repeat(dec)} [-00.${'0'.repeat(dec)}, -00.${'0'.repeat(dec)}]`) + 6 : 0
  const plotLeft = labelW + 14
  const plotRight = Math.max(plotLeft + 60, chartWidth - valuesW - 10)

  const all = [...rows.flatMap((d) => [d.lower, d.upper]), nullAt, ...(total ? [total.lower, total.upper] : [])]
  const [lo, hi] = d3.extent(all)
  const xScale = log
    ? d3.scaleLog().domain([lo / 1.1, hi * 1.1])
    : d3.scaleLinear().domain([lo - (hi - lo || 1) * 0.05, hi + (hi - lo || 1) * 0.05])
  xScale.range([plotLeft, plotRight])

  const axisY = slots * rowH + rowH * 0.4
  const maxW = d3.max(rows, (d) => Number(d.weight)) || 1
  const side = (d) =>
    sizeByWeight && mapping.weight.value && Number.isFinite(Number(d.weight))
      ? Math.max(3, squareSize * Math.sqrt(Math.max(0, Number(d.weight)) / maxW))
      : Math.max(3, squareSize * 0.6)

  // the line of no effect
  svg
    .append('line')
    .attr('class', 'ig-forest-null')
    .attr('x1', xScale(nullAt))
    .attr('x2', xScale(nullAt))
    .attr('y1', 0)
    .attr('y2', axisY)
    .attr('stroke', '#777')
    .attr('stroke-dasharray', '4 3')

  const axis = d3.axisBottom(xScale)
  if (log) axis.ticks(6, '~g')
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${axisY})`).call(axis)

  const body = svg.append('g').attr('class', 'ig-forest-rows')
  const cap = Math.min(5, rowH * 0.22)
  items.forEach((it, i) => {
    const y = rowH * (i + 0.5)
    if (it.header) {
      body
        .append('text')
        .attr('class', 'ig-forest-group')
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .attr('x', 0)
        .attr('y', y)
        .attr('dominant-baseline', 'middle')
        .text(it.header)
      return
    }
    const d = it.row
    const color = colorScale(d.color)
    const g = body.append('g').attr('class', 'ig-forest-row')
    g.append('text')
      .attr('class', 'ig-forest-label')
      .styles(styles.labelPrimary)
      .attr('x', hasGroups ? 12 : 0)
      .attr('y', y)
      .attr('dominant-baseline', 'middle')
      .text(String(d.label))
    const x1 = xScale(d.lower)
    const x2 = xScale(d.upper)
    g.append('path')
      .attr('class', 'ig-forest-interval')
      .attr('d', `M${x1},${y}H${x2}M${x1},${y - cap}V${y + cap}M${x2},${y - cap}V${y + cap}`)
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
      .attr('fill', 'none')
    const s = side(d)
    g.append('rect')
      .attr('class', 'ig-forest-square')
      .attr('x', xScale(d.estimate) - s / 2)
      .attr('y', y - s / 2)
      .attr('width', s)
      .attr('height', s)
      .attr('fill', color)
    if (showValues) {
      g.append('text')
        .attr('class', 'ig-forest-value')
        .styles(styles.labelSecondary)
        .attr('x', plotRight + 10)
        .attr('y', y)
        .attr('dominant-baseline', 'middle')
        .text(intervalText(d, dec))
    }
  })

  if (total) {
    const y = rowH * (items.length + 1.5)
    const half = rowH * 0.32
    const g = body.append('g').attr('class', 'ig-forest-summary')
    g.append('path')
      .attr('class', 'ig-forest-diamond')
      .attr(
        'd',
        `M${xScale(total.lower)},${y}L${xScale(total.estimate)},${y - half}L${xScale(total.upper)},${y}L${xScale(total.estimate)},${y + half}Z`
      )
      .attr('fill', '#1b1f27')
    g.append('text')
      .attr('class', 'ig-forest-summary-label')
      .attr('data-model', summary)
      .styles(styles.labelPrimary)
      .style('font-weight', 'bold')
      .attr('x', 0)
      .attr('y', y)
      .attr('dominant-baseline', 'middle')
      .text(summary === 'fixed' ? 'Fixed effect' : 'Random effects')
    if (showValues) {
      g.append('text')
        .attr('class', 'ig-forest-value')
        .styles(styles.labelSecondary)
        .style('font-weight', 'bold')
        .attr('x', plotRight + 10)
        .attr('y', y)
        .attr('dominant-baseline', 'middle')
        .text(intervalText(total, dec))
    }
    if (showHeterogeneity) {
      svg
        .append('text')
        .attr('class', 'ig-forest-het')
        .attr('data-q', pooled.Q)
        .attr('data-df', pooled.df)
        .attr('data-p', pooled.p)
        .attr('data-i2', pooled.i2)
        .styles(styles.labelSecondary)
        .attr('x', 0)
        .attr('y', axisY + 40)
        .text(
          `Heterogeneity: Q = ${pooled.Q.toFixed(2)} (df = ${pooled.df}), ${pText(pooled.p)}; I² = ${Math.round(pooled.i2 * 100)}%`
        )
    }
  }

  if (showLegend && hasGroups) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    const name = mapping.color.value || mapping.group.value
    if (name) chartLegend.addColor(name, colorScale)
    legendLayer.call(chartLegend)
  }
}
