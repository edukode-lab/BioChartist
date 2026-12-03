import * as d3 from 'd3'
import { frame, axes, sized, toNumber } from '../statchart'
import { compareConditions } from '../volcano/stats'
import { fitCurve, curveXs } from '../curves'

// BioChartist: MA plot (the change of every feature, M, against its average level, A)

const TESTS = { welch: 'Welch t test', mannwhitney: 'Mann-Whitney test' }
const CORRECTIONS = { bh: 'Benjamini-Hochberg (FDR)', holm: 'Holm correction', none: 'no correction' }

const span = (values) => {
  const [a, b] = d3.extent(values)
  return a === b ? String(a) : `${a}–${b}`
}

/**
 * The points of the plot: where each feature is, and whether it goes up, down or neither.
 * @param rows [{average, effect, p, label}]; p may be missing, then only the size of the change counts
 * @param options averageLogged: the average is already a logarithm (else it is drawn as log10)
 */
export function maPoints(rows, { effectThreshold = 1, pThreshold = 0.05, averageLogged = false } = {}) {
  const size = Math.abs(effectThreshold) || 0
  return rows
    .map((d) => {
      const a = toNumber(d.average)
      const p = toNumber(d.p)
      return { x: averageLogged ? a : a > 0 ? Math.log10(a) : NaN, effect: toNumber(d.effect), p, label: d.label }
    })
    .filter((d) => Number.isFinite(d.x) && Number.isFinite(d.effect))
    .map((d) => {
      const hasP = Number.isFinite(d.p)
      const passes = (!hasP || d.p <= pThreshold) && Math.abs(d.effect) >= size && d.effect !== 0
      return { ...d, kind: passes ? (d.effect > 0 ? 'up' : 'down') : 'ns' }
    })
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    effectThreshold,
    pThreshold,
    averageLogged,
    showThresholds,
    showTrend,
    showCounts,
    labelTop,
    dotsDiameter,
    pointsOpacity,
    upColor,
    downColor,
    otherColor,
    xTitle,
    yTitle,
    reference,
    measurementsLogged,
    pseudocount,
    test,
    adjust,
    showNote,
  } = visualOptions
  const mapped = (id) => !!(mapping[id] && mapping[id].value)
  const fromData = mapped('feature') && mapped('condition') && mapped('measurement')
  const results = fromData ? compareConditions(data, { reference, logged: measurementsLogged, pseudocount, test, adjust }) : null
  const size = Math.abs(sized(effectThreshold, 1))
  const alpha = pThreshold > 0 && pThreshold <= 1 ? pThreshold : 0.05
  // computed here, the average is on the log2 scale and the p-value is the adjusted one
  const rows = fromData ? results.points.map((d) => ({ average: d.average, effect: d.effect, p: d.adjusted, label: d.label })) : data
  const points = maPoints(rows, { effectThreshold: size, pThreshold: alpha, averageLogged: fromData || averageLogged })
  const note = fromData && showNote && results.points.length > 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginBottom: note ? Math.max(visualOptions.marginBottom, 68) : visualOptions.marginBottom,
  })

  const problem = !fromData && !(mapped('average') && mapped('effect'))
    ? { kind: 'variables', text: 'Choose the variable, condition and measurement (or an average and a change)' }
    : fromData && results.groups.length !== 2
    ? { kind: 'groups', text: `The condition needs exactly two groups: it has ${results.groups.length}` }
    : !points.length
    ? { kind: 'values', text: 'No variable has 2 or more usable values in each group' }
    : null
  if (problem) {
    svg
      .append('text')
      .attr('class', 'ig-volcano-message')
      .attr('data-kind', problem.kind)
      .attr('data-n', fromData ? results.groups.length : 0)
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text(problem.text)
    return
  }

  const reach = Math.max(d3.max(points, (d) => Math.abs(d.effect)) || 1, size) * 1.08
  const [x0, x1] = d3.extent(points, (d) => d.x)
  const room = (x1 - x0 || 1) * 0.04
  const xScale = d3.scaleLinear().domain([x0 - room, x1 + room]).range([0, chartWidth])
  const yScale = d3.scaleLinear().domain([-reach, reach]).range([chartHeight, 0])
  const averageName = String(mapping.average.value)
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || (fromData ? 'A: average log2' : averageLogged ? `A: ${averageName}` : `A: log10 (${averageName})`),
    yTitle: yTitle || (fromData ? `M: log2 (${results.groups[1]} / ${results.groups[0]})` : `M: ${mapping.effect.value}`),
  })
  if (!xTitle && fromData) titles.x.attr('class', 'ig-ma-xlabel')
  if (!xTitle && !fromData) titles.x.attr('class', 'ig-ma-xlabel').attr('data-name', averageName).attr('data-logged', averageLogged ? 1 : 0)
  if (!yTitle && fromData) titles.y.attr('class', 'ig-ma-ylabel').attr('data-from', results.groups[0]).attr('data-to', results.groups[1])

  if (note) {
    const [from, to] = results.groups
    const n = [1, 0].map((i) => span(results.points.map((d) => d.n[i])))
    const parts = [
      TESTS[test] || TESTS.welch,
      CORRECTIONS[adjust] || CORRECTIONS.none,
      `${to} (n = ${n[0]}) vs ${from} (n = ${n[1]})`,
      `${results.points.length} variables` + (results.left ? `, ${results.left} left out` : ''),
    ]
    if (results.unusable) parts.push(`${results.unusable} values of 0 or less not used`)
    // the same two lines as the volcano plot, so they are written in both languages the same way
    ;[parts.slice(0, 2), parts.slice(2)].forEach((line, i) => {
      svg
        .append('text')
        .attr('class', `ig-volcano-note ig-volcano-note-${i + 1}`)
        .attr('data-test', test)
        .attr('data-adjust', adjust)
        .attr('data-from', from)
        .attr('data-to', to)
        .attr('data-nto', n[0])
        .attr('data-nfrom', n[1])
        .attr('data-count', results.points.length)
        .attr('data-left', results.left)
        .attr('data-unusable', results.unusable)
        .styles(styles.labelSecondary)
        .attr('x', 0)
        .attr('y', chartHeight + 48 + i * 13)
        .text(line.join(' · '))
    })
  }

  // the line of no change, and the changes that count
  const guides = svg.append('g').attr('class', 'ig-ma-guides').attr('stroke', '#777')
  guides.append('line').attr('x1', 0).attr('x2', chartWidth).attr('y1', yScale(0)).attr('y2', yScale(0))
  if (showThresholds && size > 0) {
    ;[-size, size].forEach((v) =>
      guides
        .append('line')
        .attr('stroke-dasharray', '4 3')
        .attr('x1', 0)
        .attr('x2', chartWidth)
        .attr('y1', yScale(v))
        .attr('y2', yScale(v))
    )
  }

  const colors = { up: upColor, down: downColor, ns: otherColor }
  const layer = svg.append('g').attr('class', 'ig-ma-points ig-fixed-color')
  ;['ns', 'down', 'up'].forEach((kind) => {
    layer
      .append('g')
      .selectAll('circle')
      .data(points.filter((d) => d.kind === kind))
      .join('circle')
      .attr('class', `ig-ma-point ig-ma-${kind}`)
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.effect))
      .attr('r', Math.max(1, dotsDiameter / 2))
      .attr('fill', colors[kind])
      .attr('fill-opacity', pointsOpacity)
  })

  if (showTrend) {
    // with thousands of genes lowessFit interpolates within 1% of the range of x (R's default delta)
    const fit = fitCurve(points.map((d) => ({ x: d.x, y: d.effect })), 'lowess', 0.5)
    if (fit) {
      const line = d3
        .line()
        .x((x) => xScale(x))
        .y((x) => yScale(fit.at(x).y))
      svg
        .append('path')
        .attr('class', 'ig-ma-trend')
        .attr('d', line(curveXs(fit, x0, x1)))
        .attr('fill', 'none')
        .attr('stroke', '#1b1f27')
        .attr('stroke-width', 2)
    }
  }

  const count = (kind) => points.filter((d) => d.kind === kind).length
  if (showCounts) {
    ;[
      ['up', '↑', 12, downColor === upColor ? upColor : upColor],
      ['down', '↓', chartHeight - 4, downColor],
    ].forEach(([kind, arrow, y, color]) => {
      svg
        .append('text')
        .attr('class', `ig-ma-count ig-ma-count-${kind}`)
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .style('fill', color)
        .attr('x', chartWidth - 2)
        .attr('y', y)
        .attr('text-anchor', 'end')
        .text(`${arrow} ${count(kind)}`)
    })
  }

  // names of the strongest changes among those that count
  const named = points
    .filter((d) => d.kind !== 'ns' && d.label !== undefined && d.label !== null && d.label !== '')
    .sort((a, b) => (Number.isFinite(a.p) && Number.isFinite(b.p) && a.p !== b.p ? a.p - b.p : Math.abs(b.effect) - Math.abs(a.effect)))
    .slice(0, Math.max(0, Math.round(labelTop) || 0))
  if (named.length) {
    const placed = showCounts
      ? [
          { x0: chartWidth - 44, y0: 0, w: 44 },
          { x0: chartWidth - 44, y0: chartHeight - 14, w: 44 },
        ]
      : []
    const names = svg.append('g').attr('class', 'ig-ma-labels')
    named.forEach((d) => {
      const text = String(d.label)
      const w = text.length * 6.2
      const x = xScale(d.x)
      const y = yScale(d.effect)
      const off = dotsDiameter / 2 + 3
      const spot = [
        [1, 3],
        [-1, 3],
        [1, -8],
        [1, 14],
        [-1, -8],
        [-1, 14],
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
        .attr('class', 'ig-ma-label')
        .styles(styles.labelSecondary)
        .attr('x', spot.side > 0 ? x + off : x - off)
        .attr('y', spot.y0 + 9)
        .attr('text-anchor', spot.side > 0 ? 'start' : 'end')
        .text(text)
    })
  }
}
