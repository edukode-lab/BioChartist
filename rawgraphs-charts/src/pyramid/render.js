import * as d3 from 'd3'
import { frame, colorLegend, sized } from '../statchart'
import { ageClasses, sideOrder, countPyramid } from './stats'

// BioChartist: population pyramid

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { classWidth, measure, leftGroup, youngestTop, barPadding, showValues, xTitle, colorScale } = visualOptions
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)
  const known = data.filter((d) => d.sex !== undefined && d.sex !== null && d.sex !== '')
  const names = Array.from(new Set(known.map((d) => d.sex)))
  // every panel shares the classes, the sides and the scale, so they can be compared
  const classes = ageClasses(known.map((d) => d.age), sized(classWidth, 0))

  if (names.length !== 2 || !classes.labels.length) {
    svg
      .append('text')
      .attr('class', 'ig-pyramid-message')
      .attr('data-n', names.length)
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text(`A pyramid needs exactly two groups: this column has ${names.length}`)
    return
  }

  const sides = sideOrder(names, leftGroup)
  const percent = measure === 'percent'
  const panels = d3.groups(known, (d) => d.panel).map(([panel, rows]) => {
    const { counts, totals } = countPyramid(rows, classes, sides)
    const total = totals[0] + totals[1]
    const values = counts.map((side) => side.map((n) => (percent ? (total ? (100 * n) / total : 0) : n)))
    return { panel, values, totals, colors: sides.map((s) => (rows.find((d) => d.sex === s) || known.find((d) => d.sex === s)).color) }
  })
  const top = d3.max(panels, (p) => d3.max(p.values, (side) => d3.max(side))) || 1

  const columns = Math.max(
    1,
    d3.greatest(d3.range(1, panels.length + 1), (c) =>
      Math.min(chartWidth / c, (1.2 * chartHeight) / Math.ceil(panels.length / c))
    )
  )
  const cellW = chartWidth / columns
  const cellH = chartHeight / Math.ceil(panels.length / columns)
  const gap = Math.min(cellW * 0.3, d3.max(classes.labels, (l) => l.length) * 6.4 + 14)
  const order = youngestTop ? classes.labels : [...classes.labels].reverse()

  panels.forEach((p, index) => {
    const titled = panels.length > 1 || mapping.panel.value
    const header = (titled ? 18 : 0) + 20
    const width = cellW - (columns > 1 ? 20 : 0)
    const height = Math.max(20, cellH - header - 34)
    const half = Math.max(10, (width - gap) / 2)
    const g = svg
      .append('g')
      .attr('class', 'ig-pyramid-panel')
      .attr('transform', `translate(${(index % columns) * cellW},${Math.floor(index / columns) * cellH})`)
    if (titled) {
      g.append('text')
        .attr('class', 'ig-pyramid-title')
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .attr('x', width / 2)
        .attr('y', 13)
        .attr('text-anchor', 'middle')
        .text(p.panel)
    }
    const plot = g.append('g').attr('transform', `translate(0,${header})`)
    const band = d3
      .scaleBand()
      .domain(order)
      .range([0, height])
      .paddingInner(Math.max(0, Math.min(0.8, (sized(barPadding, 2) * order.length) / height)))
    const scales = [
      d3.scaleLinear().domain([0, top]).range([half, 0]).nice(),
      d3.scaleLinear().domain([0, top]).range([half + gap, 2 * half + gap]).nice(),
    ]

    sides.forEach((side, s) => {
      const scale = scales[s]
      const color = colorScale(p.colors[s])
      const layer = plot.append('g').attr('class', `ig-pyramid-side ig-pyramid-${s ? 'right' : 'left'}`)
      classes.labels.forEach((label, i) => {
        const value = p.values[s][i]
        if (!(value > 0)) return
        const x = Math.min(scale(0), scale(value))
        const bar = layer
          .append('rect')
          .attr('class', 'ig-bar-mark')
          .attr('x', x)
          .attr('width', Math.abs(scale(value) - scale(0)))
          .attr('y', band(label))
          .attr('height', band.bandwidth())
          .attr('fill', color)
        const text = percent ? `${value.toFixed(1)}%` : String(+value.toFixed(2))
        bar.append('title').text(`${side}, ${label}: ${text}`)
        if (showValues) {
          layer
            .append('text')
            .attr('class', 'ig-pyramid-value')
            .styles(styles.labelSecondary)
            .attr('x', scale(value) + (s ? 3 : -3))
            .attr('y', band(label) + band.bandwidth() / 2 + 3.5)
            .attr('text-anchor', s ? 'start' : 'end')
            .text(text)
        }
      })
      plot
        .append('g')
        .attr('class', 'ig-pyramid-axis')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(scale).ticks(Math.max(2, Math.floor(half / 50))))
      plot
        .append('text')
        .attr('class', 'ig-pyramid-side-name ig-colored')
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .style('fill', color)
        .attr('x', s ? half + gap : half)
        .attr('y', -7)
        .attr('text-anchor', s ? 'start' : 'end')
        .text(`${side} (n = ${+p.totals[s].toFixed(2)})`)
    })

    // the classes between both sides; some are skipped when they would overlap
    const every = Math.max(1, Math.ceil(12 / (band.step() || 12)))
    order.forEach((label, i) => {
      if (i % every) return
      plot
        .append('text')
        .attr('class', 'ig-pyramid-class')
        .styles(styles.labelSecondary)
        .attr('x', half + gap / 2)
        .attr('y', band(label) + band.bandwidth() / 2 + 3.5)
        .attr('text-anchor', 'middle')
        .text(label)
    })
    const axisTitle = plot
      .append('text')
      .styles(styles.axisLabel)
      .attr('x', half + gap / 2)
      .attr('y', height + 32)
      .attr('text-anchor', 'middle')
      .text(xTitle || (percent ? 'Percentage of the total' : 'Individuals'))
    if (!xTitle) axisTitle.attr('class', `ig-pyramid-xlabel`).attr('data-measure', percent ? 'percent' : 'count')
  })

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.sex.value, colorScale)
}
