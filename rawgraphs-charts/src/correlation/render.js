import * as d3 from 'd3'
import { frame, toNumber } from '../statchart'
import { stars } from '../significance/significance'
import { STARS_KEY } from '../significance/marks'
import { correlationMatrix, similarOrder } from './stats'

// BioChartist: correlation matrix

const dark = (color) => {
  const c = d3.rgb(color)
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b < 140
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    method,
    part,
    reorder,
    shape,
    showStars,
    adjust,
    showValues,
    showNote,
    negativeColor,
    zeroColor,
    positiveColor,
  } = visualOptions
  const names = [].concat(mapping.variables.value || []).map(String)
  const columns = names.map((_, j) => data.map((d) => toNumber(d.values[j])))
  const matrix = correlationMatrix(columns, { method, adjust })
  const order = reorder ? similarOrder(matrix) : names.map((_, i) => i)
  const k = order.length
  // the margins grow to fit long variable names (written at 45 degrees above the cells)
  const longest = d3.max(names, (n) => n.length) * 6.8 || 0
  const slanted = longest * 0.72 + 14
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginLeft: Math.max(visualOptions.marginLeft, Math.min(visualOptions.width * 0.4, longest + 12)),
    marginTop: Math.max(visualOptions.marginTop, Math.min(visualOptions.height * 0.35, slanted)),
    marginRight: Math.max(visualOptions.marginRight, Math.min(visualOptions.width * 0.25, slanted * 0.8)),
  })

  // room under the cells for the color bar and the note
  const side = Math.max(4, Math.min(chartWidth / k, (chartHeight - 50) / k))
  const color = d3.scaleLinear().domain([-1, 0, 1]).range([negativeColor, zeroColor, positiveColor]).clamp(true)
  const size = Math.max(7, Math.min(13, side / 4))

  const cells = []
  order.forEach((a, row) => {
    order.forEach((b, col) => {
      if ((part === 'lower' && col > row) || (part === 'upper' && col < row)) return
      cells.push({ row, col, a: names[a], b: names[b], diagonal: row === col, ...matrix[a][b] })
    })
  })

  const layer = svg.append('g').attr('class', 'ig-corr-cells ig-fixed-color')
  const cell = layer
    .selectAll('g')
    .data(cells)
    .join('g')
    .attr('class', 'ig-corr-cell')
    .attr('transform', (d) => `translate(${d.col * side},${d.row * side})`)
  const fill = (d) => (Number.isFinite(d.r) ? color(d.r) : '#dddddd')
  if (shape === 'circle') {
    cell
      .append('rect')
      .attr('width', side)
      .attr('height', side)
      .attr('fill', 'none')
      .attr('stroke', '#e3e3e3')
    cell
      .append('circle')
      .attr('class', 'ig-corr-mark')
      .attr('cx', side / 2)
      .attr('cy', side / 2)
      .attr('r', (d) => (Number.isFinite(d.r) ? Math.sqrt(Math.abs(d.r)) * side * 0.46 : 0))
      .attr('fill', fill)
  } else {
    cell
      .append('rect')
      .attr('class', 'ig-corr-mark')
      .attr('width', Math.max(1, side - 1))
      .attr('height', Math.max(1, side - 1))
      .attr('fill', fill)
  }

  cell.each(function (d) {
    const g = d3.select(this)
    const mark = showStars && !d.diagonal ? stars(d.adjusted) : ''
    const star = mark === 'ns' ? '' : mark
    const value = showValues ? (Number.isFinite(d.r) ? d.r.toFixed(2).replace('-', '−') : '–') : ''
    // circles are small for weak correlations: their text stays dark
    const strong = shape !== 'circle' ? dark(fill(d)) : Math.abs(d.r) > 0.6 && dark(fill(d))
    const write = (text, cls, y, px) =>
      g
        .append('text')
        .attr('class', cls)
        .styles(styles.labelSecondary)
        .style('font-size', `${px}px`)
        .style('fill', strong ? '#ffffff' : '#222222')
        .attr('x', side / 2)
        .attr('y', y)
        .attr('text-anchor', 'middle')
        .text(text)
    if (value && star) {
      write(value, 'ig-corr-value ig-colored', side / 2 + 1, size)
      write(star, 'ig-corr-stars ig-colored', side / 2 + size + 1, size)
    } else if (value) write(value, 'ig-corr-value ig-colored', side / 2 + size * 0.36, size)
    else if (star) write(star, 'ig-corr-stars ig-colored', side / 2 + size * 0.45, size * 1.2)
    g.append('title').text(`${d.a} × ${d.b}: r = ${Number.isFinite(d.r) ? d.r.toFixed(3) : '–'} (n = ${d.n})`)
  })

  const labels = svg.append('g').attr('class', 'ig-corr-names')
  order.forEach((a, i) => {
    // in a triangle each name sits next to the first cell of its row or column
    labels
      .append('text')
      .attr('class', 'ig-corr-row')
      .styles(styles.labelPrimary)
      .attr('x', (part === 'upper' ? i * side : 0) - 6)
      .attr('y', (i + 0.5) * side + 4)
      .attr('text-anchor', 'end')
      .text(names[a])
    labels
      .append('text')
      .attr('class', 'ig-corr-column')
      .styles(styles.labelPrimary)
      .attr('transform', `translate(${(i + 0.5) * side + 3},${(part === 'lower' ? i * side : 0) - 6}) rotate(-45)`)
      .text(names[a])
  })

  const width = k * side
  const bar = svg.append('g').attr('class', 'ig-corr-key ig-fixed-color').attr('transform', `translate(0,${k * side + 12})`)
  const barWidth = Math.min(220, width)
  const steps = 40
  d3.range(steps).forEach((i) => {
    bar
      .append('rect')
      .attr('x', (i * barWidth) / steps)
      .attr('width', barWidth / steps + 0.5)
      .attr('height', 9)
      .attr('fill', color(-1 + (2 * (i + 0.5)) / steps))
  })
  ;[-1, 0, 1].forEach((v) => {
    bar
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', ((v + 1) / 2) * barWidth)
      .attr('y', 21)
      .attr('text-anchor', v < 0 ? 'start' : v > 0 ? 'end' : 'middle')
      .text(v < 0 ? '−1' : v > 0 ? '+1' : '0')
  })

  if (showNote) {
    const counts = d3.extent(cells.filter((d) => !d.diagonal), (d) => d.n)
    const n = counts[0] === counts[1] ? String(counts[0]) : `${counts[0]}–${counts[1]}`
    const parts = [`${method === 'spearman' ? 'Spearman' : 'Pearson'} · n = ${n}`]
    if (showStars) {
      parts.push(STARS_KEY)
      if (adjust !== 'none') parts.push(adjust === 'holm' ? 'Holm correction' : 'FDR correction')
    }
    svg
      .append('text')
      .attr('class', 'ig-corr-note')
      .attr('data-method', method)
      .attr('data-n', n)
      .attr('data-stars', showStars ? '1' : '0')
      .attr('data-adjust', showStars ? adjust : 'none')
      .styles(styles.labelSecondary)
      .attr('x', 0)
      .attr('y', k * side + 50)
      .text(parts.join(' · '))
  }
}
