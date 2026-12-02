import * as d3 from 'd3'
import { frame, colorLegend, sized } from '../statchart'
import { closeRows, centre } from './stats'

// BioChartist: ternary diagram. The first part grows towards the top corner, the second towards
// the bottom left one and the third towards the bottom right one.

const SQRT3_2 = Math.sqrt(3) / 2

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { units, gridStep, showGrid, dotsDiameter, pointsOpacity, showPointLabels, showNote, colorScale } = visualOptions
  const centreKind = visualOptions.centre || 'none'
  const { kept, dropped } = closeRows(data)
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginBottom: visualOptions.marginBottom + (showNote ? 18 : 0),
  })

  if (!kept.length) {
    svg
      .append('text')
      .attr('class', 'ig-tern-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose three parts with numbers of zero or more')
    return
  }

  // the triangle, with room for the tick labels at the sides
  const side = Math.max(60, Math.min(chartWidth - 60, (chartHeight - 10) / SQRT3_2))
  const h = side * SQRT3_2
  const top = [chartWidth / 2, (chartHeight - h) / 2]
  const left = [chartWidth / 2 - side / 2, top[1] + h]
  const right = [chartWidth / 2 + side / 2, top[1] + h]
  const at = (a, b, c) => [a * top[0] + b * left[0] + c * right[0], a * top[1] + b * left[1] + c * right[1]]
  const line = (p, q) => `M${p[0]},${p[1]}L${q[0]},${q[1]}`

  const step = Math.min(0.5, Math.max(0.01, sized(gridStep, 10) / 100))
  const ticks = d3.range(step, 1 - step / 2, step).map((v) => +v.toFixed(6))
  const tickText = (v) => (units === 'fraction' ? String(+v.toFixed(2)) : String(Math.round(v * 100)))

  const axes = svg.append('g').attr('class', 'ig-tern-axes')
  if (showGrid) {
    const grid = axes.append('g').attr('class', 'ig-tern-grid')
    ticks.forEach((v) => {
      ;[
        line(at(v, 1 - v, 0), at(v, 0, 1 - v)),
        line(at(1 - v, v, 0), at(0, v, 1 - v)),
        line(at(1 - v, 0, v), at(0, 1 - v, v)),
      ].forEach((d) => grid.append('path').attr('d', d).attr('stroke', '#d9d9d9').attr('stroke-width', 0.8).attr('fill', 'none'))
    })
  }
  axes
    .append('path')
    .attr('class', 'ig-tern-frame')
    .attr('d', `${line(top, left)}L${right[0]},${right[1]}Z`)
    .attr('stroke', '#555555')
    .attr('stroke-width', 1.2)
    .attr('fill', 'none')

  // each part is read on one side: the first on the left one, the second at the bottom, the third on the right
  const tick = (cls, p, dx, dy, anchor) =>
    axes
      .append('text')
      .attr('class', `ig-tern-tick ${cls}`)
      .styles(styles.axisLabel)
      .style('font-weight', 'normal')
      .attr('x', p[0] + dx)
      .attr('y', p[1] + dy)
      .attr('text-anchor', anchor)
      .attr('dominant-baseline', 'central')
  ticks.forEach((v) => {
    tick('ig-tern-tick-a', at(v, 1 - v, 0), -6, 0, 'end').text(tickText(v))
    tick('ig-tern-tick-b', at(0, v, 1 - v), 0, 12, 'middle').text(tickText(v))
    tick('ig-tern-tick-c', at(1 - v, 0, v), 6, 0, 'start').text(tickText(v))
  })
  const suffix = units === 'fraction' ? '' : ' (%)'
  const title = (cls, p, dy, anchor, name) =>
    axes
      .append('text')
      .attr('class', `ig-tern-title ${cls}`)
      .attr('data-name', String(name))
      .styles(styles.axisLabel)
      .attr('x', p[0])
      .attr('y', p[1] + dy)
      .attr('text-anchor', anchor)
      .text(`${name}${suffix}`)
  title('ig-tern-title-a', top, -12, 'middle', mapping.partA.value)
  title('ig-tern-title-b', left, 32, 'start', mapping.partB.value)
  title('ig-tern-title-c', right, 32, 'end', mapping.partC.value)

  const pct = (v) => `${(v * 100).toFixed(1)} %`
  const r = Math.max(1, sized(dotsDiameter, 7) / 2)
  const points = svg.append('g').attr('class', 'ig-tern-points')
  kept.forEach((p) => {
    const [x, y] = at(p.a, p.b, p.c)
    points
      .append('circle')
      .attr('class', 'ig-tern-point')
      .attr('cx', x)
      .attr('cy', y)
      .attr('r', r)
      .attr('fill', colorScale(p.color))
      .attr('fill-opacity', Math.min(1, Math.max(0, sized(pointsOpacity, 0.8))))
      .append('title')
      .text(`${p.label !== undefined ? `${p.label}: ` : ''}${mapping.partA.value} ${pct(p.a)}, ${mapping.partB.value} ${pct(p.b)}, ${mapping.partC.value} ${pct(p.c)}`)
    if (showPointLabels && p.label !== undefined && p.label !== '') {
      points
        .append('text')
        .attr('class', 'ig-tern-label')
        .styles(styles.labelSecondary)
        .attr('x', x + r + 3)
        .attr('y', y + 3)
        .text(p.label)
    }
  })

  if (centreKind !== 'none') {
    const layer = svg.append('g').attr('class', 'ig-tern-centres')
    d3.groups(kept, (p) => (p.group === undefined ? '' : String(p.group))).forEach(([group, rows]) => {
      const m = centre(rows, centreKind)
      if (!m) return
      const [x, y] = at(m.a, m.b, m.c)
      const s = Math.max(5, r * 1.4)
      const one = layer.append('g').attr('class', 'ig-tern-centre').attr('data-group', group)
      one
        .append('path')
        .attr('d', `M${x - s},${y}H${x + s}M${x},${y - s}V${y + s}`)
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 5)
      one
        .append('path')
        .attr('d', `M${x - s},${y}H${x + s}M${x},${y - s}V${y + s}`)
        .attr('stroke', colorScale(rows[0].color))
        .attr('stroke-width', 2.4)
      one.append('title').text(`${group ? `${group}: ` : ''}${pct(m.a)} · ${pct(m.b)} · ${pct(m.c)} (n = ${m.n})`)
    })
  }

  if (showNote) {
    svg
      .append('text')
      .attr('class', 'ig-tern-note')
      .attr('data-n', kept.length)
      .attr('data-dropped', dropped)
      .attr('data-centre', centreKind)
      .styles(styles.labelSecondary)
      .attr('x', chartWidth / 2)
      .attr('y', left[1] + 52)
      .attr('text-anchor', 'middle')
      .text(
        [
          `${kept.length} compositions, each closed to 100 %`,
          ...(dropped ? [`${dropped} rows left out (a part missing or negative)`] : []),
          ...(centreKind === 'geometric' ? ['centres: closed geometric mean'] : centreKind === 'mean' ? ['centres: arithmetic mean'] : []),
        ].join(' · ')
      )
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
