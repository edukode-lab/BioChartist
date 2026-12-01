import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

// BioChartist: UpSet plot. Every element belongs to exactly one combination of sets; the bars give
// the size of each combination, the dot matrix names its sets, and the bars on the left give the
// size of every set.

const textWidth = (text) => String(text).length * 6

/**
 * The combinations of sets in the data, each with the elements that belong to those sets and no others.
 * @param data rows {set, element, color}
 * @returns {{sets: {name, color, total}[], combos: {members: number[], size: number}[]}}
 */
export function upsetCombinations(data) {
  const sets = d3.groups(data, (d) => d.set).map(([name, rows]) => ({ name, color: rows[0].color }))
  const memberOf = new Map()
  data.forEach((d) => {
    if (d.element === null || d.element === undefined || d.element === '') return
    const index = sets.findIndex((s) => s.name === d.set)
    if (!memberOf.has(d.element)) memberOf.set(d.element, new Set())
    memberOf.get(d.element).add(index)
  })
  const bySets = new Map()
  memberOf.forEach((members) => {
    const list = Array.from(members).sort((a, b) => a - b)
    const key = list.join(',')
    if (!bySets.has(key)) bySets.set(key, { members: list, size: 0 })
    bySets.get(key).size++
  })
  sets.forEach((s, i) => {
    s.total = d3.sum(Array.from(bySets.values()), (c) => (c.members.includes(i) ? c.size : 0))
  })
  return { sets, combos: Array.from(bySets.values()) }
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    sortBy,
    maxIntersections,
    minSize,
    setsWidth,
    colorExclusive,
    showCounts,
    labelSize,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const found = upsetCombinations(data)
  if (found.sets.length < 2) {
    d3.select(svgNode)
      .append('text')
      .attr('class', 'ig-upset-message')
      .attr('data-found', found.sets.length)
      .styles(styles.labelSecondary)
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .text(`An UpSet plot needs 2 or more sets (found ${found.sets.length}).`)
    return
  }

  // the sets, the largest at the top
  const order = found.sets.map((s, i) => i).sort((a, b) => found.sets[b].total - found.sets[a].total || a - b)
  const sets = order.map((i) => found.sets[i])
  const row = new Map(order.map((original, r) => [original, r]))

  const floor = Math.max(1, Number(minSize) || 1)
  const combos = found.combos
    .filter((c) => c.size >= floor)
    .map((c) => ({ ...c, rows: c.members.map((m) => row.get(m)).sort((a, b) => a - b) }))
    .sort((a, b) =>
      sortBy === 'degree'
        ? a.members.length - b.members.length || b.size - a.size
        : b.size - a.size || a.members.length - b.members.length
    )
    .slice(0, Math.max(1, Number(maxIntersections) || 30))

  const chartWidth = width - marginLeft - marginRight
  const chartHeight = height - marginTop - marginBottom
  const nameRoom = d3.max(sets, (s) => textWidth(s.name)) + 12
  const barsRoom = Math.max(40, Number(setsWidth) || 110)
  const matrixLeft = nameRoom + barsRoom + 12
  const matrixWidth = Math.max(40, chartWidth - matrixLeft)
  const rowH = Math.max(12, Math.min(26, (chartHeight * 0.45) / sets.length))
  const matrixTop = Math.max(60, chartHeight - rowH * sets.length)
  const barsHeight = matrixTop - 24
  const colW = matrixWidth / Math.max(1, combos.length)
  const cx = (i) => matrixLeft + colW * (i + 0.5)
  const cy = (r) => matrixTop + rowH * (r + 0.5)

  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('id', 'viz')
    .attr('transform', `translate(${marginLeft},${marginTop})`)

  // intersection sizes
  const yScale = d3
    .scaleLinear()
    .domain([0, (d3.max(combos, (c) => c.size) || 1) * 1.1])
    .nice()
    .range([barsHeight, 0])
  svg
    .append('g')
    .attr('id', 'y axis')
    .attr('transform', `translate(${matrixLeft},0)`)
    .call(d3.axisLeft(yScale).ticks(Math.max(2, Math.floor(barsHeight / 40))).tickFormat(d3.format('~s')))

  const barW = Math.max(2, Math.min(36, colW * 0.62))
  const bars = svg.append('g').attr('class', 'ig-upset-bars')
  combos.forEach((c, i) => {
    const single = c.rows.length === 1
    const fill = colorExclusive && single ? colorScale(sets[c.rows[0]].color) : '#2d3340'
    bars
      .append('rect')
      .attr('class', 'ig-upset-bar')
      .attr('data-sets', c.rows.map((r) => sets[r].name).join(' ∩ '))
      .attr('data-size', c.size)
      .attr('x', cx(i) - barW / 2)
      .attr('y', yScale(c.size))
      .attr('width', barW)
      .attr('height', barsHeight - yScale(c.size))
      .attr('fill', fill)
    if (showCounts) {
      bars
        .append('text')
        .attr('class', 'ig-upset-count')
        .styles(styles.labelSecondary)
        .style('font-size', `${labelSize}px`)
        .attr('x', cx(i))
        .attr('y', yScale(c.size) - 3)
        .attr('text-anchor', 'middle')
        .text(c.size)
    }
  })

  // the matrix: a stripe per set, a dot per set and combination, joined when a combination has several
  const matrix = svg.append('g').attr('class', 'ig-upset-matrix')
  sets.forEach((s, r) => {
    if (r % 2 === 0) {
      matrix
        .append('rect')
        .attr('x', 0)
        .attr('y', matrixTop + rowH * r)
        .attr('width', matrixLeft + matrixWidth)
        .attr('height', rowH)
        .attr('fill', '#000')
        .attr('fill-opacity', 0.05)
    }
  })
  const dot = Math.max(3, Math.min(rowH * 0.32, colW * 0.3))
  combos.forEach((c, i) => {
    sets.forEach((s, r) => {
      const on = c.rows.includes(r)
      matrix
        .append('circle')
        .attr('class', on ? 'ig-upset-dot on' : 'ig-upset-dot off')
        .attr('cx', cx(i))
        .attr('cy', cy(r))
        .attr('r', dot)
        .attr('fill', on ? '#2d3340' : '#000')
        .attr('fill-opacity', on ? 1 : 0.12)
    })
    if (c.rows.length > 1) {
      matrix
        .append('line')
        .attr('class', 'ig-upset-link')
        .attr('x1', cx(i))
        .attr('x2', cx(i))
        .attr('y1', cy(c.rows[0]))
        .attr('y2', cy(c.rows[c.rows.length - 1]))
        .attr('stroke', '#2d3340')
        .attr('stroke-width', Math.max(1.5, dot * 0.6))
    }
  })

  // the sets: the name and the size of each one
  const maxTotal = d3.max(sets, (s) => s.total) || 1
  const sizeScale = d3
    .scaleLinear()
    .domain([0, maxTotal])
    .range([0, barsRoom - 26])
  const names = svg.append('g').attr('class', 'ig-upset-sets')
  sets.forEach((s, r) => {
    names
      .append('text')
      .attr('class', 'ig-upset-name')
      .styles(styles.labelPrimary)
      .attr('x', 0)
      .attr('y', cy(r))
      .attr('dominant-baseline', 'middle')
      .text(String(s.name))
    names
      .append('rect')
      .attr('class', 'ig-upset-setbar')
      .attr('x', nameRoom)
      .attr('y', cy(r) - rowH * 0.3)
      .attr('width', sizeScale(s.total))
      .attr('height', rowH * 0.6)
      .attr('fill', colorScale(s.color))
    if (showCounts) {
      names
        .append('text')
        .styles(styles.labelSecondary)
        .style('font-size', `${labelSize}px`)
        .attr('x', nameRoom + sizeScale(s.total) + 4)
        .attr('y', cy(r))
        .attr('dominant-baseline', 'middle')
        .text(s.total)
    }
  })

  const axisTitle = mapping.element && mapping.element.value
  if (axisTitle) {
    svg
      .append('text')
      .styles(styles.axisLabel)
      .attr('x', matrixLeft)
      .attr('y', -14)
      .attr('text-anchor', 'start')
      .text(axisTitle)
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    const name = mapping.color.value || mapping.set.value
    if (name) chartLegend.addColor(name, colorScale)
    legendLayer.call(chartLegend)
  }
}
