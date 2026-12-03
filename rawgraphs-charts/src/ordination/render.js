import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { confidenceEllipse, ellipsePoints, fitArrow } from './stats'
import { drawArrows } from '../arrows'
import { ordinate } from './community'

// BioChartist: ordination plot with a confidence ellipse per group

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    xTitle,
    yTitle,
    equalAspect,
    showPoints,
    dotsDiameter,
    pointsOpacity,
    ellipseKind,
    ellipseOpacity,
    strokeWidth,
    showCentroids,
    showPointLabels,
    showZeroLines,
    arrowLength,
    showArrowLabels,
    showLegend,
    legendWidth,
    colorScale,
    method,
    distance,
    transform,
    axisPair,
    permutations,
    showDispersion,
    showPairs,
    pairAdjust,
    showNote,
    speciesArrows,
    speciesCount,
  } = visualOptions

  // a table of abundances: the distances, the ordination and the test are computed here
  const fromTable = data.some((d) => d.abund)
  let solved = null
  let rows = data
  if (fromTable) {
    const pair = String(axisPair || '1-2').split('-').map((k) => Number(k) - 1)
    solved = ordinate(data, {
      method,
      distance,
      transform,
      permutations: Math.max(99, Math.round(permutations) || 999),
      axes: pair,
      groups: !!mapping.group.value,
      dispersion: showDispersion !== false,
      pairs: showPairs !== false,
      adjust: pairAdjust || 'holm',
      species: !!speciesArrows && speciesArrows !== 'none',
    })
    if (!solved.problem) rows = data.map((d, i) => ({ ...d, x: solved.coords[i][0], y: solved.coords[i][1] }))
  }
  const axisName = (k) =>
    !solved || solved.problem
      ? ''
      : solved.method === 'nmds'
      ? `NMDS ${k + 1}`
      : `PCoA ${solved.axes[k] + 1} (${(100 * solved.proportion[k]).toFixed(1)} %)`
  const noteLines =
    fromTable && showNote && solved && !solved.problem
      ? 1 + (solved.test ? 1 : 0) + (solved.disp ? 1 : 0) + (solved.pairs ? solved.pairs.length : 0)
      : 0

  const valid = rows.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y))
  const withEllipse = ellipseKind === 'data' || ellipseKind === 'mean'
  const groups = d3.groups(valid, (d) => d.group).map(([group, rows]) => {
    const e = withEllipse ? confidenceEllipse(rows, 0.95, ellipseKind) : null
    return {
      group,
      color: rows[0].color,
      rows,
      ellipse: e,
      outline: e ? ellipsePoints(e) : null,
      centroid: { x: d3.mean(rows, (d) => d.x), y: d3.mean(rows, (d) => d.y) },
    }
  })

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom + noteLines * 16, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)
    .attr('id', 'viz')

  // BioChartist: with no placeable row (an empty table) the axes went to NaN; say so as the ordination does
  const problem = fromTable ? solved.problem : valid.length ? null : { kind: 'few', text: 'At least 4 samples are needed' }
  if (problem) {
    svg
      .append('text')
      .attr('class', 'ig-ord-message')
      .attr('data-kind', problem.kind)
      .attr('data-n', data.length)
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text(problem.text)
    return
  }

  // the extent holds the points and the ellipses, with a little room around
  const xs = [...valid.map((d) => d.x), ...groups.flatMap((g) => (g.outline ? g.outline.map((p) => p.x) : []))]
  const ys = [...valid.map((d) => d.y), ...groups.flatMap((g) => (g.outline ? g.outline.map((p) => p.y) : []))]
  const pad = (extent) => {
    const [a, b] = extent
    const room = (b - a || 1) * 0.06
    return [a - room, b + room]
  }
  const xDomain = pad(d3.extent(xs))
  const yDomain = pad(d3.extent(ys))
  let xRange = [0, chartWidth]
  let yRange = [chartHeight, 0]
  if (equalAspect) {
    // one unit takes the same pixels on both axes: the plot is as wide and tall as the data need
    const k = Math.min(chartWidth / (xDomain[1] - xDomain[0]), chartHeight / (yDomain[1] - yDomain[0]))
    const w = k * (xDomain[1] - xDomain[0])
    const h = k * (yDomain[1] - yDomain[0])
    xRange = [(chartWidth - w) / 2, (chartWidth + w) / 2]
    yRange = [(chartHeight + h) / 2, (chartHeight - h) / 2]
  }
  const xScale = d3.scaleLinear().domain(xDomain).range(xRange)
  const yScale = d3.scaleLinear().domain(yDomain).range(yRange)

  const bottom = yRange[0]
  svg
    .append('g')
    .attr('id', 'y axis')
    .attr('transform', `translate(${xRange[0]},0)`)
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', yRange[1] - 6)
    .attr('text-anchor', 'start')
    .text(yTitle || (fromTable ? axisName(1) : mapping.y.value))

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', `translate(0,${bottom})`)
    .call(d3.axisBottom(xScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', (xRange[0] + xRange[1]) / 2)
    .attr('y', 32)
    .attr('text-anchor', 'middle')
    .text(xTitle || (fromTable ? axisName(0) : mapping.x.value))

  if (noteLines) {
    const num = (v) => String(+Number(v).toPrecision(3))
    const species = d3.max(data, (d) => (d.abund ? d.abund.length : 0))
    const test = solved.test
    const note = (i) =>
      svg
        .append('text')
        .attr('class', `ig-ord-note ig-ord-note-${i + 1}`)
        .styles(styles.labelSecondary)
        .attr('x', (xRange[0] + xRange[1]) / 2)
        .attr('y', bottom + 56 + 16 * i)
        .attr('text-anchor', 'middle')
    note(0)
      .attr('data-method', solved.method)
      .attr('data-distance', solved.distance)
      .attr('data-transform', transform)
      .attr('data-n', data.length)
      .attr('data-species', species)
      .attr('data-stress', solved.stress === null ? null : num(solved.stress))
      .text(
        [
          solved.method === 'nmds' ? 'NMDS' : 'PCoA',
          solved.distance,
          `${data.length} samples`,
          `${species} species`,
          ...(solved.stress === null ? [] : [`stress = ${num(solved.stress)}`]),
        ].join(' · ')
      )
    if (test) {
      note(1)
        .attr('data-f', num(test.F))
        .attr('data-r2', num(test.R2))
        .attr('data-p', test.p.toPrecision(3))
        .attr('data-perms', test.permutations)
        .text(`PERMANOVA: pseudo-F = ${num(test.F)}, R² = ${num(test.R2)}, p = ${test.p.toFixed(test.p < 0.01 ? 4 : 3)} (${test.permutations} permutations)`)
    }
    const pText = (p) => p.toFixed(p < 0.01 ? 4 : 3)
    let line = test ? 2 : 1
    const disp = solved.disp
    if (disp) {
      const spread = disp.spread.map((s) => `${s.group} ${num(s.mean)}`).join(', ')
      note(line++)
        .attr('class', 'ig-ord-note ig-ord-note-3')
        .attr('data-f', num(disp.F))
        .attr('data-p', disp.p.toPrecision(3))
        .attr('data-spread', JSON.stringify(disp.spread.map((s) => [s.group, num(s.mean)])))
        .text(`PERMDISP: F = ${num(disp.F)}, p = ${pText(disp.p)} · distance to centroid: ${spread}`)
    }
    const adjustName = { holm: 'Holm', bh: 'FDR', none: 'unadjusted' }[solved.adjust] || 'Holm'
    ;(solved.pairs || []).forEach((o) => {
      note(line++)
        .attr('class', 'ig-ord-note ig-ord-pair')
        .attr('data-a', o.a)
        .attr('data-b', o.b)
        .attr('data-f', num(o.F))
        .attr('data-r2', num(o.R2))
        .attr('data-p', o.pAdj.toPrecision(3))
        .attr('data-adjust', solved.adjust)
        .text(`${o.a} vs ${o.b}: pseudo-F = ${num(o.F)}, R² = ${num(o.R2)}, p (${adjustName}) = ${pText(o.pAdj)}`)
    })
  }

  if (showZeroLines) {
    const zero = svg.append('g').attr('class', 'ig-ord-zero')
    if (xDomain[0] < 0 && xDomain[1] > 0) {
      zero
        .append('line')
        .attr('x1', xScale(0))
        .attr('x2', xScale(0))
        .attr('y1', yRange[0])
        .attr('y2', yRange[1])
        .attr('stroke', '#999')
        .attr('stroke-dasharray', '4 3')
    }
    if (yDomain[0] < 0 && yDomain[1] > 0) {
      zero
        .append('line')
        .attr('x1', xRange[0])
        .attr('x2', xRange[1])
        .attr('y1', yScale(0))
        .attr('y2', yScale(0))
        .attr('stroke', '#999')
        .attr('stroke-dasharray', '4 3')
    }
  }

  const outline = d3
    .line()
    .x((p) => xScale(p.x))
    .y((p) => yScale(p.y))
    .curve(d3.curveLinearClosed)
  const layer = svg.append('g').attr('id', 'groups')

  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-ord-group')
    if (g.outline) {
      one
        .append('path')
        .attr('class', 'ig-ord-ellipse')
        .attr('d', outline(g.outline))
        .attr('fill', color)
        .attr('fill-opacity', ellipseOpacity)
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
    }
    if (showPoints) {
      one
        .selectAll('circle')
        .data(g.rows)
        .join('circle')
        .attr('class', 'ig-ord-point')
        .attr('cx', (d) => xScale(d.x))
        .attr('cy', (d) => yScale(d.y))
        .attr('r', Math.max(1, dotsDiameter / 2))
        .attr('fill', color)
        .attr('fill-opacity', pointsOpacity)
        .attr('stroke', background)
        .attr('stroke-width', 0.75)
    }
    if (showPointLabels && mapping.label.value) {
      one
        .selectAll('text')
        .data(g.rows.filter((d) => d.label !== undefined && d.label !== null && d.label !== ''))
        .join('text')
        .attr('class', 'ig-ord-label')
        .styles(styles.labelSecondary)
        .attr('x', (d) => xScale(d.x) + dotsDiameter / 2 + 3)
        .attr('y', (d) => yScale(d.y) + 3)
        .text((d) => d.label)
    }
    if (showCentroids) {
      const cx = xScale(g.centroid.x)
      const cy = yScale(g.centroid.y)
      const r = Math.max(4, dotsDiameter * 0.8)
      one
        .append('path')
        .attr('class', 'ig-ord-centroid')
        .attr('d', `M${cx - r},${cy}H${cx + r}M${cx},${cy - r}V${cy + r}`)
        .attr('stroke', '#1b1f27')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
    }
  })

  const variables = [].concat((mapping.arrows && mapping.arrows.value) || [])
  const tips = variables.flatMap((name, j) => {
    const arrow = fitArrow(valid.map((d) => ({ x: d.x, y: d.y, v: d.arrows[j] === '' ? NaN : d.arrows[j] })))
    return arrow ? [{ name: String(name), x: arrow.x, y: arrow.y }] : []
  })
  if (tips.length) {
    drawArrows(svg, tips, {
      xScale,
      yScale,
      xDomain,
      yDomain,
      length: arrowLength,
      labels: showArrowLabels,
      styles,
      prefix: 'ig-ord',
    })
  }
  // the species that follow the plot best, as envfit
  if (solved && !solved.problem && solved.vectors) {
    const names = [].concat(mapping.abundances.value || [])
    const chosen = solved.vectors
      .filter((v) => speciesArrows !== 'significant' || v.p < 0.05)
      .sort((a, b) => b.r2 - a.r2)
      .slice(0, Math.max(1, Math.round(speciesCount) || 8))
      .map((v) => ({ name: String(names[v.index]), x: v.x, y: v.y, r2: v.r2, p: v.p }))
    if (chosen.length) {
      drawArrows(svg, chosen, {
        xScale,
        yScale,
        xDomain,
        yDomain,
        length: arrowLength,
        labels: showArrowLabels,
        styles,
        prefix: 'ig-ord-sp',
        color: '#a8452c',
      })
      svg.selectAll('.ig-ord-sp-arrow').each(function (_, i) {
        d3.select(this).attr('data-r2', chosen[i].r2.toFixed(3)).attr('data-p', chosen[i].p.toPrecision(3))
          .append('title').text(`${chosen[i].name}: R² = ${chosen[i].r2.toFixed(3)}, p = ${chosen[i].p.toPrecision(3)}`)
      })
    }
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    const name = mapping.color.value || mapping.group.value
    if (name) chartLegend.addColor(name, colorScale)
    legendLayer.call(chartLegend)
  }
}
