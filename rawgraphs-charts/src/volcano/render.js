import * as d3 from 'd3'
import { frame, axes, sized } from '../statchart'
import { volcanoPoints, topPoints } from './stats'

// BioChartist: volcano plot

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    effectThreshold,
    pThreshold,
    pIsLogged,
    showThresholds,
    showCounts,
    labelTop,
    dotsDiameter,
    pointsOpacity,
    upColor,
    downColor,
    otherColor,
    xTitle,
    yTitle,
  } = visualOptions
  const size = Math.abs(sized(effectThreshold, 1))
  const alpha = pThreshold > 0 && pThreshold <= 1 ? pThreshold : 0.05
  const points = volcanoPoints(data, { effectThreshold: size, pThreshold: alpha, logged: pIsLogged })
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  // symmetric around zero, so increases and decreases compare at a glance
  const reach = Math.max(d3.max(points, (d) => Math.abs(d.effect)) || 1, size) * 1.08
  const cut = -Math.log10(alpha)
  const xScale = d3.scaleLinear().domain([-reach, reach]).range([0, chartWidth])
  const yScale = d3
    .scaleLinear()
    .domain([0, Math.max(d3.max(points, (d) => d.y) || 1, cut) * 1.08])
    .range([chartHeight, 0])
  const pName = String(mapping.pvalue.value)
  axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || String(mapping.effect.value),
    yTitle: yTitle || (pIsLogged ? pName : `−log10(${pName})`),
  })

  if (showThresholds) {
    const lines = svg.append('g').attr('class', 'ig-volcano-thresholds').attr('stroke', '#777').attr('stroke-dasharray', '4 3')
    lines.append('line').attr('x1', 0).attr('x2', chartWidth).attr('y1', yScale(cut)).attr('y2', yScale(cut))
    ;(size > 0 ? [-size, size] : [0]).forEach((v) =>
      lines.append('line').attr('x1', xScale(v)).attr('x2', xScale(v)).attr('y1', 0).attr('y2', chartHeight)
    )
  }

  const colors = { up: upColor, down: downColor, ns: otherColor }
  // the significant points go over the rest; their colors are chosen here, not by the palette
  const layer = svg.append('g').attr('class', 'ig-volcano-points ig-fixed-color')
  ;['ns', 'down', 'up'].forEach((kind) => {
    layer
      .append('g')
      .selectAll('circle')
      .data(points.filter((d) => d.kind === kind))
      .join('circle')
      .attr('class', `ig-volcano-point ig-volcano-${kind}`)
      .attr('cx', (d) => xScale(d.effect))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', Math.max(1, dotsDiameter / 2))
      .attr('fill', colors[kind])
      .attr('fill-opacity', pointsOpacity)
  })

  const count = (kind) => points.filter((d) => d.kind === kind).length
  if (showCounts) {
    ;[
      ['down', '↓', 4, 'start', downColor],
      ['up', '↑', chartWidth - 2, 'end', upColor],
    ].forEach(([kind, arrow, x, anchor, color]) => {
      svg
        .append('text')
        .attr('class', `ig-volcano-count ig-volcano-count-${kind}`)
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .style('fill', color)
        .attr('x', x)
        .attr('y', 12)
        .attr('text-anchor', anchor)
        .text(`${arrow} ${count(kind)}`)
    })
  }

  if (mapping.label.value) {
    // boxes already taken: the two counters and each name written so far
    const placed = showCounts
      ? [
          { x0: 0, y0: 0, w: 44 },
          { x0: chartWidth - 44, y0: 0, w: 44 },
        ]
      : []
    const names = svg.append('g').attr('class', 'ig-volcano-labels')
    topPoints(points, labelTop).forEach((d) => {
      const text = String(d.label)
      const w = text.length * 6.2
      const x = xScale(d.effect)
      const y = yScale(d.y)
      const off = dotsDiameter / 2 + 3
      // beside the point, away from the center first; then higher or lower; skipped if all collide
      const out = d.effect >= 0 ? 1 : -1
      const spot = [
        [out, 3],
        [-out, 3],
        [out, -8],
        [out, 14],
        [-out, -8],
        [-out, 14],
      ]
        .map(([side, dy]) => ({ side, x0: side > 0 ? x + off : x - off - w, y0: y + dy - 9 }))
        .find(
          (b) =>
            b.x0 >= 0 &&
            b.x0 + w <= chartWidth &&
            placed.every((p) => b.x0 > p.x0 + p.w || b.x0 + w < p.x0 || b.y0 > p.y0 + 11 || b.y0 + 11 < p.y0)
        )
      if (!spot) return
      placed.push({ x0: spot.x0, y0: spot.y0, w })
      names
        .append('text')
        .attr('class', 'ig-volcano-label')
        .styles(styles.labelSecondary)
        .attr('x', spot.side > 0 ? x + off : x - off)
        .attr('y', spot.y0 + 9)
        .attr('text-anchor', spot.side > 0 ? 'start' : 'end')
        .text(text)
    })
  }
}
