import * as d3 from 'd3'
import { geometryId } from '../charts-utils'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { rarefaction } from './stats'

// BioChartist: species accumulation curves; solid = rarefaction, dashed = extrapolation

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
    extrapolateTo,
    showBand,
    bandOpacity,
    bootstrapReps,
    strokeWidth,
    dotsDiameter,
    differentMarkers,
    showCoverage,
    showNote,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  // the method note sits under the x axis title; the plot gives it room when the margin has none
  const extraBottom = Math.max(0, (showNote ? 48 : 30) - margin.bottom)
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom - extraBottom

  // incidence per sampling unit, one curve per group
  const curves = d3
    .groups(
      data.filter((d) => d.species !== null && d.species !== undefined && d.species !== ''),
      (d) => d.group
    )
    .map(([group, rows]) => {
      const ids = new Map()
      const bySample = new Map()
      rows.forEach((d) => {
        const key = String(d.sample)
        // units with no species still count as units
        if (!bySample.has(key)) bySample.set(key, new Set())
        if (mapping.count.value && !(Number(d.count) > 0)) return
        const s = String(d.species)
        if (!ids.has(s)) ids.set(s, ids.size)
        bySample.get(key).add(ids.get(s))
      })
      const units = Array.from(bySample.values(), (s) => Array.from(s))
      const T = units.length
      const result = rarefaction(
        units,
        ids.size,
        T * Math.max(1, extrapolateTo),
        showBand ? bootstrapReps : 0
      )
      return { group, color: rows[0].color, ...result }
    })
    .filter((c) => c.T > 0)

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

  const shapeSize = Math.max(2, dotsDiameter) * 0.6
  const maxM = d3.max(curves, (c) => c.curve[c.curve.length - 1].m) || 1
  const xScale = d3.scaleLinear().domain([0, maxM]).range([0, chartWidth]).nice()
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax
  const top = d3.max(curves, (c) => d3.max(c.curve, (p) => (showBand ? p.hi : p.y))) || 1
  const yScale = d3
    .scaleLinear()
    .domain(manual ? [Math.min(yMin, yMax), Math.max(yMin, yMax)] : [0, top])
    .range([chartHeight, 0])
  if (!manual) yScale.nice()

  svg
    .append('g')
    .attr('id', 'y axis')
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -6)
    .attr('text-anchor', 'start')
    .text(`${mapping.species.value} richness`)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${chartHeight})`)
    .call(
      d3
        .axisBottom(xScale)
        .ticks(Math.min(10, Math.ceil(xScale.domain()[1])))
        .tickFormat(d3.format('d'))
    )
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 32)
    .attr('text-anchor', 'middle')
    .text(mapping.sample.value)

  const clipId = geometryId('ig-rare-clip', -4, -4, chartWidth + 8, chartHeight + 8)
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
    .attr('id', 'curves')
    .attr('clip-path', `url(#${clipId})`)
  // the curves are computed on a fine grid; a monotone spline keeps them smooth without overshoot
  const line = d3
    .line()
    .curve(d3.curveMonotoneX)
    .x((p) => xScale(p.m))
    .y((p) => yScale(p.y))
  const area = d3
    .area()
    .curve(d3.curveMonotoneX)
    .x((p) => xScale(p.m))
    .y0((p) => yScale(p.lo))
    .y1((p) => yScale(p.hi))
  // The marker sits on the curve where the solid line turns dashed, turned along the curve.
  // Where a shape has vertices they face the curve (the line enters and leaves through
  // them); the square would then be the same figure as the rhombus, so it faces with its sides.
  const polygon = (n, r, start) =>
    d3.range(n).map((i) => {
      const a = start + (2 * Math.PI * i) / n
      return [r * Math.cos(a), r * Math.sin(a)]
    })
  const star = (r) =>
    d3.range(10).map((i) => {
      const a = Math.PI + (Math.PI * i) / 5
      const k = i % 2 ? 0.45 * r : r
      return [k * Math.cos(a), k * Math.sin(a)]
    })
  const SHAPES = [
    (r) => polygon(24, r * 0.9, 0), // circle
    (r) => polygon(3, r * 1.1, Math.PI), // triangle, apex toward the solid line
    (r) => polygon(4, r * 1.1, Math.PI / 4), // square, sides toward the curve
    (r) => [[-r * 1.5, 0], [0, -r * 0.9], [r * 1.5, 0], [0, r * 0.9]], // rhombus
    (r) => polygon(5, r, Math.PI), // pentagon, apex toward the solid line
    (r) => polygon(6, r, 0), // hexagon, vertices on the curve
    star,
  ]
  const outline = (points) => 'M' + points.map((p) => p.join(',')).join('L') + 'Z'
  const markers = svg.append('g').attr('id', 'markers')

  curves.forEach((c, index) => {
    const g = layer.append('g').attr('class', 'ig-curve')
    const color = colorScale(c.color)
    if (showBand) {
      g.append('path')
        .attr('class', 'ig-band')
        .attr('d', area(c.curve))
        .attr('fill', color)
        .attr('fill-opacity', bandOpacity)
    }
    const interp = c.curve.filter((p) => p.m <= c.T)
    const extra = c.curve.filter((p) => p.m >= c.T)
    g.append('path')
      .attr('class', 'ig-rarefaction')
      .attr('d', line(interp))
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
    if (extra.length > 1) {
      g.append('path')
        .attr('class', 'ig-extrapolation')
        .attr('d', line(extra))
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
        .attr('stroke-dasharray', '5,4')
    }
    const at = c.curve.findIndex((p) => p.m === c.T)
    const ref = c.curve[at]
    const near = (k) => c.curve[Math.max(0, Math.min(c.curve.length - 1, at + k))]
    const a = near(-4)
    const b = near(4)
    const angle = Math.atan2(yScale(b.y) - yScale(a.y), xScale(b.m) - xScale(a.m))
    const build = differentMarkers ? SHAPES[index % SHAPES.length] : SHAPES[0]
    markers
      .append('path')
      .attr('class', 'ig-reference')
      .attr('transform', `translate(${xScale(ref.m)},${yScale(ref.y)}) rotate(${(angle * 180) / Math.PI})`)
      .attr('d', outline(build(shapeSize)))
      .attr('fill', index >= SHAPES.length ? background : color)
      .attr('stroke', index >= SHAPES.length ? color : background)
      .attr('stroke-width', index >= SHAPES.length ? 1.5 : 1)
      .attr('stroke-linejoin', 'miter')
    if (showCoverage && Number.isFinite(c.coverage)) {
      const end = c.curve[c.curve.length - 1]
      g.append('text')
        .attr('class', 'ig-coverage')
        .styles(styles.labelSecondary)
        .attr('x', xScale(end.m) - 2)
        .attr('y', yScale(showBand ? end.hi : end.y) - 5)
        .attr('text-anchor', 'end')
        .text(`SC=${Math.round(c.coverage * 100)}%`)
    }
  })

  if (showNote && curves.length) {
    const T = curves.map((c) => c.T)
    const n = d3.min(T) === d3.max(T) ? `${T[0]}` : `${d3.min(T)}–${d3.max(T)}`
    svg
      .append('text')
      .attr('class', 'ig-rare-note')
      .attr('data-units', n)
      .attr('data-reps', showBand ? bootstrapReps : 0)
      .styles(styles.labelSecondary)
      .attr('x', 0)
      .attr('y', chartHeight + margin.bottom + extraBottom - 8)
      .text(
        `Sample-based rarefaction (solid) and Chao2 extrapolation (dashed), n = ${n} sampling units.` +
          (showBand ? ` 95% CI from ${bootstrapReps} bootstrap resamples.` : '') +
          ' SC = sample coverage.'
      )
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
