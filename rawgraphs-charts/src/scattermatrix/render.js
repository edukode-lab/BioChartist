import * as d3 from 'd3'
import { frame, colorLegend, toNumber } from '../statchart'
import { correlate } from '../correlation/stats'
import { polynomialFit } from '../curves'
import { density } from './stats'

// BioChartist: scatter plot matrix (every variable against every other one)

const GAP = 8

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { upper, method, diagonal, showTrend, dotsDiameter, pointsOpacity, colorScale } = visualOptions
  const names = [].concat(mapping.variables.value || []).map(String)
  const k = names.length
  const rows = data.map((d) => ({ ...d, numbers: d.values.map(toNumber) }))
  const columns = names.map((_, j) => rows.map((d) => d.numbers[j]))
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const w = Math.max(10, (chartWidth - GAP * (k - 1)) / k)
  const h = Math.max(10, (chartHeight - GAP * (k - 1)) / k)
  const domains = columns.map((values) => {
    const [a, b] = d3.extent(values.filter(Number.isFinite))
    if (a === undefined) return [0, 1]
    const room = (b - a || Math.abs(a) || 1) * 0.06
    return [a - room, b + room]
  })
  const xs = domains.map((domain) => d3.scaleLinear().domain(domain).range([0, w]))
  const ys = domains.map((domain) => d3.scaleLinear().domain(domain).range([h, 0]))
  const groups = d3.groups(rows, (d) => d.group).map(([group, list]) => ({ group, color: colorScale(list[0].color), rows: list }))
  const xTicks = Math.max(2, Math.floor(w / 45))
  const yTicks = Math.max(2, Math.floor(h / 30))

  for (let row = 0; row < k; row++) {
    for (let col = 0; col < k; col++) {
      const g = svg
        .append('g')
        .attr('class', 'ig-pairs-cell')
        .attr('transform', `translate(${col * (w + GAP)},${row * (h + GAP)})`)
      const empty = col > row && upper === 'none'
      if (!empty) {
        g.append('rect').attr('class', 'ig-pairs-frame').attr('width', w).attr('height', h).attr('fill', 'none').attr('stroke', '#c9c9c9')
      }
      if (row === col) drawDiagonal(g, row)
      else if (col > row && upper === 'r') drawCorrelation(g, row, col)
      else if (!empty) drawScatter(g, row, col)
      // ticks only at the outer edge of the matrix; the first diagonal cell has no value axis
      // unless there are scatter plots beside it (its own height is a count, not the variable)
      if (row === k - 1) {
        g.append('g').attr('class', 'ig-pairs-xaxis').attr('transform', `translate(0,${h})`).call(d3.axisBottom(xs[col]).ticks(xTicks, '~s'))
      }
      if (col === 0 && (row > 0 || upper === 'points')) {
        g.append('g').attr('class', 'ig-pairs-yaxis').call(d3.axisLeft(ys[row]).ticks(yTicks, '~s'))
      }
    }
  }

  function drawScatter(g, row, col) {
    groups.forEach((group) => {
      const usable = group.rows.filter((d) => Number.isFinite(d.numbers[col]) && Number.isFinite(d.numbers[row]))
      g.append('g')
        .attr('class', 'ig-pairs-points')
        .selectAll('circle')
        .data(usable)
        .join('circle')
        .attr('class', 'ig-pairs-point')
        .attr('cx', (d) => xs[col](d.numbers[col]))
        .attr('cy', (d) => ys[row](d.numbers[row]))
        .attr('r', Math.max(0.5, dotsDiameter / 2))
        .attr('fill', group.color)
        .attr('fill-opacity', pointsOpacity)
      if (!showTrend || usable.length < 3) return
      const points = usable.map((d) => ({ x: d.numbers[col], y: d.numbers[row] }))
      const fit = polynomialFit(points, 1)
      if (!fit) return
      let [a, b] = d3.extent(points, (p) => p.x)
      const line = d3
        .line()
        .x((x) => xs[col](x))
        .y((x) => ys[row](fit.at(x).y))
      const steps = d3.range(41).map((i) => a + ((b - a) * i) / 40)
      line.defined((x) => fit.at(x).y >= domains[row][0] && fit.at(x).y <= domains[row][1])
      g.append('path').attr('class', 'ig-pairs-trend').attr('d', line(steps)).attr('fill', 'none').attr('stroke', group.color).attr('stroke-width', 1.4)
    })
  }

  function drawDiagonal(g, j) {
    const values = columns[j].filter(Number.isFinite)
    if (diagonal !== 'name' && values.length > 1) {
      const room = h - 18
      if (diagonal === 'density') {
        const curves = groups.map((group) => {
          const own = group.rows.map((d) => d.numbers[j]).filter(Number.isFinite)
          return { color: group.color, points: density(own, domains[j], 60) }
        })
        const top = d3.max(curves, (c) => d3.max(c.points, (p) => p[1])) || 1
        curves.forEach((c) => {
          if (!c.points.length) return
          const area = d3
            .area()
            .x((p) => xs[j](p[0]))
            .y0(h)
            .y1((p) => h - (p[1] / top) * room)
          g.append('path')
            .attr('class', 'ig-pairs-density')
            .attr('d', area(c.points))
            .attr('fill', c.color)
            .attr('fill-opacity', 0.3)
            .attr('stroke', c.color)
        })
      } else {
        const thresholds = d3.ticks(domains[j][0], domains[j][1], Math.min(20, Math.max(5, d3.thresholdSturges(values))))
        const bin = d3.bin().domain(domains[j]).thresholds(thresholds)
        const stacks = bin(values).map((b) => ({ x0: b.x0, x1: b.x1, total: b.length }))
        const top = d3.max(stacks, (b) => b.total) || 1
        const under = stacks.map(() => 0)
        groups.forEach((group) => {
          const counts = bin(group.rows.map((d) => d.numbers[j]).filter(Number.isFinite))
          counts.forEach((b, i) => {
            if (!b.length) return
            const height = (b.length / top) * room
            g.append('rect')
              .attr('class', 'ig-pairs-bar')
              .attr('x', xs[j](b.x0) + 0.5)
              .attr('width', Math.max(0.5, xs[j](b.x1) - xs[j](b.x0) - 1))
              .attr('y', h - under[i] - height)
              .attr('height', height)
              .attr('fill', group.color)
              .attr('fill-opacity', 0.85)
            under[i] += height
          })
        })
      }
    }
    g.append('text')
      .attr('class', 'ig-pairs-name')
      .styles(styles.labelPrimary)
      .attr('x', w / 2)
      .attr('y', diagonal === 'name' ? h / 2 + 4 : 13)
      .attr('text-anchor', 'middle')
      .text(names[j])
  }

  function drawCorrelation(g, row, col) {
    const all = correlate(columns[col], columns[row], method)
    const lines = [{ text: format('r', all.r), color: '#222222', main: true }]
    if (groups.length > 1 && groups.length <= 8) {
      groups.forEach((group) => {
        const own = correlate(
          group.rows.map((d) => d.numbers[col]),
          group.rows.map((d) => d.numbers[row]),
          method
        )
        lines.push({ text: format(String(group.group), own.r), color: group.color })
      })
    }
    // the groups are listed only if they fit in the cell
    const shown = lines.length * 14 <= h - 4 ? lines : lines.slice(0, 1)
    shown.forEach((line, i) => {
      const text = g
        .append('text')
        .attr('class', line.main ? 'ig-pairs-r' : 'ig-pairs-group-r ig-colored')
        .styles(line.main ? styles.labelPrimary : styles.labelSecondary)
        .attr('x', w / 2)
        .attr('y', h / 2 + 4 + (i - (shown.length - 1) / 2) * 14)
        .attr('text-anchor', 'middle')
        .text(line.text)
      if (!line.main) text.style('fill', line.color)
    })
  }

  function format(name, r) {
    return `${name} = ${Number.isFinite(r) ? r.toFixed(2).replace('-', '−') : '–'}`
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
