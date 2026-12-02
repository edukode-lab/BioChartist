import * as d3 from 'd3'
import { frame, colorLegend, toNumber } from '../statchart'
import { densityCurve, quantileSorted, silvermanBandwidth } from '../ridgeline/density'
import { seeded } from '../ordination/community'

// BioChartist: raincloud plot, the density of each group (the cloud), its box and every observation (the rain)

const clip = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text)

/** Quartiles and whiskers (the most distant value within 1.5 IQR) of a list of numbers. */
export function boxStats(values) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (!v.length) return null
  const q1 = quantileSorted(v, 0.25)
  const median = quantileSorted(v, 0.5)
  const q3 = quantileSorted(v, 0.75)
  const reach = 1.5 * (q3 - q1)
  return {
    n: v.length,
    min: v[0],
    max: v[v.length - 1],
    q1,
    median,
    q3,
    lower: v.find((x) => x >= q1 - reach),
    upper: [...v].reverse().find((x) => x <= q3 + reach),
  }
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { smoothing, scale, order, showBox, showRain, dotsDiameter, pointsOpacity, cloudOpacity, showN, xTitle, colorScale } = visualOptions
  const clean = data.map((d) => ({ ...d, value: toNumber(d.value) })).filter((d) => Number.isFinite(d.value))
  const groups = d3
    .groups(clean, (d) => (d.group === undefined || d.group === null || d.group === '' ? '' : d.group))
    .map(([name, rows]) => ({ name: String(name), color: rows[0].color, values: rows.map((d) => d.value), stats: boxStats(rows.map((d) => d.value)) }))
  if (order === 'median') groups.sort((a, b) => b.stats.median - a.stats.median)
  else if (order === 'name') groups.sort((a, b) => a.name.localeCompare(b.name))

  const grouped = !!(mapping.group && mapping.group.value)
  const longest = grouped ? d3.max(groups, (g) => g.name.length + (showN ? 8 : 0)) * 6.6 || 0 : 0
  const left = grouped ? Math.max(visualOptions.marginLeft, Math.min(visualOptions.width * 0.3, longest + 18)) : visualOptions.marginLeft
  const { svg, chartWidth, chartHeight } = frame(svgNode, { ...visualOptions, marginLeft: left })

  if (!groups.length) {
    svg
      .append('text')
      .attr('class', 'ig-rain-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose a variable with numbers')
    return
  }

  const [lo, hi] = d3.extent(clean, (d) => d.value)
  const pad = (hi - lo || 1) * 0.04
  const xScale = d3.scaleLinear().domain([lo - pad, hi + pad]).nice().range([0, chartWidth])
  const band = chartHeight / groups.length
  const cloudH = band * 0.46
  const boxH = Math.max(6, Math.min(16, band * 0.14))
  const rainH = band * 0.26
  const top = band * 0.12

  // one curve per group; the scale makes every peak the same height, or every area the same
  const curves = groups.map((g) => {
    const h = silvermanBandwidth(g.values, smoothing)
    const a = Number.isFinite(h) && g.stats.min !== g.stats.max
    return a ? densityCurve(g.values, h, g.stats.min, g.stats.max, 100) : null
  })
  const peak = scale === 'area' ? d3.max(curves, (c) => (c ? d3.max(c, (p) => p.d) : 0)) || 1 : null
  const rand = seeded(7)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${chartHeight})`)
    .call(d3.axisBottom(xScale).ticks(8))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 36)
    .attr('text-anchor', 'middle')
    .text(xTitle || String(mapping.value.value))

  const layer = svg.append('g').attr('id', 'groups')
  groups.forEach((g, i) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-rain-group')
    const base = i * band + top + cloudH
    const curve = curves[i]
    if (curve) {
      const height = d3.scaleLinear().domain([0, peak || d3.max(curve, (p) => p.d)]).range([0, cloudH])
      const area = d3
        .area()
        .x((p) => xScale(p.x))
        .y0(base)
        .y1((p) => base - height(p.d))
        .curve(d3.curveBasis)
      one
        .append('path')
        .attr('class', 'ig-rain-cloud')
        .attr('d', area(curve))
        .attr('fill', color)
        .attr('fill-opacity', cloudOpacity)
        .attr('stroke', color)
        .attr('stroke-width', 1.5)
    }
    const s = g.stats
    if (showBox) {
      const y = base + 7
      const box = one.append('g').attr('class', 'ig-rain-box')
      box.append('line').attr('x1', xScale(s.lower)).attr('x2', xScale(s.upper)).attr('y1', y + boxH / 2).attr('y2', y + boxH / 2).attr('stroke', '#1b1f27').attr('stroke-width', 1.2)
      box
        .append('rect')
        .attr('x', xScale(s.q1))
        .attr('y', y)
        .attr('width', Math.max(1, xScale(s.q3) - xScale(s.q1)))
        .attr('height', boxH)
        .attr('fill', '#ffffff')
        .attr('fill-opacity', 0.9)
        .attr('stroke', '#1b1f27')
        .attr('stroke-width', 1.2)
      box.append('line').attr('x1', xScale(s.median)).attr('x2', xScale(s.median)).attr('y1', y).attr('y2', y + boxH).attr('stroke', '#1b1f27').attr('stroke-width', 2.2)
    }
    if (showRain) {
      const y0 = base + 7 + (showBox ? boxH : 0) + 8
      const r = Math.max(1, dotsDiameter / 2)
      one
        .append('g')
        .attr('class', 'ig-rain-points')
        .selectAll('circle')
        .data(g.values)
        .join('circle')
        .attr('class', 'ig-rain-point')
        .attr('cx', (v) => xScale(v))
        .attr('cy', () => y0 + r + rand() * Math.max(0, rainH - 2 * r))
        .attr('r', r)
        .attr('fill', color)
        .attr('fill-opacity', pointsOpacity)
    }
    if (grouped) {
      svg
        .append('text')
        .attr('class', 'ig-rain-name')
        .styles(styles.labelSecondary)
        .attr('x', -8)
        .attr('y', base - cloudH * 0.2)
        .attr('text-anchor', 'end')
        .text(clip(g.name, Math.max(6, Math.floor((left - 14) / 6.6) - (showN ? 7 : 0))) + (showN ? ` (n = ${s.n})` : ''))
    }
  })

  colorLegend(svgNode, visualOptions, mapping.color.value || (mapping.group && mapping.group.value), colorScale)
}
