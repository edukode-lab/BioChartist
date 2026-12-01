import * as d3 from 'd3'
import { frame, sized } from '../statchart'
import { groupParts } from './stats'

// BioChartist: a main pie and, under it, one pie with the parts of each of its groups

const percentText = (value, total) => {
  const p = (100 * value) / total
  return `${p < 10 && p % 1 ? p.toFixed(1) : Math.round(p)} %`
}
const valueText = (v) => String(+Number(v).toPrecision(6))
const clip = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text)

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { sortGroups, sizeByTotal, donut, maxParts, showValues, showTotal, colorScale } = visualOptions
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)
  const { groups, total } = groupParts(data, { sort: sortGroups, maxParts: Math.round(sized(maxParts, 8)) })

  if (!groups.length) {
    svg
      .append('text')
      .attr('class', 'ig-subpies-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the groups and the subgroups')
    return
  }

  const show = (value, of) => (showValues === 'value' ? valueText(value) : percentText(value, of))
  const n = groups.length
  const columns = n <= 6 ? n : Math.ceil(n / 2)
  const rows = Math.ceil(n / columns)
  const cellW = chartWidth / columns
  const lines = d3.max(groups, (g) => g.parts.length)
  const legendH = lines * 15
  // radii that fill the height: the main pie is 1.6 times the largest sub-pie
  const fit = (chartHeight - 80 - rows * (64 + legendH)) / (3.2 + 2 * rows)
  const rMax = Math.max(14, Math.min(62, fit, cellW / 2 - 18))
  const R = rMax * 1.6
  const cx = chartWidth / 2
  const cy = 24 + R
  const rowH = 22 + 12 + 2 * rMax + 10 + legendH + 16
  const chip0 = cy + R + 26 + 14
  const ink = '#9aa5b1'
  const holes = (r) => (donut ? r * 0.52 : 0)

  const mainArc = d3.arc().innerRadius(holes(R)).outerRadius(R)
  const slices = d3.pie().sort(null).value((g) => g.total)(groups)

  // the tree under the pie: a trunk, a bus per row and a drop to each group
  const tree = svg.append('g').attr('class', 'ig-subpies-tree')
  const buses = d3.range(rows).map((k) => chip0 + k * (rowH + 14) - 14)
  const spine = rows > 1 ? 6 : null
  const xs = (i) => ((i % columns) + 0.5) * cellW
  const line = (d) => tree.append('path').attr('d', d).attr('fill', 'none').attr('stroke', ink).attr('stroke-width', 1.5)
  line(`M${cx},${cy + R}V${buses[0]}`)
  buses.forEach((y, k) => {
    const members = groups.map((_, i) => i).filter((i) => Math.floor(i / columns) === k)
    const from = spine !== null ? spine : Math.min(...members.map(xs))
    line(`M${from},${y}H${Math.max(...members.map(xs))}`)
  })
  if (spine !== null) line(`M${spine},${buses[0]}V${buses[rows - 1]}`)

  const main = svg.append('g').attr('class', 'ig-subpies-main').attr('transform', `translate(${cx},${cy})`)
  slices.forEach((s) => {
    const g = s.data
    main
      .append('path')
      .attr('class', 'ig-subpies-slice')
      .attr('d', mainArc(s))
      .attr('fill', colorScale(g.color))
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 1.5)
      .append('title')
      .text(`${g.group}: ${valueText(g.total)} (${percentText(g.total, total)})`)
    // the share sits outside the pie, in the text color, so it is read on any palette
    const angle = (s.startAngle + s.endAngle) / 2
    const right = Math.sin(angle) >= -0.05
    main
      .append('text')
      .attr('class', 'ig-subpies-share')
      .styles(styles.labelSecondary)
      .attr('x', (R + 8) * Math.sin(angle))
      .attr('y', -(R + 8) * Math.cos(angle) + 4)
      .attr('text-anchor', Math.abs(Math.sin(angle)) < 0.2 ? 'middle' : right ? 'start' : 'end')
      .text(show(g.total, total))
  })
  if (showTotal) {
    svg
      .append('text')
      .attr('class', 'ig-subpies-total')
      .styles(styles.labelSecondary)
      .attr('x', cx)
      .attr('y', 11)
      .attr('text-anchor', 'middle')
      .text(`n = ${valueText(total)}`)
  }

  const biggest = d3.max(groups, (g) => g.total)
  groups.forEach((g, i) => {
    const color = colorScale(g.color)
    const x = xs(i)
    const row = Math.floor(i / columns)
    const top = chip0 + row * (rowH + 14)
    const r = sizeByTotal ? Math.max(12, rMax * Math.sqrt(g.total / biggest)) : rMax
    const cyy = top + 22 + 12 + rMax
    const cell = svg.append('g').attr('class', 'ig-subpies-group')

    tree.append('line').attr('x1', x).attr('x2', x).attr('y1', buses[row]).attr('y2', top).attr('stroke', color).attr('stroke-width', 2.5)

    const label = `${clip(String(g.group), Math.floor((cellW - 20) / 7) - 6)} · ${show(g.total, total)}`
    const width = Math.min(cellW - 8, Math.max(64, label.length * 6.8 + 22))
    cell
      .append('rect')
      .attr('class', 'ig-subpies-chip')
      .attr('x', x - width / 2)
      .attr('y', top)
      .attr('width', width)
      .attr('height', 22)
      .attr('rx', 11)
      .attr('fill', color)
      .attr('fill-opacity', 0.18)
      .attr('stroke', color)
      .attr('stroke-width', 1.5)
    cell
      .append('text')
      .attr('class', 'ig-subpies-name')
      .styles(styles.labelPrimary)
      .attr('x', x)
      .attr('y', top + 11)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .text(label)

    // the parts of the group are tints of its color, so the palette changes them together
    const tint = (k) => (g.parts.length < 2 ? 1 : 1 - (0.68 * k) / (g.parts.length - 1))
    const sub = cell.append('g').attr('transform', `translate(${x},${cyy})`)
    const arc = d3.arc().innerRadius(holes(r)).outerRadius(r)
    d3.pie()
      .sort(null)
      .value((p) => p.value)(g.parts)
      .forEach((s, k) => {
        sub
          .append('path')
          .attr('class', 'ig-subpies-part')
          .attr('d', arc(s))
          .attr('fill', color)
          .attr('fill-opacity', tint(k))
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5)
          .append('title')
          .text(`${s.data.name}: ${valueText(s.data.value)} (${percentText(s.data.value, g.total)})`)
      })

    const room = Math.floor((cellW - 34) / 6.3)
    g.parts.forEach((p, k) => {
      const y = cyy + rMax + 18 + k * 15
      cell
        .append('rect')
        .attr('x', x - cellW / 2 + 10)
        .attr('y', y - 5)
        .attr('width', 10)
        .attr('height', 10)
        .attr('rx', 2)
        .attr('fill', color)
        .attr('fill-opacity', tint(k))
      const name = p.other ? `Others (${p.other})` : String(p.name)
      cell
        .append('text')
        .attr('class', `ig-subpies-legend${p.other ? ' ig-subpies-other' : ''}`)
        .attr('data-others', p.other || null)
        .attr('data-share', show(p.value, g.total))
        .attr('data-name', name)
        .styles(styles.labelSecondary)
        .attr('x', x - cellW / 2 + 25)
        .attr('y', y)
        .attr('dominant-baseline', 'central')
        .text(`${clip(name, Math.max(6, room - 6))} ${show(p.value, g.total)}`)
    })
  })
}
