import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { ellipsePath, layoutFor, regionAnchors } from './layouts'

// BioChartist: Venn diagram of 2 to 4 sets, with the number of elements in each region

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
    showCounts,
    valueFormat,
    hideZeros,
    labelSize,
    showSetNames,
    showSetTotals,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const chartWidth = width - marginLeft - marginRight
  const chartHeight = height - marginTop - marginBottom

  // which sets each element belongs to
  const sets = d3
    .groups(data, (d) => d.set)
    .map(([name, rows]) => ({ name, color: rows[0].color }))
  const members = new Map()
  data.forEach((d) => {
    if (d.element === null || d.element === undefined || d.element === '') return
    const index = sets.findIndex((s) => s.name === d.set)
    members.set(d.element, (members.get(d.element) || 0) | (1 << index))
  })

  const shapes = layoutFor(sets.length)
  if (!shapes) {
    d3.select(svgNode)
      .append('text')
      .attr('class', 'ig-venn-message')
      .attr('data-found', sets.length)
      .styles(styles.labelSecondary)
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text(`A Venn diagram needs 2 to 4 sets (found ${sets.length}).`)
    return
  }

  // elements per region and per set
  const counts = new Map()
  members.forEach((mask) => counts.set(mask, (counts.get(mask) || 0) + 1))
  const total = members.size
  const setTotals = sets.map((_, i) => d3.sum(Array.from(counts), ([m, n]) => (m & (1 << i) ? n : 0)))

  // the drawing keeps its proportions, leaving room around it for the set names
  const names = showSetNames ? 1 : 0
  const extent = Math.min(chartWidth, chartHeight) / 2 - names * 16
  const scale = Math.max(20, extent)
  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('id', 'viz')
    .attr('transform', `translate(${marginLeft + chartWidth / 2},${marginTop + chartHeight / 2})`)

  // drawn in pixels, not in a scaled group: the Shapes outline and the Colors opacity of the
  // panel are set on these paths and must mean pixels and percent
  const shapesLayer = svg.append('g').attr('class', 'ig-venn-shapes')
  shapes.forEach((e, i) => {
    shapesLayer
      .append('path')
      .attr('class', 'ig-venn-set')
      .attr('d', ellipsePath({ ...e, cx: e.cx * scale, cy: e.cy * scale, a: e.a * scale, b: e.b * scale }))
      .attr('fill', colorScale(sets[i].color))
  })

  // the text is drawn in pixels over the scaled shapes
  const overlay = d3
    .select(svgNode)
    .append('g')
    .attr('id', 'labels')
    .attr('transform', `translate(${marginLeft + chartWidth / 2},${marginTop + chartHeight / 2})`)

  const pct = (n) => `${((100 * n) / (total || 1)).toFixed(total && n / total < 0.1 ? 1 : 0)}%`
  if (showCounts) {
    const anchors = regionAnchors(shapes)
    anchors.forEach((a, mask) => {
      const n = counts.get(mask) || 0
      if (hideZeros && n === 0) return
      const text = valueFormat === 'percent' ? pct(n) : valueFormat === 'both' ? `${n}` : `${n}`
      const g = overlay
        .append('g')
        .attr('class', 'ig-venn-count')
        .attr('data-mask', mask)
        .attr('transform', `translate(${a.x * scale},${a.y * scale})`)
      g.append('text')
        .styles(styles.labelPrimary)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', valueFormat === 'both' ? 'auto' : 'middle')
        .attr('y', valueFormat === 'both' ? -1 : 0)
        .style('font-size', `${labelSize}px`)
        .text(text)
      if (valueFormat === 'both') {
        g.append('text')
          .styles(styles.labelSecondary)
          .attr('text-anchor', 'middle')
          .attr('y', labelSize * 0.95)
          .style('font-size', `${Math.max(8, labelSize * 0.75)}px`)
          .text(pct(n))
      }
    })
  }

  if (showSetNames) {
    shapes.forEach((e, i) => {
      // the point of the outline farthest from the center, and the name just beyond it
      let far = null
      for (let k = 0; k < 360; k++) {
        const t = (k * Math.PI) / 180
        const u = e.a * Math.cos(t)
        const v = e.b * Math.sin(t)
        const x = e.cx + u * Math.cos(e.rot) - v * Math.sin(e.rot)
        const y = e.cy + u * Math.sin(e.rot) + v * Math.cos(e.rot)
        const dist = Math.hypot(x, y)
        if (!far || dist > far.dist) far = { x, y, dist }
      }
      const dx = far.x / (far.dist || 1)
      const dy = far.y / (far.dist || 1)
      const px = far.x * scale + dx * 10
      const py = far.y * scale + dy * 10
      const anchor = Math.abs(dx) < 0.35 ? 'middle' : dx > 0 ? 'start' : 'end'
      const label = overlay
        .append('text')
        .attr('class', 'ig-venn-name')
        .styles(styles.labelPrimary)
        .attr('x', px)
        .attr('y', py + (dy > 0.35 ? 10 : dy < -0.35 ? -2 : 4))
        .attr('text-anchor', anchor)
        .style('font-weight', 'bold')
        .text(String(sets[i].name))
      if (showSetTotals) {
        label
          .append('tspan')
          .style('font-weight', 'normal')
          .text(` (${setTotals[i]})`)
      }
    })
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    const name = mapping.color.value || mapping.set.value
    if (name) chartLegend.addColor(name, colorScale)
    legendLayer.call(chartLegend)
  }
}
