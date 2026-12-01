import * as d3 from 'd3'
import { frame, axes, colorLegend } from '../statchart'
import { pText } from '../significance/marks'
import { positiveClass, rocCurve, delongTest } from './stats'

// BioChartist: receiver operating characteristic curves

export const aucText = (name, curve) =>
  `${name}: AUC = ${curve.auc.toFixed(3)}` +
  (Number.isFinite(curve.lower) ? ` (95% CI ${curve.lower.toFixed(3)}–${curve.upper.toFixed(3)})` : '')

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    positiveValue,
    lowerIsPositive,
    showDiagonal,
    showArea,
    areaOpacity,
    showBest,
    showAuc,
    showDelong,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale,
  } = visualOptions
  const positive = positiveClass(
    data.map((d) => d.outcome),
    positiveValue
  )
  const curves = d3
    .groups(data, (d) => d.series)
    .map(([name, rows]) => ({ name: String(name), color: rows[0].color, rows, roc: rocCurve(rows, { positive, lowerIsPositive }) }))
    .filter((c) => c.roc)
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  // both axes go from 0 to 1, on a square
  const side = Math.max(10, Math.min(chartWidth, chartHeight))
  const left = (chartWidth - side) / 2
  const xScale = d3.scaleLinear().domain([0, 1]).range([left, left + side])
  const yScale = d3.scaleLinear().domain([0, 1]).range([side, 0])
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || '1 − specificity',
    yTitle: yTitle || 'Sensitivity',
  })
  if (!xTitle) titles.x.attr('class', 'ig-roc-xlabel')
  if (!yTitle) titles.y.attr('class', 'ig-roc-ylabel')

  if (!curves.length) {
    svg
      .append('text')
      .attr('class', 'ig-roc-message')
      .styles(styles.labelPrimary)
      .attr('x', left + side / 2)
      .attr('y', side / 2)
      .attr('text-anchor', 'middle')
      .text('The real class needs positive and negative records')
    return
  }

  if (showDiagonal) {
    svg
      .append('line')
      .attr('class', 'ig-roc-diagonal')
      .attr('x1', xScale(0))
      .attr('y1', yScale(0))
      .attr('x2', xScale(1))
      .attr('y2', yScale(1))
      .attr('stroke', '#888888')
      .attr('stroke-dasharray', '5 4')
  }

  const line = d3
    .line()
    .x((p) => xScale(p.fpr))
    .y((p) => yScale(p.tpr))
  const layer = svg.append('g').attr('id', 'groups')
  curves.forEach((c) => {
    const color = colorScale(c.color)
    const one = layer.append('g').attr('class', 'ig-roc-group')
    if (showArea) {
      one
        .append('path')
        .attr('class', 'ig-roc-area')
        .attr('d', `${line(c.roc.points)}L${xScale(1)},${yScale(0)}Z`)
        .attr('fill', color)
        .attr('fill-opacity', areaOpacity)
    }
    one
      .append('path')
      .attr('class', 'ig-roc-curve')
      .attr('d', line(c.roc.points))
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
    if (showBest) {
      one
        .append('circle')
        .attr('class', 'ig-roc-best')
        .attr('cx', xScale(c.roc.best.fpr))
        .attr('cy', yScale(c.roc.best.tpr))
        .attr('r', strokeWidth + 2.5)
        .attr('fill', color)
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.5)
    }
  })

  // the numbers go in the lower right corner, under the diagonal, where curves rarely pass
  const notes = []
  if (showAuc) {
    curves.forEach((c) => {
      notes.push({
        cls: 'ig-roc-auc',
        color: c.color,
        data: { name: c.name, auc: c.roc.auc, lower: c.roc.lower, upper: c.roc.upper },
        text: aucText(c.name, c.roc),
      })
      if (!showBest) return
      const { cut, tpr, fpr } = c.roc.best
      const sign = lowerIsPositive ? '≤' : '≥'
      notes.push({
        cls: 'ig-roc-cut',
        data: { cut, sign, sens: tpr, spec: 1 - fpr },
        text: `cut ${sign} ${+cut.toPrecision(4)}: sensitivity ${tpr.toFixed(2)}, specificity ${(1 - fpr).toFixed(2)}`,
      })
    })
  }
  // every pair, when there are few enough to read
  if (showDelong && curves.length > 1 && curves.length <= 3) {
    curves.forEach((a, i) => {
      curves.slice(i + 1).forEach((b) => {
        // two scores of the same records are compared as such; two groups are independent
        const paired = a.rows[0].group === b.rows[0].group
        const test = delongTest(a.rows, b.rows, { positive, lowerIsPositive, paired })
        if (!test) return
        notes.push({
          cls: 'ig-roc-delong',
          data: { a: a.name, b: b.name, z: test.z, p: test.p, paired: paired ? 1 : 0 },
          text: `${a.name} vs ${b.name}: DeLong z = ${test.z.toFixed(2)}, ${pText(test.p)} (${paired ? 'paired' : 'independent'})`,
        })
      })
    })
  }
  const first = side - 8 - (notes.length - 1) * 13
  notes.forEach((note, i) => {
    const t = svg
      .append('text')
      .attr('class', note.cls)
      .styles(note.cls === 'ig-roc-auc' ? styles.labelPrimary : styles.labelSecondary)
      .attr('x', left + side - 6)
      .attr('y', first + i * 13)
      .attr('text-anchor', 'end')
      .text(note.text)
    if (note.color !== undefined) t.classed('ig-colored', true).style('fill', colorScale(note.color))
    Object.entries(note.data).forEach(([k, v]) => t.attr(`data-${k}`, v))
  })

  const { positives, negatives } = curves[0].roc
  svg
    .append('text')
    .attr('class', 'ig-roc-note')
    .attr('data-positive', positive)
    .attr('data-pos', positives)
    .attr('data-neg', negatives)
    .styles(styles.labelSecondary)
    .attr('x', left + side / 2)
    .attr('y', side + 50)
    .attr('text-anchor', 'middle')
    .text(`Positive class: ${positive} (${positives}); others: ${negatives}`)

  colorLegend(svgNode, visualOptions, mapping.group.value || 'Score', colorScale)
}
