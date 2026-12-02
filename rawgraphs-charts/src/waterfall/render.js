import * as d3 from 'd3'
import { frame, colorLegend, sized } from '../statchart'
import { perSubject, category, CATEGORY_COLORS, CATEGORY_NAMES } from './stats'

// BioChartist: waterfall plot, one bar per subject from its baseline

const signed = (v) => `${v > 0 ? '+' : ''}${+v.toFixed(1)} %`
const share = (k, n) => `${Math.round((100 * k) / n)} %`

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { yTitle, reduce, order, upper, lower, showThresholds, recist, padding, showNames, showNote, colorScale } = visualOptions
  const subjects = perSubject(data, reduce)
  const up = sized(upper, 20)
  const down = sized(lower, -30)
  const longest = showNames ? Math.min(120, (d3.max(subjects, (s) => s.subject.length) || 0) * 6.2) : 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginBottom: visualOptions.marginBottom + longest + (showNote ? 18 : 0),
  })

  if (!subjects.length) {
    svg
      .append('text')
      .attr('class', 'ig-wf-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the subject and its change from baseline')
    return
  }

  subjects.forEach((s) => (s.category = category(s.value, up, down)))
  subjects.sort((a, b) => (order === 'ascending' ? a.value - b.value : b.value - a.value))
  const byCategory = !mapping.color.value && recist !== false

  const lo = Math.min(0, d3.min(subjects, (s) => s.value), showThresholds ? down : 0)
  const hi = Math.max(0, d3.max(subjects, (s) => s.value), showThresholds ? up : 0)
  const y = d3.scaleLinear().domain([lo, hi]).nice().range([chartHeight, 0])
  const x = d3
    .scaleBand()
    .domain(subjects.map((s) => s.subject))
    .range([0, chartWidth])
    .padding(Math.min(0.9, Math.max(0, sized(padding, 0.15))))

  svg.append('g').attr('class', 'ig-wf-yaxis').call(d3.axisLeft(y).ticks(8).tickFormat((v) => `${v}`))
  svg
    .append('text')
    .attr('class', 'ig-wf-ytitle')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -12)
    .text(yTitle || `${mapping.change.value} (%)`)

  const bars = svg.append('g').attr('class', 'ig-wf-bars')
  subjects.forEach((s) => {
    const top = y(Math.max(0, s.value))
    const g = bars.append('g').attr('class', 'ig-wf-bar').attr('data-category', s.category)
    g.append('rect')
      .attr('x', x(s.subject))
      .attr('y', top)
      .attr('width', x.bandwidth())
      .attr('height', Math.max(0.5, Math.abs(y(s.value) - y(0))))
      .attr('fill', byCategory ? CATEGORY_COLORS[s.category] : colorScale(s.color))
    g.append('title').text(`${s.subject}: ${signed(s.value)} (${CATEGORY_NAMES[s.category]})${s.rows > 1 ? ` · ${s.rows} rows` : ''}`)
  })
  svg
    .append('path')
    .attr('class', 'ig-wf-zero')
    .attr('d', `M0,${y(0)}H${chartWidth}`)
    .attr('stroke', '#333333')
    .attr('stroke-width', 1)

  if (showThresholds) {
    ;[up, down].forEach((v) => {
      svg
        .append('path')
        .attr('class', 'ig-wf-threshold')
        .attr('d', `M0,${y(v)}H${chartWidth}`)
        .attr('stroke', '#555555')
        .attr('stroke-dasharray', '5 4')
        .attr('stroke-width', 1)
      svg
        .append('text')
        .attr('class', 'ig-wf-threshold-label')
        .styles(styles.labelSecondary)
        .attr('x', chartWidth + 4)
        .attr('y', y(v))
        .attr('dominant-baseline', 'central')
        .text(signed(v))
    })
  }

  if (showNames) {
    svg
      .append('g')
      .attr('class', 'ig-wf-names')
      .selectAll('text')
      .data(subjects)
      .join('text')
      .styles(styles.labelSecondary)
      .attr('transform', (s) => `translate(${x(s.subject) + x.bandwidth() / 2},${chartHeight + 8}) rotate(-90)`)
      .attr('text-anchor', 'end')
      .attr('dominant-baseline', 'central')
      .text((s) => s.subject)
  }

  if (byCategory) {
    const present = ['PD', 'SD', 'PR', 'CR'].filter((c) => subjects.some((s) => s.category === c))
    const key = svg.append('g').attr('class', 'ig-wf-key').attr('transform', `translate(${chartWidth - 150},${order === 'ascending' ? chartHeight - present.length * 16 - 20 : 6})`)
    present.forEach((c, i) => {
      key.append('rect').attr('y', i * 16).attr('width', 11).attr('height', 11).attr('fill', CATEGORY_COLORS[c])
      key
        .append('text')
        .attr('class', 'ig-wf-key-item')
        .attr('data-key', c)
        .styles(styles.labelSecondary)
        .attr('x', 16)
        .attr('y', i * 16 + 6)
        .attr('dominant-baseline', 'central')
        .text(CATEGORY_NAMES[c])
    })
  }

  if (showNote) {
    const n = subjects.length
    const responded = subjects.filter((s) => s.category === 'PR' || s.category === 'CR').length
    const progressed = subjects.filter((s) => s.category === 'PD').length
    svg
      .append('text')
      .attr('class', 'ig-wf-note')
      .attr('data-n', n)
      .attr('data-responded', responded)
      .attr('data-progressed', progressed)
      .attr('data-lower', down)
      .attr('data-upper', up)
      .styles(styles.labelSecondary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight + longest + 30)
      .attr('text-anchor', 'middle')
      .text(`${n} subjects · response (≤ ${signed(down)}): ${responded} (${share(responded, n)}) · progression (≥ ${signed(up)}): ${progressed} (${share(progressed, n)})`)
  }

  if (mapping.color.value) colorLegend(svgNode, visualOptions, mapping.color.value, colorScale)
}
