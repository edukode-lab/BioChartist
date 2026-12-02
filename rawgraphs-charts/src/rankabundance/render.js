import * as d3 from 'd3'
import { geometryId } from '../charts-utils'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

// BioChartist: rank-abundance (Whittaker) curves, one per group

/**
 * The species of each group from the most to the least abundant.
 * Without an abundance column every record is one individual.
 * @param data rows {species, group, count, color}
 * @returns {{group, color, total, species: {name, abundance, rank}[]}[]}
 */
export function rankAbundance(data, hasCount) {
  const valid = data.filter((d) => d.species !== null && d.species !== undefined && d.species !== '')
  return d3
    .groups(valid, (d) => d.group)
    .map(([group, rows]) => {
      const byName = new Map()
      rows.forEach((d) => {
        const add = hasCount ? Number(d.count) : 1
        if (!(add > 0)) return
        byName.set(String(d.species), (byName.get(String(d.species)) || 0) + add)
      })
      const species = Array.from(byName, ([name, abundance]) => ({ name, abundance }))
        .sort((a, b) => b.abundance - a.abundance || (a.name < b.name ? -1 : 1))
        .map((s, i) => ({ ...s, rank: i + 1 }))
      return { group, color: rows[0].color, total: d3.sum(species, (s) => s.abundance), species }
    })
    .filter((c) => c.species.length > 0)
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    relative,
    yLog,
    strokeWidth,
    showLine,
    dotsDiameter,
    labelTop,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  const curves = rankAbundance(data, !!mapping.count.value)
  const valueOf = (c, s) => (relative ? (100 * s.abundance) / c.total : s.abundance)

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

  const maxRank = d3.max(curves, (c) => c.species.length) || 1
  const xScale = d3
    .scaleLinear()
    .domain([0.5, maxRank + 0.5])
    .range([0, chartWidth])

  const all = curves.flatMap((c) => c.species.map((s) => valueOf(c, s)))
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax
  const log = !!yLog && all.length > 0 && d3.min(all) > 0
  const lo = d3.min(all) || 1
  const hi = d3.max(all) || 1
  let domain
  if (manual) {
    domain = [Math.min(yMin, yMax), Math.max(yMin, yMax)]
    if (log && domain[0] <= 0) domain[0] = lo
  } else if (log) {
    domain = [lo / 1.5, hi * 1.5]
  } else {
    domain = [0, hi]
  }
  const yScale = (log ? d3.scaleLog() : d3.scaleLinear()).domain(domain).range([chartHeight, 0])
  if (!manual && !log) yScale.nice()
  if (manual) yScale.clamp(true)

  const yAxis = d3.axisLeft(yScale)
  if (log) yAxis.ticks(6, '~g')
  svg
    .append('g')
    .attr('id', 'y axis')
    .call(yAxis)
    .append('text')
    .attr('class', 'ig-rank-ylabel')
    .attr('data-measure', relative ? 'relative' : 'count')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -6)
    .attr('text-anchor', 'start')
    .text(relative ? 'Relative abundance (%)' : 'Abundance')

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${chartHeight})`)
    .call(
      d3
        .axisBottom(xScale)
        .ticks(Math.min(12, maxRank))
        .tickFormat(d3.format('d'))
    )
    .append('text')
    .attr('class', 'ig-rank-xlabel')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 32)
    .attr('text-anchor', 'middle')
    .text('Species rank (most abundant first)')

  const clipId = geometryId('ig-rank-clip', -4, -4, chartWidth + 8, chartHeight + 8)
  svg
    .append('clipPath')
    .attr('id', clipId)
    .append('rect')
    .attr('x', -4)
    .attr('y', -4)
    .attr('width', chartWidth + 8)
    .attr('height', chartHeight + 8)

  const layer = svg.append('g').attr('id', 'curves').attr('clip-path', manual ? `url(#${clipId})` : null)
  const line = d3
    .line()
    .x((p) => xScale(p.rank))
    .y((p) => yScale(p.value))

  curves.forEach((c) => {
    const g = layer.append('g').attr('class', 'ig-rank-curve')
    const color = colorScale(c.color)
    const points = c.species.map((s) => ({ ...s, value: valueOf(c, s) }))
    if (showLine) {
      g.append('path')
        .attr('class', 'ig-rank-line')
        .attr('d', line(points))
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
    }
    g.selectAll('circle')
      .data(points)
      .join('circle')
      .attr('class', 'ig-rank-dot')
      .attr('cx', (p) => xScale(p.rank))
      .attr('cy', (p) => yScale(p.value))
      .attr('r', Math.max(1, dotsDiameter / 2))
      .attr('fill', color)
      .attr('stroke', background)
      .attr('stroke-width', 0.75)
    // the most abundant species are named beside their point
    points
      .slice(0, Math.max(0, Math.floor(Number(labelTop) || 0)))
      .forEach((p) => {
        g.append('text')
          .attr('class', 'ig-rank-name')
          .styles(styles.labelSecondary)
          .attr('x', xScale(p.rank) + dotsDiameter / 2 + 3)
          .attr('y', yScale(p.value) - 3)
          .text(p.name)
      })
  })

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
