import * as d3 from 'd3'
import { frame, axes, colorLegend, sized } from '../statchart'
import { parseHour } from '../circular'
import { activityDensity, bandwidth, circleGrid, overlap } from './stats'

// BioChartist: daily activity patterns and their overlap

const TAU = 2 * Math.PI
const STEPS = 192
const MAX_PAIRS = 6

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { showNight, sunrise, sunset, smoothing, fillOpacity, showOverlap, showRug, xTitle, yTitle, colorScale } =
    visualOptions
  const records = data.map((d) => ({ ...d, hour: parseHour(d.time) })).filter((d) => Number.isFinite(d.hour))
  // the top margin grows with the lines of text above the plot
  const kinds = new Set(records.map((d) => d.group)).size
  const pairLines = showOverlap ? Math.min(MAX_PAIRS, (kinds * (kinds - 1)) / 2) : 0
  const marginTop = Math.max(visualOptions.marginTop, Math.min(visualOptions.height * 0.4, 42 + 13 * pairLines))
  const { svg, chartWidth, chartHeight } = frame(svgNode, { ...visualOptions, marginTop })

  if (!records.length) {
    svg
      .append('text')
      .attr('class', 'ig-activity-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('No time of day found: use values such as 21:35')
    return
  }

  const grid = circleGrid(STEPS)
  const factor = sized(smoothing, 1) > 0 ? sized(smoothing, 1) : 1
  const groups = d3.groups(records, (d) => d.group).map(([group, rows]) => {
    const angles = rows.map((d) => (d.hour * TAU) / 24)
    // more smoothing means a wider kernel, so a lower concentration
    const nu = angles.length > 1 ? bandwidth(angles) / factor : 1
    // densities per hour: the area under a curve over the 24 hours is 1
    const density = activityDensity(angles, grid, nu).map((v) => (v * TAU) / 24)
    density.push(density[0])
    return { group, rows, angles, color: colorScale(rows[0].color), curve: density.map((y, i) => ({ x: (24 * i) / STEPS, y })) }
  })

  const top = d3.max(groups, (g) => d3.max(g.curve, (p) => p.y)) || 1
  const xScale = d3.scaleLinear().domain([0, 24]).range([0, chartWidth])
  const yScale = d3.scaleLinear().domain([0, top * 1.08]).range([chartHeight, 0])

  if (showNight) {
    const rise = Math.max(0, Math.min(24, sized(sunrise, 6)))
    const set = Math.max(0, Math.min(24, sized(sunset, 18)))
    const nights = rise <= set ? [[0, rise], [set, 24]] : [[set, rise]]
    nights.forEach(([from, to]) => {
      svg
        .append('rect')
        .attr('class', 'ig-activity-night ig-fixed-color')
        .attr('x', xScale(from))
        .attr('width', Math.max(0, xScale(to) - xScale(from)))
        .attr('y', 0)
        .attr('height', chartHeight)
        .attr('fill', '#8a94a6')
        .attr('fill-opacity', 0.14)
    })
  }

  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || 'Time of day',
    yTitle: yTitle || 'Density of activity',
  })
  if (!xTitle) titles.x.attr('class', 'ig-activity-xlabel')
  if (!yTitle) titles.y.attr('class', 'ig-activity-ylabel')
  svg
    .select('[id="x axis"]')
    .call(
      d3
        .axisBottom(xScale)
        .tickValues(d3.range(0, 25, chartWidth < 360 ? 6 : 3))
        .tickFormat((h) => `${String(h).padStart(2, '0')}:00`)
    )
  // the rug sits between the axis labels and the title
  if (showRug) titles.x.attr('y', 34 + groups.length * 6)

  const area = d3
    .area()
    .x((p) => xScale(p.x))
    .y0(chartHeight)
    .y1((p) => yScale(p.y))
  const line = d3
    .line()
    .x((p) => xScale(p.x))
    .y((p) => yScale(p.y))
  if (groups.length === 2) {
    const shared = groups[0].curve.map((p, i) => ({ x: p.x, y: Math.min(p.y, groups[1].curve[i].y) }))
    svg
      .append('path')
      .attr('class', 'ig-activity-shared ig-fixed-color')
      .attr('d', area(shared))
      .attr('fill', '#3d4650')
      .attr('fill-opacity', 0.22)
  }
  const layer = svg.append('g').attr('id', 'activity')
  groups.forEach((g, i) => {
    const one = layer.append('g').attr('class', 'ig-activity-group')
    one.append('path').attr('class', 'ig-activity-area').attr('d', area(g.curve)).attr('fill', g.color).attr('fill-opacity', fillOpacity)
    one
      .append('path')
      .attr('class', 'ig-activity-curve')
      .attr('d', line(g.curve))
      .attr('fill', 'none')
      .attr('stroke', g.color)
      .attr('stroke-width', 2)
    if (showRug) {
      one
        .selectAll('line')
        .data(Array.from(new Set(g.rows.map((d) => Math.round(d.hour * 12) / 12))))
        .join('line')
        .attr('class', 'ig-activity-rug')
        .attr('x1', (h) => xScale(h))
        .attr('x2', (h) => xScale(h))
        .attr('y1', chartHeight + 21 + i * 6)
        .attr('y2', chartHeight + 25 + i * 6)
        .attr('stroke', g.color)
    }
  })

  // above the plot: the samples, then the overlaps
  const top1 = -marginTop + 14
  const names = svg.append('g').attr('class', 'ig-activity-names')
  let x = 0
  let y = top1
  groups.forEach((g) => {
    const text = `${g.group === undefined ? '' : `${g.group} `}(n = ${g.rows.length})`
    const width = text.length * 6.4 + 16
    if (x && x + width > chartWidth) {
      x = 0
      y += 14
    }
    names
      .append('text')
      .attr('class', 'ig-activity-name ig-colored')
      .styles(styles.labelPrimary)
      .style('fill', g.color)
      .attr('x', x)
      .attr('y', y)
      .text(text)
    x += width
  })

  if (showOverlap && groups.length > 1) {
    const pairs = []
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) pairs.push([groups[i], groups[j]])
    }
    pairs.slice(0, MAX_PAIRS).forEach(([a, b], i) => {
      const o = overlap(a.angles, b.angles, pairs.length > 3 ? 100 : 200)
      if (!o) return
      const interval = ` (95% CI ${o.lower.toFixed(2)}–${o.upper.toFixed(2)})`
      svg
        .append('text')
        .attr('class', 'ig-activity-overlap')
        .attr('data-a', a.group)
        .attr('data-b', b.group)
        .attr('data-estimator', o.estimator)
        .attr('data-value', o.value)
        .attr('data-lower', o.lower)
        .attr('data-upper', o.upper)
        .styles(styles.labelSecondary)
        .attr('x', 0)
        .attr('y', y + 16 + i * 13)
        .text(`Overlap ${a.group} – ${b.group}: Δ${o.estimator} = ${o.value.toFixed(2)}${interval}`)
    })
  }

  colorLegend(svgNode, { ...visualOptions, marginTop }, mapping.color.value || mapping.group.value, colorScale)
}
