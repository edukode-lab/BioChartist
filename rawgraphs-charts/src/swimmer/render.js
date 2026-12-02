import * as d3 from 'd3'
import { frame, colorLegend, sized } from '../statchart'
import { swimmers } from './stats'

// BioChartist: swimmer plot, one bar per subject with the marks of its events

const SHAPES = [d3.symbolCircle, d3.symbolTriangle, d3.symbolSquare, d3.symbolDiamond, d3.symbolStar, d3.symbolCross, d3.symbolWye]
const FILLS = ['#ffffff', '#222222', '#ffd23f', '#ffffff', '#222222', '#7b3294', '#ffffff']
const num = (v) => String(+Number(v).toPrecision(4))

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { xTitle, order, padding, markerSize, showOngoing, showNames, showNote, colorScale } = visualOptions
  const bars = swimmers(data, order)
  const kinds = [...new Set(bars.flatMap((s) => s.events.map((e) => e.kind)))]
  const keyW = kinds.length ? Math.min(180, 40 + d3.max(kinds, (k) => k.length) * 6.4) : 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginRight: visualOptions.marginRight + keyW,
    marginBottom: visualOptions.marginBottom + (showNote ? 18 : 0),
  })

  if (!bars.length) {
    svg
      .append('text')
      .attr('class', 'ig-sw-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the subject and the end of its bar')
    return
  }

  const lo = Math.min(0, d3.min(bars, (s) => s.start))
  const hi = d3.max(bars, (s) => Math.max(s.end, ...s.events.map((e) => e.time)))
  const x = d3.scaleLinear().domain([lo, hi || 1]).nice().range([0, chartWidth])
  const y = d3
    .scaleBand()
    .domain(bars.map((s) => s.subject))
    .range([0, chartHeight])
    .padding(Math.min(0.9, Math.max(0, sized(padding, 0.3))))
  const band = y.bandwidth()

  svg.append('g').attr('class', 'ig-sw-xaxis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(x).ticks(Math.max(2, Math.round(chartWidth / 80))))
  svg
    .append('text')
    .attr('class', 'ig-sw-xtitle')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', chartHeight + 36)
    .attr('text-anchor', 'middle')
    .text(xTitle || String(mapping.end.value))

  const size = Math.max(3, sized(markerSize, 9))
  const symbol = (kind) => d3.symbol().type(SHAPES[kinds.indexOf(kind) % SHAPES.length]).size(size * size * 0.8)()
  const rows = svg.append('g').attr('class', 'ig-sw-bars')
  bars.forEach((s) => {
    const top = y(s.subject)
    const g = rows.append('g').attr('class', 'ig-sw-bar').attr('data-subject', s.subject)
    g.append('rect')
      .attr('x', x(s.start))
      .attr('y', top)
      .attr('width', Math.max(0.5, x(s.end) - x(s.start)))
      .attr('height', band)
      .attr('fill', colorScale(s.color))
      .append('title')
      .text(`${s.subject}: ${num(s.start)} – ${num(s.end)}${s.ongoing ? ' (ongoing)' : ''}`)
    if (showOngoing && s.ongoing) {
      const x1 = x(s.end) + 3
      const cy = top + band / 2
      const a = Math.max(4, Math.min(8, band * 0.6))
      g.append('path')
        .attr('class', 'ig-sw-ongoing')
        .attr('d', `M${x1},${cy}H${x1 + a * 1.8}M${x1 + a},${cy - a / 1.6}L${x1 + a * 1.8},${cy}L${x1 + a},${cy + a / 1.6}`)
        .attr('stroke', '#333333')
        .attr('stroke-width', 1.5)
        .attr('fill', 'none')
    }
    s.events.forEach((e) => {
      const k = kinds.indexOf(e.kind)
      g.append('path')
        .attr('class', 'ig-sw-event')
        .attr('data-kind', e.kind)
        .attr('d', symbol(e.kind))
        .attr('transform', `translate(${x(e.time)},${top + band / 2})`)
        .attr('fill', FILLS[k % FILLS.length])
        .attr('stroke', '#222222')
        .attr('stroke-width', 1.2)
        .append('title')
        .text(`${s.subject}: ${e.kind} at ${num(e.time)}`)
    })
  })

  if (showNames) {
    svg
      .append('g')
      .attr('class', 'ig-sw-names')
      .selectAll('text')
      .data(bars)
      .join('text')
      .styles(styles.labelSecondary)
      .attr('x', -6)
      .attr('y', (s) => y(s.subject) + band / 2)
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'central')
      .text((s) => s.subject)
  }

  if (kinds.length) {
    const key = svg.append('g').attr('class', 'ig-sw-key').attr('transform', `translate(${chartWidth + 30},4)`)
    kinds.forEach((kind, i) => {
      key
        .append('path')
        .attr('d', symbol(kind))
        .attr('transform', `translate(6,${i * 18 + 6})`)
        .attr('fill', FILLS[i % FILLS.length])
        .attr('stroke', '#222222')
        .attr('stroke-width', 1.2)
      key
        .append('text')
        .attr('class', 'ig-sw-key-item')
        .styles(styles.labelSecondary)
        .attr('x', 18)
        .attr('y', i * 18 + 6)
        .attr('dominant-baseline', 'central')
        .text(kind)
    })
    if (showOngoing && bars.some((s) => s.ongoing)) {
      const yk = kinds.length * 18 + 6
      key.append('path').attr('d', `M0,${yk}H12M7,${yk - 4}L12,${yk}L7,${yk + 4}`).attr('stroke', '#333333').attr('stroke-width', 1.5).attr('fill', 'none')
      key.append('text').attr('class', 'ig-sw-key-ongoing').styles(styles.labelSecondary).attr('x', 18).attr('y', yk).attr('dominant-baseline', 'central').text('Ongoing')
    }
  }

  if (showNote) {
    const lengths = bars.map((s) => s.end - s.start).sort((a, b) => a - b)
    const ongoing = bars.filter((s) => s.ongoing).length
    svg
      .append('text')
      .attr('class', 'ig-sw-note')
      .attr('data-n', bars.length)
      .attr('data-median', num(d3.median(lengths)))
      .attr('data-ongoing', mapping.ongoing.value ? ongoing : null)
      .attr('data-min', num(lengths[0]))
      .attr('data-max', num(lengths[lengths.length - 1]))
      .styles(styles.labelSecondary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight + 54)
      .attr('text-anchor', 'middle')
      .text(`${bars.length} subjects · median time ${num(d3.median(lengths))} · range ${num(lengths[0])} – ${num(lengths[lengths.length - 1])}${mapping.ongoing.value ? ` · ${ongoing} ongoing` : ''}`)
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
