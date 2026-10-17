import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { errorOf, summarize } from './stats'

// iGraphs: the mean of each group with its error bar, as bars or points

const ERROR_NAMES = { sd: 'SD', se: 'SE', ci95: '95% CI' }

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
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    errorType,
    errorDirection,
    markType,
    barsWidth,
    dotsDiameter,
    capWidth,
    errorWidth,
    showPoints,
    pointsJitter,
    showNote,
    yOrigin,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom
  const bars = markType !== 'points'

  // one summary per group, in the order the groups appear
  const groups = d3.groups(data, (d) => d.group).map(([group, rows]) => {
    const stats = summarize(rows.map((d) => d.value))
    const err = errorType === 'none' ? NaN : errorOf(stats, errorType)
    return { group, color: rows[0].color, rows, ...stats, err }
  })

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

  // Y range: means with their errors, the points when shown, and 0 for bars
  const hasErr = (g) => Number.isFinite(g.err)
  const reach = groups.flatMap((g) => [
    g.mean,
    hasErr(g) ? g.mean + g.err : g.mean,
    hasErr(g) && errorDirection !== 'up' ? g.mean - g.err : g.mean,
    ...(showPoints ? g.rows.map((d) => d.value) : []),
  ]).filter(Number.isFinite)
  if (bars || yOrigin) reach.push(0)
  const manual =
    yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax
  const yScale = d3
    .scaleLinear()
    .domain(
      manual ? [Math.min(yMin, yMax), Math.max(yMin, yMax)] : d3.extent(reach)
    )
    .range([chartHeight, 0])
  if (!manual) yScale.nice()

  const xScale = d3
    .scaleBand()
    .range([0, chartWidth])
    .domain(groups.map((g) => g.group))
    .paddingInner(1 - Math.max(0.1, Math.min(1, barsWidth)))
    .paddingOuter(0.5)
  const center = (g) => xScale(g.group) + xScale.bandwidth() / 2

  svg
    .append('g')
    .attr('id', 'y axis')
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 4)
    .attr('text-anchor', 'start')
    .attr('dominant-baseline', 'hanging')
    .text(mapping['value'].value)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', 'translate(0,' + chartHeight + ')')
    .call(d3.axisBottom(xScale))

  const clipId = 'ig-mean-clip-' + Math.random().toString(36).slice(2, 8)
  svg
    .append('clipPath')
    .attr('id', clipId)
    .append('rect')
    .attr('x', -margin.left)
    .attr('width', chartWidth + margin.left + margin.right)
    .attr('height', chartHeight)

  const marks = svg
    .append('g')
    .attr('id', 'means')
    .attr('clip-path', manual ? `url(#${clipId})` : null)
    .selectAll('g')
    .data(groups)
    .join('g')

  const base = yScale(Math.max(yScale.domain()[0], Math.min(0, yScale.domain()[1])))
  if (bars) {
    marks
      .append('rect')
      .attr('x', (g) => xScale(g.group))
      .attr('width', xScale.bandwidth())
      .attr('y', (g) => Math.min(base, yScale(g.mean)))
      .attr('height', (g) => Math.abs(base - yScale(g.mean)))
      .attr('fill', (g) => colorScale(g.color))
  }

  if (showPoints) {
    const spread = xScale.bandwidth() * Math.max(0, Math.min(1, pointsJitter || 0))
    const random = d3.randomLcg(42)
    marks
      .append('g')
      .attr('class', 'ig-points')
      .selectAll('circle')
      .data((g) => g.rows.filter((d) => Number.isFinite(d.value)))
      .join('circle')
      .attr('r', 2.5)
      .attr('cx', (d) => xScale(d.group) + xScale.bandwidth() / 2 + (random() - 0.5) * spread)
      .attr('cy', (d) => yScale(d.value))
      .attr('fill', bars ? '#333333' : (d) => colorScale(d.color))
      .attr('fill-opacity', 0.6)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 0.5)
  }

  // error bars: a vertical line with a cap at each end
  const errorColor = (g) => (bars ? '#1b1f27' : colorScale(g.color))
  const withErr = marks.filter(hasErr).append('g').attr('class', 'ig-error')
  const top = (g) => yScale(g.mean + g.err)
  const bottom = (g) => (errorDirection === 'up' ? yScale(g.mean) : yScale(g.mean - g.err))
  withErr
    .append('line')
    .attr('x1', center)
    .attr('x2', center)
    .attr('y1', top)
    .attr('y2', bottom)
  withErr
    .append('line')
    .attr('x1', (g) => center(g) - capWidth / 2)
    .attr('x2', (g) => center(g) + capWidth / 2)
    .attr('y1', top)
    .attr('y2', top)
  if (errorDirection !== 'up') {
    withErr
      .append('line')
      .attr('x1', (g) => center(g) - capWidth / 2)
      .attr('x2', (g) => center(g) + capWidth / 2)
      .attr('y1', bottom)
      .attr('y2', bottom)
  }
  withErr
    .selectAll('line')
    .attr('stroke', function () {
      return errorColor(d3.select(this.parentNode).datum())
    })
    .attr('stroke-width', errorWidth)

  if (!bars) {
    marks
      .append('circle')
      .attr('class', 'ig-mean')
      .attr('cx', center)
      .attr('cy', (g) => yScale(g.mean))
      .attr('r', dotsDiameter / 2)
      .attr('fill', (g) => colorScale(g.color))
      .attr('stroke', background)
  }

  // what the error bars are and how many values each mean has: journals ask for it
  if (showNote && groups.length) {
    const ns = groups.map((g) => g.n)
    const nMin = d3.min(ns)
    const nMax = d3.max(ns)
    const n = nMin === nMax ? `${nMin}` : `${nMin}–${nMax}`
    const kind = ERROR_NAMES[errorType]
    svg
      .append('text')
      .attr('class', 'ig-note')
      .attr('data-error', kind ? errorType : 'none')
      .attr('data-n', n)
      .styles(styles.labelSecondary)
      .attr('x', 0)
      .attr('y', chartHeight + margin.bottom - 8)
      .text(kind ? `Mean ± ${kind} (n = ${n})` : `Mean (n = ${n})`)
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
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
