import * as d3 from 'd3'
import { frame } from '../statchart'
import { confusion } from './stats'

// BioChartist: confusion matrix with the precision, recall and F1 of every class

const clip = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text)
const percent = (v) => `${Math.round(v * 100)} %`
const fixed = (v, digits = 2) => v.toFixed(digits)

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { normalize, order, showMetrics, showNote, colorScale } = visualOptions
  const result = confusion(data, { order })
  const k = result ? result.classes.length : 0
  const longest = result ? d3.max(result.classes, (c) => c.length) * 6.6 : 0
  const metricsW = showMetrics && result && k <= 14 ? 4 * 54 + 14 : 0
  const left = Math.max(visualOptions.marginLeft, Math.min(visualOptions.width * 0.3, longest + 46))
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginLeft: left,
    marginRight: visualOptions.marginRight + metricsW,
    marginBottom: visualOptions.marginBottom + (showNote ? 18 : 0),
  })

  if (!result || k < 2) {
    svg
      .append('text')
      .attr('class', 'ig-conf-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the real class and the predicted class')
    return
  }

  const side = Math.max(14, Math.min(120, chartWidth / k, (chartHeight - 30) / k))
  const size = Math.max(8, Math.min(14, side / 3.2))
  const base = colorScale(data[0].color)
  const share = (i, j) =>
    normalize === 'actual' ? (result.perClass[i].support ? result.matrix[i][j] / result.perClass[i].support : 0)
    : normalize === 'predicted' ? (result.perClass[j].predicted ? result.matrix[i][j] / result.perClass[j].predicted : 0)
    : normalize === 'total' ? result.matrix[i][j] / result.total
    : result.matrix[i][j]
  const cells = result.matrix.flatMap((row, i) => row.map((n, j) => ({ i, j, n, value: share(i, j) })))
  const top = normalize === 'counts' ? d3.max(cells, (c) => c.n) || 1 : 1

  const layer = svg.append('g').attr('class', 'ig-conf-cells')
  const cell = layer
    .selectAll('g')
    .data(cells)
    .join('g')
    .attr('class', 'ig-conf-cell')
    .attr('transform', (c) => `translate(${c.j * side},${c.i * side})`)
  cell
    .append('rect')
    .attr('width', side)
    .attr('height', side)
    .attr('fill', base)
    .attr('fill-opacity', (c) => (c.value > 0 ? 0.1 + 0.85 * (c.value / top) : 0.03))
    .attr('stroke', '#ffffff')
    .attr('stroke-width', 2)
  cell
    .append('title')
    .text((c) => `${result.classes[c.i]} → ${result.classes[c.j]}: ${c.n} (${percent(c.n / result.total)})`)
  cell
    .append('text')
    .attr('class', 'ig-conf-value')
    .styles(styles.labelPrimary)
    .attr('x', side / 2)
    .attr('y', side / 2)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'central')
    .style('font-size', `${size}px`)
    // a halo, so the figure reads on pale and dark cells alike
    .style('paint-order', 'stroke')
    .style('stroke', '#ffffff')
    .style('stroke-width', '3px')
    .style('stroke-linejoin', 'round')
    .text((c) => (normalize === 'counts' ? String(+c.n.toPrecision(6)) : percent(c.value)))

  const room = Math.floor((left - 46) / 6.6)
  svg
    .append('g')
    .attr('class', 'ig-conf-actual')
    .selectAll('text')
    .data(result.classes)
    .join('text')
    .styles(styles.labelSecondary)
    .attr('x', -8)
    .attr('y', (c, i) => i * side + side / 2)
    .attr('text-anchor', 'end')
    .attr('dominant-baseline', 'central')
    .text((c) => clip(c, Math.max(6, room)))
  const slant = longest > side - 6
  svg
    .append('g')
    .attr('class', 'ig-conf-predicted')
    .selectAll('text')
    .data(result.classes)
    .join('text')
    .styles(styles.labelSecondary)
    .attr('transform', (c, j) => `translate(${j * side + side / 2},${k * side + 14})${slant ? ' rotate(35)' : ''}`)
    .attr('text-anchor', slant ? 'start' : 'middle')
    .text((c) => clip(c, slant ? 18 : Math.max(4, Math.floor((side - 4) / 6.6))))

  const titleY = k * side + (slant ? 14 + Math.min(longest, 120) * 0.58 + 22 : 40)
  svg
    .append('text')
    .attr('class', 'ig-conf-xlabel')
    .attr('data-name', String(mapping.predicted.value))
    .styles(styles.axisLabel)
    .attr('x', (k * side) / 2)
    .attr('y', titleY)
    .attr('text-anchor', 'middle')
    .text(`Predicted: ${mapping.predicted.value}`)
  svg
    .append('text')
    .attr('class', 'ig-conf-ylabel')
    .attr('data-name', String(mapping.actual.value))
    .styles(styles.axisLabel)
    .attr('transform', `translate(${-left + 14},${(k * side) / 2}) rotate(-90)`)
    .attr('text-anchor', 'middle')
    .text(`Actual: ${mapping.actual.value}`)

  if (metricsW) {
    const x0 = k * side + 14
    const columns = [
      ['precision', (c) => fixed(c.precision)],
      ['recall', (c) => fixed(c.recall)],
      ['f1', (c) => fixed(c.f1)],
      ['n', (c) => String(+c.support.toPrecision(6))],
    ]
    const table = svg.append('g').attr('class', 'ig-conf-metrics')
    columns.forEach(([key, value], c) => {
      const x = x0 + c * 54 + 46
      table
        .append('text')
        .attr('class', 'ig-conf-head')
        .attr('data-key', key)
        .styles(styles.labelSecondary)
        .attr('x', x)
        .attr('y', -8)
        .attr('text-anchor', 'end')
        .text({ precision: 'Precision', recall: 'Recall', f1: 'F1', n: 'n' }[key])
      result.perClass.forEach((p, i) => {
        table
          .append('text')
          .attr('class', 'ig-conf-metric')
          .styles(styles.labelPrimary)
          .attr('x', x)
          .attr('y', i * side + side / 2)
          .attr('text-anchor', 'end')
          .attr('dominant-baseline', 'central')
          .text(value(p))
      })
    })
  }

  if (showNote) {
    svg
      .append('text')
      .attr('class', 'ig-conf-note')
      .attr('data-acc', fixed(result.accuracy, 3))
      .attr('data-bacc', fixed(result.balancedAccuracy, 3))
      .attr('data-kappa', fixed(result.kappa, 3))
      .attr('data-f1', fixed(result.macroF1, 3))
      .attr('data-n', +result.total.toPrecision(8))
      .styles(styles.labelSecondary)
      .attr('x', (k * side) / 2)
      .attr('y', titleY + 18)
      .attr('text-anchor', 'middle')
      .text(
        `Accuracy ${fixed(result.accuracy, 3)} · balanced accuracy ${fixed(result.balancedAccuracy, 3)} · Cohen's kappa ${fixed(result.kappa, 3)} · macro F1 ${fixed(result.macroF1, 3)} · n = ${+result.total.toPrecision(8)}`
      )
  }
}
