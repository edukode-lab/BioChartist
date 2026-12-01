import * as d3 from 'd3'
import { frame, axes, colorLegend, sized } from '../statchart'
import { profiles } from './stats'

// BioChartist: diversity profile (Hill numbers along the order q)

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { qMax, logScale, showMarks, lineWidth, dotsDiameter, showNames, xTitle, yTitle, colorScale } = visualOptions
  const top = sized(qMax, 3) > 0 ? sized(qMax, 3) : 3
  const sites = profiles(data, { qMax: top })
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const named = showNames && mapping.group && mapping.group.value
  const nameRoom = named ? Math.min(chartWidth * 0.3, d3.max(sites, (s) => String(s.group).length * 6.5) + 8 || 0) : 0
  const plotWidth = Math.max(60, chartWidth - nameRoom)
  const values = sites.flatMap((s) => s.points.map((p) => p.d))
  const high = d3.max(values) || 1
  const xScale = d3.scaleLinear().domain([0, top]).range([0, plotWidth])
  const yScale = logScale
    ? d3
        .scaleLog()
        .domain([Math.max(1, (d3.min(values) || 1) * 0.9), high * 1.1])
        .range([chartHeight, 0])
        .nice()
    : d3.scaleLinear().domain([0, high * 1.05]).range([chartHeight, 0]).nice()

  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || 'Order q',
    yTitle: yTitle || 'Effective number of species (qD)',
  })
  if (!xTitle) titles.x.attr('class', 'ig-diversity-xlabel')
  if (!yTitle) titles.y.attr('class', 'ig-diversity-ylabel')

  const line = d3
    .line()
    .x((p) => xScale(p.q))
    .y((p) => yScale(p.d))
  const layer = svg.append('g').attr('id', 'profiles')
  const names = []
  sites.forEach((site) => {
    const color = colorScale(site.color)
    const one = layer.append('g').attr('class', 'ig-diversity-site')
    one
      .append('path')
      .attr('class', 'ig-diversity-curve')
      .attr('d', line(site.points))
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', Math.max(0.5, sized(lineWidth, 2)))
    if (showMarks) {
      one
        .selectAll('circle')
        .data(site.points.filter((p) => p.q === 0 || p.q === 1 || p.q === 2))
        .join('circle')
        .attr('class', 'ig-diversity-point')
        .attr('cx', (p) => xScale(p.q))
        .attr('cy', (p) => yScale(p.d))
        .attr('r', Math.max(1, dotsDiameter / 2))
        .attr('fill', color)
        .append('title')
        .text((p) => `${site.group ?? ''} q = ${p.q}: ${p.d.toFixed(2)}`)
    }
    if (named) {
      const last = site.points[site.points.length - 1]
      names.push({ text: String(site.group), color, y: yScale(last.d) })
    }
  })

  // names at the end of the curves, pushed apart so they stay readable
  names.sort((a, b) => a.y - b.y)
  names.forEach((n, i) => {
    if (i && n.y - names[i - 1].y < 12) n.y = names[i - 1].y + 12
  })
  svg
    .append('g')
    .attr('class', 'ig-diversity-names')
    .selectAll('text')
    .data(names)
    .join('text')
    .attr('class', 'ig-diversity-name ig-colored')
    .styles(styles.labelSecondary)
    .style('fill', (n) => n.color)
    .attr('x', plotWidth + 6)
    .attr('y', (n) => n.y + 4)
    .text((n) => n.text)

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
