import * as d3 from 'd3'
import { geometryId } from '../charts-utils'
import { frame, axes, colorLegend, sized } from '../statchart'
import { pText } from '../significance/marks'
import { pool } from '../forestplot/meta'
import { studies, egger, Z975 } from './stats'

// BioChartist: funnel plot of a meta-analysis

// two-sided limits of p = 0.1, 0.05 and 0.01
const LEVELS = [
  { z: 1.644854, fill: '#ffffff' },
  { z: Z975, fill: '#d9dee4' },
  { z: 2.575829, fill: '#c3cad3' },
]
const FEW = 10

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    isRatio,
    summary,
    showFunnel,
    showContours,
    nullValue,
    dotsDiameter,
    pointsOpacity,
    showLabels,
    showNote,
    xTitle,
    yTitle,
    colorScale,
  } = visualOptions
  const mapped = (id) => !!(mapping[id] && mapping[id].value)
  const hasError = mapped('stderr')
  const complete = mapped('estimate') && (hasError || (mapped('lower') && mapped('upper')))
  const log = !!isRatio
  const list = complete ? studies(data, { log, hasError }) : []
  const pooled = list.length > 1 ? pool(list.map((d) => ({ estimate: d.y, se: d.se }))) : null
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  if (!pooled) {
    svg
      .append('text')
      .attr('class', 'ig-funnel-message')
      .attr('data-kind', complete ? 'studies' : 'variables')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text(
        complete
          ? 'A funnel plot needs at least 2 studies with an estimate and its error'
          : 'Choose the estimate and its interval (or its standard error)'
      )
    return
  }

  const model = summary === 'random' ? 'random' : 'fixed'
  const center = pooled[model].estimate
  const nothing = log ? Math.log(nullValue > 0 ? nullValue : 1) : sized(nullValue, 0)
  const deepest = d3.max(list, (d) => d.se) * 1.08
  const points = list.map((d) => d.y)
  const reach = [
    ...points,
    center,
    ...(showFunnel ? [center - Z975 * deepest, center + Z975 * deepest] : []),
    ...(showContours ? [nothing] : []),
  ]
  const [low, high] = d3.extent(reach)
  const room = (high - low || 1) * 0.05
  const domain = [low - room, high + room]
  // the plot is computed on the analysis scale; ratios are labelled as ratios
  const inner = d3.scaleLinear().domain(domain).range([0, chartWidth])
  const xScale = log ? d3.scaleLog().domain(domain.map(Math.exp)).range([0, chartWidth]) : inner
  const yScale = d3.scaleLinear().domain([deepest, 0]).range([chartHeight, 0])

  const clip = geometryId('ig-funnel-clip', 0, 0, chartWidth, chartHeight)
  svg.append('clipPath').attr('id', clip).append('rect').attr('width', chartWidth).attr('height', chartHeight)
  const behind = svg.append('g').attr('clip-path', `url(#${clip})`)
  const triangle = (middle, z) =>
    `M${inner(middle)},0L${inner(middle + z * deepest)},${chartHeight}L${inner(middle - z * deepest)},${chartHeight}Z`

  if (showContours) {
    const shades = behind.append('g').attr('class', 'ig-funnel-contours ig-fixed-color')
    // outermost first: beyond p = 0.01 is the darkest, inside p = 0.1 stays white
    shades.append('rect').attr('width', chartWidth).attr('height', chartHeight).attr('fill', '#aab3be')
    ;[...LEVELS].reverse().forEach((level) => {
      shades.append('path').attr('class', 'ig-funnel-contour').attr('d', triangle(nothing, level.z)).attr('fill', level.fill)
    })
  }

  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || String(mapping.estimate.value),
    yTitle: yTitle || 'Standard error',
  })
  if (!yTitle) titles.y.attr('class', 'ig-funnel-ylabel')
  if (log) {
    svg.select('[id="x axis"]').call(d3.axisBottom(xScale).ticks(6, '~g'))
  }

  const lines = svg.append('g').attr('class', 'ig-funnel-lines').attr('clip-path', `url(#${clip})`)
  lines
    .append('line')
    .attr('class', 'ig-funnel-center')
    .attr('x1', inner(center))
    .attr('x2', inner(center))
    .attr('y1', 0)
    .attr('y2', chartHeight)
    .attr('stroke', '#444444')
    .attr('stroke-dasharray', '5 3')
  if (showFunnel) {
    ;[-1, 1].forEach((side) =>
      lines
        .append('line')
        .attr('class', 'ig-funnel-limit')
        .attr('x1', inner(center))
        .attr('y1', 0)
        .attr('x2', inner(center + side * Z975 * deepest))
        .attr('y2', chartHeight)
        .attr('stroke', '#555555')
    )
  }

  const layer = svg.append('g').attr('class', 'ig-funnel-points')
  const dots = layer
    .selectAll('circle')
    .data(list)
    .join('circle')
    .attr('class', 'ig-funnel-point')
    .attr('cx', (d) => inner(d.y))
    .attr('cy', (d) => yScale(d.se))
    .attr('r', Math.max(1, dotsDiameter / 2))
    .attr('fill', (d) => colorScale(d.color))
    .attr('fill-opacity', pointsOpacity)
  dots.append('title').text((d) => `${d.label ?? ''} ${(log ? Math.exp(d.y) : d.y).toPrecision(3)} (SE ${d.se.toPrecision(3)})`.trim())
  if (showLabels && mapped('label')) {
    layer
      .selectAll('text')
      .data(list)
      .join('text')
      .attr('class', 'ig-funnel-label')
      .styles(styles.labelSecondary)
      .attr('x', (d) => inner(d.y) + dotsDiameter / 2 + 3)
      .attr('y', (d) => yScale(d.se) + 3)
      .text((d) => d.label)
  }

  if (showNote) {
    const test = egger(list)
    const shown = pooled[model]
    const back = (v) => (log ? Math.exp(v) : v)
    const numbers = [back(shown.estimate), back(shown.lower), back(shown.upper)].map((v) => v.toFixed(2))
    const note = (cls, y, text) =>
      svg
        .append('text')
        .attr('class', `ig-funnel-note ${cls}`)
        .styles(styles.labelSecondary)
        .attr('x', 0)
        .attr('y', chartHeight + y)
        .text(text)
    note(
      'ig-funnel-pooled',
      50,
      `${model === 'fixed' ? 'Fixed effect' : 'Random effects'}: ${numbers[0]} [${numbers[1]}, ${numbers[2]}] · k = ${list.length}`
    )
      .attr('data-model', model)
      .attr('data-estimate', numbers[0])
      .attr('data-lower', numbers[1])
      .attr('data-upper', numbers[2])
      .attr('data-k', list.length)
    if (test) {
      note(
        'ig-funnel-egger',
        63,
        `Egger test: intercept = ${test.intercept.toFixed(2)}, t = ${test.t.toFixed(2)}, df = ${test.df}, ${pText(test.p)}`
      )
        .attr('data-intercept', test.intercept.toFixed(2))
        .attr('data-t', test.t.toFixed(2))
        .attr('data-df', test.df)
        .attr('data-p', test.p)
      if (list.length < FEW) note('ig-funnel-few', 76, `With fewer than ${FEW} studies the test has little power`)
    }
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
