import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { errorOf, summarize } from './stats'
import { significance, stars } from './significance'

// BioChartist: the mean of each group with its error bar, as bars or points

const ERROR_NAMES = { sd: 'SD', se: 'SE', ci95: '95% CI' }
const TEST_NAMES = { welch: 'Welch t test', tukey: 'ANOVA + Tukey', dunnett: 'ANOVA + Dunnett' }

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

  // significance: brackets stacked above the groups, with room made at the top
  const sig =
    sigTest === 'auto' || sigTest === 'control'
      ? significance(
          groups.map((g) => ({ name: g.group, values: g.rows.map((d) => d.value) })),
          sigTest
        )
      : { test: 'none', pairs: [] }
  const shown = sig.pairs.filter((p) => Number.isFinite(p.p) && (sigShowNs || p.p < 0.05))
  const topOf = (g) =>
    Math.max(
      g.mean,
      hasErr(g) ? g.mean + g.err : g.mean,
      ...(showPoints ? g.rows.map((d) => d.value).filter(Number.isFinite) : [])
    )
  const layoutBrackets = () => {
    const placed = []
    shown
      .slice()
      .sort((p, q) => Math.abs(p.b - p.a) - Math.abs(q.b - q.a) || p.a - q.a)
      .forEach((p) => {
        const lo = Math.min(p.a, p.b)
        const hi = Math.max(p.a, p.b)
        const x1 = center(groups[lo])
        const x2 = center(groups[hi])
        let y = d3.min(groups.slice(lo, hi + 1), (g) => yScale(topOf(g))) - 10
        placed.forEach((o) => {
          if (o.x1 <= x2 + 2 && o.x2 >= x1 - 2) y = Math.min(y, o.y - 18)
        })
        placed.push({ ...p, x1, x2, y })
      })
    return placed
  }
  let brackets = layoutBrackets()
  for (let i = 0; i < 3 && brackets.length; i++) {
    const needed = -(d3.min(brackets, (b) => b.y) - 16)
    if (needed <= 0) break
    yScale.range([chartHeight, yScale.range()[1] + needed])
    brackets = layoutBrackets()
  }

  svg
    .append('g')
    .attr('id', 'y axis')
    .call(d3.axisLeft(yScale))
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
      .attr('class', 'ig-bar-mark')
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
      .attr('r', pointsColored ? 3.5 : 2.5)
      .attr('cx', (d) => xScale(d.group) + xScale.bandwidth() / 2 + (random() - 0.5) * spread)
      .attr('cy', (d) => yScale(d.value))
      .attr('fill', bars && !pointsColored ? '#333333' : (d) => colorScale(d.color))
      .attr('fill-opacity', pointsColored ? 0.9 : 0.6)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', pointsColored ? 1 : 0.5)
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

  const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)
  const sigLayer = svg.append('g').attr('class', 'ig-significance')
  brackets.forEach((b) => {
    const g = sigLayer.append('g').attr('class', 'ig-bracket')
    g.append('path')
      .attr('d', `M${b.x1},${b.y + 6}V${b.y}H${b.x2}V${b.y + 6}`)
      .attr('fill', 'none')
      .attr('stroke', '#1b1f27')
      .attr('stroke-width', 1)
    const mark = sigLabel === 'p' ? pText(b.p) : stars(b.p)
    g.append('text')
      .styles(styles.labelSecondary)
      .attr('x', (b.x1 + b.x2) / 2)
      .attr('y', b.y - 3)
      .attr('text-anchor', 'middle')
      .style('font-size', sigLabel === 'p' || mark === 'ns' ? '10px' : '16px')
      .text(mark)
  })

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
