import * as d3 from 'd3'
import { frame, sized } from '../statchart'
import { manhattanLayout, thinPoints } from './stats'

// BioChartist: Manhattan plot of an association study

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    pIsLogged,
    genomeP,
    suggestiveP,
    showThresholds,
    thinOverlaps,
    dotsDiameter,
    pointsOpacity,
    labelTop,
    oddColor,
    evenColor,
    hitColor,
    xTitle,
    yTitle,
  } = visualOptions
  const { points, chromosomes, length } = manhattanLayout(data, { logged: pIsLogged })
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)
  // a threshold of 0 or less is not drawn
  const line = (p) => (sized(p, 0) > 0 && p <= 1 ? -Math.log10(p) : null)
  const genome = line(genomeP)
  const suggestive = line(suggestiveP)

  const top = Math.max(d3.max(points, (d) => d.y) || 1, showThresholds ? genome || 0 : 0)
  const xScale = d3.scaleLinear().domain([0, length || 1]).range([0, chartWidth])
  const yScale = d3.scaleLinear().domain([0, top * 1.08]).range([chartHeight, 0])

  const pName = String(mapping.pvalue.value)
  svg
    .append('g')
    .attr('id', 'y axis')
    .call(d3.axisLeft(yScale))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -10)
    .attr('text-anchor', 'start')
    .text(yTitle || (pIsLogged ? pName : `−log10(${pName})`))

  const axis = svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`)
  axis.append('path').attr('class', 'domain').attr('d', `M0,0H${chartWidth}`).attr('stroke', '#000000').attr('fill', 'none')
  // each chromosome is named under its middle; names that would collide are skipped
  let free = 0
  chromosomes.forEach((c) => {
    const x = xScale((c.start + c.end) / 2)
    const half = (c.name.length * 6) / 2
    if (x - half < free) return
    free = x + half + 3
    const tick = axis.append('g').attr('class', 'tick').attr('transform', `translate(${x},0)`)
    tick.append('line').attr('y2', 5).attr('stroke', '#000000')
    tick.append('text').styles(styles.labelSecondary).attr('y', 17).attr('text-anchor', 'middle').text(c.name)
  })
  const x = axis
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 34)
    .attr('text-anchor', 'middle')
    .text(xTitle || 'Chromosome')
  if (!xTitle) x.attr('class', 'ig-manhattan-xlabel')

  const isHit = (d) => genome !== null && d.y >= genome - 1e-12
  // colors with a meaning of their own (neighbours apart, hits): the palette does not change them
  const layer = svg.append('g').attr('class', 'ig-manhattan-points ig-fixed-color')
  const drawn = thinOverlaps
    ? thinPoints(points, {
        xScale,
        yScale,
        keepAbove: suggestive ?? genome ?? Infinity,
        cell: Math.max(1, dotsDiameter / 4),
      })
    : points
  layer
    .selectAll('circle')
    .data(drawn)
    .join('circle')
    .attr('class', (d) => `ig-manhattan-point${isHit(d) ? ' ig-manhattan-hit' : ''}`)
    .attr('cx', (d) => xScale(d.x))
    .attr('cy', (d) => yScale(d.y))
    .attr('r', Math.max(0.5, dotsDiameter / 2))
    .attr('fill', (d) => (isHit(d) ? hitColor : d.index % 2 ? evenColor : oddColor))
    .attr('fill-opacity', pointsOpacity)

  if (showThresholds) {
    ;[
      ['genome', genome, '#444444', '6 4'],
      ['suggestive', suggestive, '#999999', '3 3'],
    ].forEach(([kind, y, color, dash]) => {
      if (y === null || yScale(y) < 0) return
      svg
        .append('line')
        .attr('class', `ig-manhattan-threshold ig-manhattan-${kind}`)
        .attr('x1', 0)
        .attr('x2', chartWidth)
        .attr('y1', yScale(y))
        .attr('y2', yScale(y))
        .attr('stroke', color)
        .attr('stroke-dasharray', dash)
    })
  }

  if (mapping.label.value) {
    // the strongest point of each peak: one name for all the markers around it
    const placed = []
    const names = svg.append('g').attr('class', 'ig-manhattan-labels')
    const wanted = Math.max(0, Math.round(sized(labelTop, 0)))
    points
      .filter((d) => isHit(d) && d.label !== undefined && d.label !== null && d.label !== '')
      .sort((a, b) => b.y - a.y)
      .some((d) => {
        if (placed.length >= wanted) return true
        const cx = xScale(d.x)
        const text = String(d.label)
        const w = text.length * 6.2
        const right = cx + 6 + w <= chartWidth
        const box = { cx, index: d.index, x: right ? cx + 6 : cx - 6 - w, y: yScale(d.y) + 3, w }
        const samePeak = placed.some((p) => p.index === d.index && Math.abs(p.cx - cx) < chartWidth * 0.025)
        const collides = placed.some((p) => box.x < p.x + p.w && p.x < box.x + w && Math.abs(box.y - p.y) < 11)
        if (samePeak || collides) return false
        placed.push(box)
        names
          .append('text')
          .attr('class', 'ig-manhattan-label')
          .styles(styles.labelSecondary)
          .attr('x', right ? cx + 6 : cx - 6)
          .attr('y', box.y)
          .attr('text-anchor', right ? 'start' : 'end')
          .text(text)
        return false
      })
  }
}
