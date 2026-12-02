import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { manualRange, geometryId } from '../charts-utils'
import { drawRefLine } from '../refline'
import { densityCurve, quantileSorted, silvermanBandwidth } from './density'

// BioChartist: ridgeline plot, one density curve per group stacked in rows

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    sortBy,
    overlap,
    smoothing,
    sameScale,
    trimToData,
    fillOpacity,
    strokeWidth,
    showMedian,
    showRug,
    refShow,
    refValue,
    refLabel,
    xManual,
    xMin,
    xMax,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  const valid = data.filter((d) => Number.isFinite(d.value))
  let groups = d3
    .groups(valid, (d) => d.group)
    .map(([group, rows]) => {
      const values = rows.map((d) => d.value).sort((a, b) => a - b)
      const h = values.length > 1 ? silvermanBandwidth(values, smoothing) : NaN
      return { group, color: rows[0].color, values, h, median: quantileSorted(values, 0.5) }
    })
  if (sortBy === 'name') groups.sort((a, b) => d3.ascending(String(a.group), String(b.group)))
  if (sortBy === 'median') groups.sort((a, b) => a.median - b.median)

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

  // the curves reach two bandwidths beyond their data (or stop at it)
  const reach = (g) => (trimToData || !Number.isFinite(g.h) ? 0 : 2 * g.h)
  const lo = d3.min(groups, (g) => g.values[0] - reach(g))
  const hi = d3.max(groups, (g) => g.values[g.values.length - 1] + reach(g))
  const range = manualRange(xManual, xMin, xMax)
  const xScale = d3
    .scaleLinear()
    .domain(range || [lo, hi])
    .range([0, chartWidth])
  if (!range) xScale.nice()

  const curves = groups.map((g) => {
    if (g.values.length < 2 || !Number.isFinite(g.h)) return []
    const a = g.values[0] - reach(g)
    const b = g.values[g.values.length - 1] + reach(g)
    return densityCurve(g.values, g.h, a, b)
  })
  const peak = (c) => d3.max(c, (p) => p.d) || 1
  const globalPeak = d3.max(curves, peak) || 1

  // rows are one step apart; a curve rises `overlap` steps above its baseline at its highest
  const n = Math.max(1, groups.length)
  const top = Math.max(0.2, Number(overlap) || 0)
  const step = chartHeight / (n - 1 + top)
  const baseline = (i) => top * step + i * step
  const heightOf = (i, d) => (d / (sameScale ? globalPeak : peak(curves[i]))) * top * step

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
    .text(mapping.value.value)

  const clipId = geometryId('ig-ridge-clip', 0, -margin.top, chartWidth, chartHeight + margin.top)
  svg
    .append('clipPath')
    .attr('id', clipId)
    .append('rect')
    .attr('x', 0)
    .attr('y', -margin.top)
    .attr('width', chartWidth)
    .attr('height', chartHeight + margin.top)
  const layer = svg
    .append('g')
    .attr('id', 'ridges')
    .attr('clip-path', range ? `url(#${clipId})` : null)

  // the lowest group is drawn last, so it lies over the one above it
  groups.forEach((g, i) => {
    const color = colorScale(g.color)
    const y0 = baseline(i)
    const one = layer.append('g').attr('class', 'ig-ridge')
    const curve = curves[i]
    if (curve.length) {
      const area = d3
        .area()
        .x((p) => xScale(p.x))
        .y0(y0)
        .y1((p) => y0 - heightOf(i, p.d))
      one
        .append('path')
        .attr('class', 'ig-ridge-area')
        .attr('d', area(curve))
        .attr('fill', color)
        .attr('fill-opacity', fillOpacity)
      one
        .append('path')
        .attr('class', 'ig-ridge-line')
        .attr(
          'd',
          d3
            .line()
            .x((p) => xScale(p.x))
            .y((p) => y0 - heightOf(i, p.d))(curve)
        )
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
        .attr('stroke-opacity', 1)
    }
    one
      .append('line')
      .attr('class', 'ig-ridge-base')
      .attr('x1', 0)
      .attr('x2', chartWidth)
      .attr('y1', y0)
      .attr('y2', y0)
      .attr('stroke', color)
      .attr('stroke-width', 0.75)
      .attr('stroke-opacity', 0.6)
    if (showRug) {
      one
        .selectAll('line.ig-ridge-tick')
        .data(g.values)
        .join('line')
        .attr('class', 'ig-ridge-tick')
        .attr('x1', (v) => xScale(v))
        .attr('x2', (v) => xScale(v))
        .attr('y1', y0)
        .attr('y2', y0 + 5)
        .attr('stroke', color)
        .attr('stroke-opacity', 0.7)
    }
    if (showMedian) {
      const near = curve.length ? d3.least(curve, (p) => Math.abs(p.x - g.median)) : null
      one
        .append('line')
        .attr('class', 'ig-ridge-median')
        .attr('x1', xScale(g.median))
        .attr('x2', xScale(g.median))
        .attr('y1', y0)
        .attr('y2', near ? y0 - heightOf(i, near.d) : y0 - 8)
        .attr('stroke', '#1b1f27')
        .attr('stroke-width', 1.5)
    }
  })

  // the names of the groups, at the foot of their ridge
  const names = svg.append('g').attr('class', 'ig-ridge-names')
  groups.forEach((g, i) => {
    names
      .append('text')
      .attr('class', 'ig-ridge-name')
      .styles(styles.labelPrimary)
      .attr('x', -8)
      .attr('y', baseline(i))
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'alphabetic')
      .text(String(g.group))
  })

  if (refShow) {
    drawRefLine(svg, {
      scale: xScale,
      value: refValue,
      label: refLabel,
      length: chartHeight,
      styles,
      horizontal: true,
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
