import * as d3 from 'd3'
import { geometryId } from '../charts-utils'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { errorOf, summarize } from '../significance/stats'
import {
  TEST_NAMES,
  drawBrackets,
  placeBrackets,
  runSignificance,
  shownPairs,
} from '../significance/marks'
import { drawRefLine, refOptions } from '../refline'

// BioChartist: the mean of each group with its error bar, as bars or points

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
    pointsColored,
    showNote,
    sigTest,
    sigLabel,
    sigShowNs,
    yOrigin,
    yManual,
    yLog,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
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
  // The axis titles sit outside the drawing (y above the axis, x below the names, then the note);
  // the plot gives them the room the margins do not have
  const extraTop = Math.max(0, (mapping['value'].value ? 18 : 0) - margin.top)
  const extraBottom = Math.max(
    0,
    15 + (mapping['group'].value ? 18 : 0) + (showNote ? 20 : 0) - margin.bottom
  )
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom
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
    .attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')')
    .attr('id', 'viz')

  // Y range: means with their errors, the points when shown, and 0 for bars
  const hasErr = (g) => Number.isFinite(g.err)
  const reach = groups.flatMap((g) => [
    g.mean,
    hasErr(g) ? g.mean + g.err : g.mean,
    hasErr(g) && errorDirection !== 'up' ? g.mean - g.err : g.mean,
    ...(showPoints ? g.rows.map((d) => d.value) : []),
  ]).filter(Number.isFinite)
  if ((bars || yOrigin) && !yLog) reach.push(0)
  const manual =
    yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax
  // BioChartist: a logarithmic axis needs positive values; the rest are left out of it
  const positive = reach.filter((v) => v > 0)
  const log = !!yLog && positive.length > 0
  const logLow = log ? (manual ? Math.max(Math.min(yMin, yMax), d3.min(positive)) : d3.min(positive) / 1.1) : 0
  const yScale = (log ? d3.scaleLog() : d3.scaleLinear())
    .domain(
      manual
        ? [log ? logLow : Math.min(yMin, yMax), Math.max(yMin, yMax)]
        : log
        ? [logLow, d3.max(positive) * 1.1]
        : d3.extent(reach)
    )
    .range([chartHeight, 0])
  if (!manual && !log) yScale.nice()
  // a value that cannot be drawn on a log axis sits at the foot of it
  const ys = (v) => yScale(log ? Math.max(v, yScale.domain()[0]) : v)

  const xScale = d3
    .scaleBand()
    .range([0, chartWidth])
    .domain(groups.map((g) => g.group))
    .paddingInner(1 - Math.max(0.1, Math.min(1, barsWidth)))
    .paddingOuter(0.5)
  const center = (g) => xScale(g.group) + xScale.bandwidth() / 2

  // significance: brackets stacked above the groups, with room made at the top
  const sig = runSignificance(
    groups.map((g) => ({ name: g.group, values: g.rows.map((d) => d.value) })),
    sigTest
  )
  const topOf = (i) => {
    const g = groups[i]
    return Math.max(
      g.mean,
      hasErr(g) ? g.mean + g.err : g.mean,
      ...(showPoints ? g.rows.map((d) => d.value).filter(Number.isFinite) : [])
    )
  }
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: (i) => center(groups[i]),
    topOf,
    yScale,
    chartHeight,
  })

  svg
    .append('g')
    .attr('id', 'y axis')
    .call(log ? d3.axisLeft(yScale).ticks(6, '~g') : d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -6)
    .attr('text-anchor', 'start')
    .text(mapping['value'].value)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', 'translate(0,' + chartHeight + ')')
    .call(d3.axisBottom(xScale))
    .call((g) => {
      if (!mapping['group'].value) return
      g.append('text')
        .styles(styles.axisLabel)
        .attr('x', chartWidth / 2)
        .attr('y', 29)
        .attr('text-anchor', 'middle')
        .text(mapping['group'].value)
    })

  const clipId = geometryId('ig-mean-clip', -margin.left, 0, chartWidth + margin.left + margin.right, chartHeight)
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

  const base = yScale(log ? yScale.domain()[0] : Math.max(yScale.domain()[0], Math.min(0, yScale.domain()[1])))
  if (bars) {
    marks
      .append('rect')
      .attr('class', 'ig-bar-mark')
      .attr('x', (g) => xScale(g.group))
      .attr('width', xScale.bandwidth())
      .attr('y', (g) => Math.min(base, ys(g.mean)))
      .attr('height', (g) => Math.abs(base - ys(g.mean)))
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
      .attr('r', pointsColored ? 3.5 : 2.5)
      .attr('cx', (d) => xScale(d.group) + xScale.bandwidth() / 2 + (random() - 0.5) * spread)
      .attr('cy', (d) => ys(d.value))
      .attr('fill', bars && !pointsColored ? '#333333' : (d) => colorScale(d.color))
      .attr('fill-opacity', pointsColored ? 0.9 : 0.6)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', pointsColored ? 1 : 0.5)
  }

  // error bars: a vertical line with a cap at each end
  const errorColor = (g) => (bars ? '#1b1f27' : colorScale(g.color))
  const withErr = marks.filter(hasErr).append('g').attr('class', 'ig-error')
  const top = (g) => ys(g.mean + g.err)
  const bottom = (g) => (errorDirection === 'up' ? ys(g.mean) : ys(g.mean - g.err))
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
      .attr('cy', (g) => ys(g.mean))
      .attr('r', dotsDiameter / 2)
      .attr('fill', (g) => colorScale(g.color))
      .attr('stroke', background)
  }

  drawBrackets(svg, brackets, { sigLabel, styles })
  if (refShow) {
    drawRefLine(svg, { scale: yScale, value: refValue, label: refLabel, length: chartWidth, styles })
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
      .attr('data-test', sig.test)
      .attr('data-stars', sigLabel === 'p' ? '0' : '1')
      .styles(styles.labelSecondary)
      .attr('x', 0)
      .attr('y', chartHeight + margin.bottom + extraBottom - 8)
      .text(
        (kind ? `Mean ± ${kind} (n = ${n})` : `Mean (n = ${n})`) +
          (sig.test !== 'none' ? ` · ${TEST_NAMES[sig.test]}` : '') +
          (sig.test !== 'none' && sigLabel !== 'p' ? ': * p < 0.05, ** p < 0.01, *** p < 0.001' : '')
      )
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
