import * as d3 from 'd3'
import { frame, colorLegend } from '../statchart'
import { dumbbellRows } from './stats'

// BioChartist: lollipop chart (one value per category) and dumbbell chart (two values joined by a line)

const clip = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text)
const num = (v) => String(+Number(v).toPrecision(4))

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { order, dotsDiameter, stickWidth, showValues, showChange, xTitle, colorScale } = visualOptions
  const first = String(mapping.value.value)
  const second = mapping.value2 && mapping.value2.value ? String(mapping.value2.value) : undefined
  const rows = dumbbellRows(data, { order, first, second })
  const dumbbell = rows.some((d) => d.second !== null)
  const longest = d3.max(rows, (d) => String(d.name).length) * 6.6 || 0
  const left = Math.max(visualOptions.marginLeft, Math.min(visualOptions.width * 0.35, longest + 18))
  const { svg, chartWidth, chartHeight } = frame(svgNode, { ...visualOptions, marginLeft: left })

  if (!rows.length) {
    svg
      .append('text')
      .attr('class', 'ig-dumbbell-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the categories and the values')
    return
  }

  const values = rows.flatMap((d) => [d.first, ...(d.second === null ? [] : [d.second])])
  // a lollipop stands on zero, so the axis includes it
  const lo = dumbbell ? d3.min(values) : Math.min(0, d3.min(values))
  const hi = dumbbell ? d3.max(values) : Math.max(0, d3.max(values))
  const room = (hi - lo || 1) * 0.06
  const xScale = d3.scaleLinear().domain([lo - (dumbbell || lo < 0 ? room : 0), hi + room]).nice().range([0, chartWidth])
  const band = Math.min(40, chartHeight / rows.length)
  const top = (chartHeight - band * rows.length) / 2
  const yOf = (i) => top + i * band + band / 2
  const r = Math.max(2.5, Math.min(dotsDiameter / 2, band * 0.4))

  // light guides at the ticks, the baseline of a lollipop, and the axis
  svg
    .append('g')
    .attr('class', 'ig-dumbbell-grid')
    .selectAll('line')
    .data(xScale.ticks(6))
    .join('line')
    .attr('x1', xScale)
    .attr('x2', xScale)
    .attr('y1', top)
    .attr('y2', top + band * rows.length)
    .attr('stroke', '#e3e6eb')
  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${top + band * rows.length})`)
    .call(d3.axisBottom(xScale).ticks(6))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 36)
    .attr('text-anchor', 'middle')
    .text(xTitle || (dumbbell ? '' : first))
  if (!dumbbell && lo < 0) {
    svg.append('line').attr('x1', xScale(0)).attr('x2', xScale(0)).attr('y1', top).attr('y2', top + band * rows.length).attr('stroke', '#777')
  }

  const nameRoom = Math.max(6, Math.floor((left - 14) / 6.6))
  svg
    .append('g')
    .attr('class', 'ig-dumbbell-names')
    .selectAll('text')
    .data(rows)
    .join('text')
    .styles(styles.labelSecondary)
    .attr('x', -8)
    .attr('y', (d, i) => yOf(i))
    .attr('text-anchor', 'end')
    .attr('dominant-baseline', 'central')
    .text((d) => clip(String(d.name), nameRoom))

  // each value column has its own color, unless a column of colors was chosen: then the row has one
  const byColumn = !mapping.color || !mapping.color.value
  const colorOf = (series, d) => colorScale(byColumn ? series : d.color)
  const layer = svg.append('g').attr('class', 'ig-dumbbell-rows')
  rows.forEach((d, i) => {
    const y = yOf(i)
    const one = layer.append('g').attr('class', 'ig-dumbbell-row')
    const x1 = xScale(d.first)
    const x2 = d.second === null ? x1 : xScale(d.second)
    one
      .append('line')
      .attr('class', 'ig-dumbbell-stick')
      .attr('x1', d.second === null ? xScale(0) : x1)
      .attr('x2', x2)
      .attr('y1', y)
      .attr('y2', y)
      .attr('stroke', d.second === null ? colorOf(first, d) : '#b8c2cb')
      .attr('stroke-width', stickWidth)
      .attr('stroke-opacity', d.second === null ? 0.9 : 1)
    one
      .append('circle')
      .attr('class', 'ig-dumbbell-dot')
      .attr('cx', x1)
      .attr('cy', y)
      .attr('r', r)
      .attr('fill', colorOf(first, d))
      .append('title')
      .text(`${d.name}: ${first} = ${num(d.first)}`)
    if (d.second !== null) {
      one
        .append('circle')
        .attr('class', 'ig-dumbbell-dot')
        .attr('cx', x2)
        .attr('cy', y)
        .attr('r', r)
        .attr('fill', byColumn ? colorOf(second, d) : '#ffffff')
        .attr('stroke', byColumn ? 'none' : colorOf(second, d))
        .attr('stroke-width', byColumn ? 0 : 2.5)
        .append('title')
        .text(`${d.name}: ${second} = ${num(d.second)}`)
    }
    if (showValues || (showChange && d.change !== null)) {
      const right = Math.max(x1, d.second === null ? x1 : x2)
      const text = showChange && d.change !== null ? `${d.change > 0 ? '+' : ''}${num(d.change)}` : num(d.first)
      one
        .append('text')
        .attr('class', 'ig-dumbbell-value')
        .styles(styles.labelSecondary)
        .attr('x', Math.min(chartWidth - 2, right + r + 5))
        .attr('y', y)
        .attr('dominant-baseline', 'central')
        .attr('text-anchor', right + r + 5 + text.length * 6 > chartWidth ? 'end' : 'start')
        .text(text)
    }
  })

  colorLegend(svgNode, visualOptions, dumbbell ? 'Values' : first, colorScale)
}
