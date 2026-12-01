import * as d3 from 'd3'
import { frame, axes, colorLegend, toNumber } from '../statchart'
import { pText } from '../significance/marks'
import { qqPoints, referenceLine, bandHalfWidth, shapiroWilk } from './stats'

// BioChartist: normal quantile-quantile plot

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { lineKind, showBand, showTest, dotsDiameter, pointsOpacity, bandOpacity, strokeWidth, xTitle, yTitle, colorScale } =
    visualOptions
  const groups = d3
    .groups(data, (d) => d.group)
    .map(([group, rows]) => {
      const values = rows.map((d) => toNumber(d.value)).filter(Number.isFinite)
      const points = qqPoints(values)
      const line = lineKind === 'none' ? null : referenceLine(values, lineKind)
      return { group, color: rows[0].color, values, points, line, test: shapiroWilk(values) }
    })
    .filter((g) => g.points.length)
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const reach = (d3.max(groups, (g) => d3.max(g.points, (p) => Math.abs(p.z))) || 2) * 1.08
  // the line and its band over the range of the group's own quantiles
  groups.forEach((g) => {
    if (!g.line) return
    const [a, b] = d3.extent(g.points, (p) => p.z)
    g.curve = d3.range(61).map((i) => {
      const z = a + ((b - a) * i) / 60
      const y = g.line.intercept + g.line.slope * z
      const half = showBand ? bandHalfWidth(z, g.points.length, g.line.slope) : 0
      return { z, y, lo: y - half, hi: y + half }
    })
  })
  const ys = groups.flatMap((g) => [...g.values, ...(g.curve ? g.curve.flatMap((c) => [c.lo, c.hi]) : [])])
  const [lo = 0, hi = 1] = d3.extent(ys)
  const room = (hi - lo || 1) * 0.05
  const xScale = d3.scaleLinear().domain([-reach, reach]).range([0, chartWidth])
  const yScale = d3.scaleLinear().domain([lo - room, hi + room]).range([chartHeight, 0])

  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || 'Theoretical quantiles (normal)',
    yTitle: yTitle || String(mapping.value.value),
  })
  if (!xTitle) titles.x.attr('class', 'ig-qq-xlabel')

  const area = d3
    .area()
    .x((c) => xScale(c.z))
    .y0((c) => yScale(c.lo))
    .y1((c) => yScale(c.hi))
  const path = d3
    .line()
    .x((c) => xScale(c.z))
    .y((c) => yScale(c.y))
  const layer = svg.append('g').attr('id', 'groups')
  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-qq-group')
    if (g.curve) {
      if (showBand) {
        one.append('path').attr('class', 'ig-qq-band').attr('d', area(g.curve)).attr('fill', color).attr('fill-opacity', bandOpacity)
      }
      one
        .append('path')
        .attr('class', 'ig-qq-line')
        .attr('d', path(g.curve))
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
    }
    one
      .selectAll('circle')
      .data(g.points)
      .join('circle')
      .attr('class', 'ig-qq-point')
      .attr('cx', (p) => xScale(p.z))
      .attr('cy', (p) => yScale(p.y))
      .attr('r', Math.max(1, dotsDiameter / 2))
      .attr('fill', color)
      .attr('fill-opacity', pointsOpacity)
  })

  if (showTest) {
    groups
      .filter((g) => g.test)
      .forEach((g, i) => {
        const name = g.group === undefined || g.group === null ? '' : String(g.group)
        svg
          .append('text')
          .attr('class', 'ig-qq-test ig-colored')
          .attr('data-group', name)
          .attr('data-w', g.test.w)
          .attr('data-p', g.test.p)
          .attr('data-n', g.test.n)
          .styles(styles.labelSecondary)
          .style('fill', colorScale(g.color))
          .attr('x', 8)
          .attr('y', 10 + i * 13)
          .text(`${name ? `${name}: ` : ''}Shapiro–Wilk W = ${g.test.w.toFixed(3)}, ${pText(g.test.p)}, n = ${g.test.n}`)
      })
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
