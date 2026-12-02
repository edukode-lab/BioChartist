import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { fitCurve, curveXs } from '../curves'
import { fitSummary } from '../trendline'
import { manualRange, geometryId } from '../charts-utils'
import { drawRefLine } from '../refline'

// BioChartist: scatter plot with a least squares line per group and its 95% interval

/** "y = 1.23x + 4.5" with the sign of the intercept in the middle. */
export const equationText = (fit, yName = 'y', xName = 'x') => {
  const f = (v) => (Math.abs(v) >= 100 || Math.abs(v) < 0.01 ? v.toPrecision(3) : String(+v.toFixed(2)))
  const minus = (text) => text.replace('-', '−')
  const sign = fit.intercept < 0 ? '−' : '+'
  return `${yName} = ${minus(f(fit.slope))}·${xName} ${sign} ${f(Math.abs(fit.intercept))}`
}
export const pValueText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showPoints,
    dotsDiameter,
    pointsOpacity,
    showLine,
    fitKind,
    fitSpan,
    strokeWidth,
    bandKind,
    bandOpacity,
    showStats,
    xManual,
    xMin,
    xMax,
    yManual,
    yMin,
    yMax,
    refShow,
    refAxis,
    refValue,
    refLabel,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const valid = data.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y))
  const groups = d3.groups(valid, (d) => d.group).map(([group, rows]) => ({
    group,
    color: rows[0].color,
    rows,
    fit: showLine ? fitCurve(rows, fitKind, fitSpan) : null,
  }))

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  // one line of numbers per group under the x axis title: the plot gives them the room
  const statsLines = showLine && showStats ? groups.filter((g) => g.fit).length : 0
  const extraBottom = statsLines ? 8 + statsLines * 14 : 0
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom - extraBottom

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

  // a local regression has no single interval to shade
  const showBand = showLine && bandKind !== 'none' && fitKind !== 'lowess'
  const bandAt = (g, x) => {
    const e = g.fit.at(x)
    const h = bandKind === 'prediction' ? e.pi : bandKind === 'sd' ? e.sd : e.ci
    return { x, y: e.y, lo: e.y - h, hi: e.y + h }
  }
  const lineXs = (g, steps) => {
    const [a, b] = d3.extent(g.rows, (d) => d.x)
    return curveXs(g.fit, a, b, steps)
  }
  const bands = groups.filter((g) => g.fit && showBand).map((g) => lineXs(g).map((x) => bandAt(g, x)))

  const xRange = manualRange(xManual, xMin, xMax)
  const yRange = manualRange(yManual, yMin, yMax)
  const xScale = d3
    .scaleLinear()
    .domain(xRange || d3.extent(valid, (d) => d.x))
    .range([0, chartWidth])
  const yValues = [
    ...valid.map((d) => d.y),
    ...bands.flatMap((b) => b.flatMap((p) => [p.lo, p.hi])),
    ...groups.filter((g) => g.fit && !showBand).flatMap((g) => lineXs(g).map((x) => g.fit.at(x).y)),
  ]
  const yScale = d3
    .scaleLinear()
    .domain(yRange || d3.extent(yValues))
    .range([chartHeight, 0])
  if (!xRange) xScale.nice()
  if (!yRange) yScale.nice()

  svg
    .append('g')
    .attr('id', 'y axis')
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -6)
    .attr('text-anchor', 'start')
    .text(mapping.y.value)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${chartHeight})`)
    .call(d3.axisBottom(xScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 32)
    .attr('text-anchor', 'middle')
    .text(mapping.x.value)

  const clipId = geometryId('ig-reg-clip', -4, -4, chartWidth + 8, chartHeight + 8)
  svg
    .append('clipPath')
    .attr('id', clipId)
    .append('rect')
    .attr('x', -4)
    .attr('y', -4)
    .attr('width', chartWidth + 8)
    .attr('height', chartHeight + 8)
  const layer = svg
    .append('g')
    .attr('id', 'fits')
    .attr('clip-path', xRange || yRange ? `url(#${clipId})` : null)

  const area = d3
    .area()
    .x((p) => xScale(p.x))
    .y0((p) => yScale(p.lo))
    .y1((p) => yScale(p.hi))
  const line = d3
    .line()
    .x((p) => xScale(p.x))
    .y((p) => yScale(p.y))

  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-reg-group')
    if (g.fit && showBand) {
      one
        .append('path')
        .attr('class', 'ig-reg-band')
        .attr('d', area(lineXs(g).map((x) => bandAt(g, x))))
        .attr('fill', color)
        .attr('fill-opacity', bandOpacity)
    }
    if (showPoints) {
      one
        .selectAll('circle')
        .data(g.rows)
        .join('circle')
        .attr('class', 'ig-reg-point')
        .attr('cx', (d) => xScale(d.x))
        .attr('cy', (d) => yScale(d.y))
        .attr('r', Math.max(1, dotsDiameter / 2))
        .attr('fill', color)
        .attr('fill-opacity', pointsOpacity)
    }
    if (g.fit) {
      one
        .append('path')
        .attr('class', 'ig-reg-line')
        .attr('d', line(lineXs(g, g.fit.kind ? undefined : 1).map((x) => ({ x, y: g.fit.at(x).y }))))
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
    }
  })

  if (refShow) {
    drawRefLine(
      svg,
      refAxis === 'x'
        ? { scale: xScale, value: refValue, label: refLabel, length: chartHeight, styles, horizontal: true }
        : { scale: yScale, value: refValue, label: refLabel, length: chartWidth, styles }
    )
  }

  // the numbers a paper reports, one line per group under the x axis title
  if (statsLines) {
    const multiple = groups.length > 1
    groups
      .filter((g) => g.fit)
      .forEach((g, i) => {
        const f = g.fit
        const text = svg
          .append('text')
          .attr('class', 'ig-reg-stats')
          .attr('data-r2', f.r2)
          .attr('data-p', f.p)
          .attr('data-n', f.n)
          .styles(styles.labelSecondary)
          .attr('x', 0)
          .attr('y', chartHeight + margin.bottom + 4 + i * 14)
        const parts = fitSummary(f, mapping.y.value || 'y', mapping.x.value || 'x')
        text.text((multiple ? `${g.group}: ` : '') + parts.join(';  '))
      })
  }

  if (showLegend) {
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
