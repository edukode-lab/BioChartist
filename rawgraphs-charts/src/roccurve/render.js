import * as d3 from 'd3'
import { frame, axes, colorLegend } from '../statchart'
import { pText } from '../significance/marks'
import { positiveClass, rocCurve, prCurve, delongTest } from './stats'

// BioChartist: receiver operating characteristic curves

export const aucText = (name, curve) =>
  `${name}: AUC = ${curve.auc.toFixed(3)}` +
  (Number.isFinite(curve.lower) ? ` (95% CI ${curve.lower.toFixed(3)}–${curve.upper.toFixed(3)})` : '')

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    curve: kind,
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
  const pr = kind === 'pr'
  const stat = pr ? prCurve : rocCurve
  // the two curves read their points differently: recall and precision, or 1 - specificity and sensitivity
  const px = (p) => (pr ? p.recall : p.fpr)
  const py = (p) => (pr ? p.precision : p.tpr)
  const curves = d3
    .groups(data, (d) => d.series)
    .map(([name, rows]) => ({ name: String(name), color: rows[0].color, rows, roc: stat(rows, { positive, lowerIsPositive }) }))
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
    xTitle: xTitle || (pr ? 'Recall (sensitivity)' : '1 − specificity'),
    yTitle: yTitle || (pr ? 'Precision' : 'Sensitivity'),
  })
  if (!xTitle) titles.x.attr('class', pr ? 'ig-pr-xlabel' : 'ig-roc-xlabel')
  if (!yTitle) titles.y.attr('class', pr ? 'ig-pr-ylabel' : 'ig-roc-ylabel')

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
    // chance: the diagonal of a ROC curve; in precision-recall, a precision equal to the share of positives
    const base = pr ? yScale(curves[0].roc.prevalence) : null
    svg
      .append('line')
      .attr('class', pr ? 'ig-pr-baseline' : 'ig-roc-diagonal')
      .attr('x1', xScale(0))
      .attr('y1', pr ? base : yScale(0))
      .attr('x2', xScale(1))
      .attr('y2', pr ? base : yScale(1))
      .attr('stroke', '#888888')
      .attr('stroke-dasharray', '5 4')
  }

  // precision-recall steps: the precision of each cut holds over the recall it adds
  const line = d3
    .line()
    .x((p) => xScale(px(p)))
    .y((p) => yScale(py(p)))
  if (pr) line.curve(d3.curveStepBefore)
  const layer = svg.append('g').attr('id', 'groups')
  curves.forEach((c) => {
    const color = colorScale(c.color)
    const one = layer.append('g').attr('class', 'ig-roc-group')
    if (showArea) {
      one
        .append('path')
        .attr('class', 'ig-roc-area')
        .attr('d', `${line(c.roc.points)}L${xScale(1)},${yScale(0)}L${xScale(0)},${yScale(0)}Z`)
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
        .attr('cx', xScale(px(c.roc.best)))
        .attr('cy', yScale(py(c.roc.best)))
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
      if (pr) {
        notes.push({
          cls: 'ig-pr-ap',
          color: c.color,
          data: { name: c.name, ap: c.roc.ap },
          text: `${c.name}: AP = ${c.roc.ap.toFixed(3)}`,
        })
        if (!showBest) return
        const { cut, precision, recall } = c.roc.best
        const sign = lowerIsPositive ? '≤' : '≥'
        notes.push({
          cls: 'ig-pr-cut',
          data: { cut, sign, prec: precision, rec: recall },
          text: `cut ${sign} ${+cut.toPrecision(4)}: precision ${precision.toFixed(2)}, recall ${recall.toFixed(2)}`,
        })
        return
      }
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
  if (!pr && showDelong && curves.length > 1 && curves.length <= 3) {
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
      .styles(note.cls === 'ig-roc-auc' || note.cls === 'ig-pr-ap' ? styles.labelPrimary : styles.labelSecondary)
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
