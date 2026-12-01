import * as d3 from 'd3'
import { frame, axes, sized } from '../statchart'
import { volcanoPoints, topPoints, compareConditions } from './stats'

const TESTS = { welch: 'Welch t test', mannwhitney: 'Mann-Whitney test' }
const CORRECTIONS = { bh: 'Benjamini-Hochberg (FDR)', holm: 'Holm correction', none: 'no correction' }

const span = (values) => {
  const [a, b] = d3.extent(values)
  return a === b ? String(a) : `${a}–${b}`
}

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
    reference,
    measurementsLogged,
    pseudocount,
    test,
    adjust,
    showNote,
  } = visualOptions
  const mapped = (id) => !!(mapping[id] && mapping[id].value)
  const fromData = mapped('feature') && mapped('condition') && mapped('measurement')
  const results = fromData
    ? compareConditions(data, { reference, logged: measurementsLogged, pseudocount, test, adjust })
    : null
  const size = Math.abs(sized(effectThreshold, 1))
  const alpha = pThreshold > 0 && pThreshold <= 1 ? pThreshold : 0.05
  // computed here, the threshold and the height of each point use the adjusted p-value
  const rows = fromData ? results.points.map((d) => ({ effect: d.effect, p: d.adjusted, label: d.label })) : data
  const points = volcanoPoints(rows, { effectThreshold: size, pThreshold: alpha, logged: !fromData && pIsLogged })
  const note = fromData && showNote && results.points.length > 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginBottom: note ? Math.max(visualOptions.marginBottom, 68) : visualOptions.marginBottom,
  })

  const problem = !fromData && !(mapped('effect') && mapped('pvalue'))
    ? { kind: 'variables', text: 'Choose the variable, condition and measurement (or an effect and a p-value)' }
    : fromData && results.groups.length !== 2
    ? { kind: 'groups', text: `The condition needs exactly two groups: it has ${results.groups.length}` }
    : fromData && !results.points.length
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

  // symmetric around zero, so increases and decreases compare at a glance
  const reach = Math.max(d3.max(points, (d) => Math.abs(d.effect)) || 1, size) * 1.08
  const cut = -Math.log10(alpha)
  const xScale = d3.scaleLinear().domain([-reach, reach]).range([0, chartWidth])
  const yScale = d3
    .scaleLinear()
    .domain([0, Math.max(d3.max(points, (d) => d.y) || 1, cut) * 1.08])
    .range([chartHeight, 0])
  const pName = String(mapping.pvalue.value)
  const corrected = adjust !== 'none'
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || (fromData ? `log2 (${results.groups[1]} / ${results.groups[0]})` : String(mapping.effect.value)),
    yTitle:
      yTitle ||
      (fromData ? `−log10(${corrected ? 'adjusted p' : 'p'})` : pIsLogged ? pName : `−log10(${pName})`),
  })
  if (fromData && !yTitle && corrected) titles.y.attr('class', 'ig-volcano-ylabel')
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
    // two lines, so it fits under narrow figures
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

  if (fromData) {
    const computed = new Map(results.points.map((d) => [d.label, d]))
    layer
      .selectAll('circle')
      .append('title')
      .text((d) => {
        const r = computed.get(d.label)
        return `${d.label}: log2 = ${r.effect.toFixed(2)}, p = ${r.p.toPrecision(3)}, adjusted p = ${r.adjusted.toPrecision(3)}`
      })
  }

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

  if (fromData || mapped('label')) {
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
