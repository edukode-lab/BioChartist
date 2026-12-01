import * as d3 from 'd3'
import { frame, sized, toNumber } from '../statchart'
import { circularStats } from '../circular'
import { pText } from '../significance/marks'
import { toDegrees, classLimits, countSectors } from './stats'

// BioChartist: rose diagram (circular histogram) with the mean direction

const RAD = Math.PI / 180
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const meanText = (degrees, unit) => {
  if (unit === 'hours') {
    const minutes = Math.round(degrees * 4) % 1440
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  }
  if (unit === 'months') return MONTH_NAMES[Math.floor(degrees / 30) % 12]
  return `${Math.round(degrees) % 360}°`
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { unit, axial, sectors, measure, areaScale, showMean, classes, limits, showTest, sectorColor, lowColor, highColor } =
    visualOptions
  const mirrored = axial && unit === 'degrees'
  const count = unit === 'months' ? 12 : Math.max(4, Math.min(72, Math.round(sized(sectors, 16))))
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const withMagnitude = !!(mapping.magnitude && mapping.magnitude.value)
  const rows = data
    .map((d) => ({ ...d, degrees: toDegrees(d.direction, unit), value: toNumber(d.magnitude) }))
    .filter((d) => Number.isFinite(d.degrees) && (!withMagnitude || Number.isFinite(d.value)))
  if (!rows.length) {
    svg
      .append('text')
      .attr('class', 'ig-rose-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('No direction, hour or month found in that column')
    return
  }

  const cuts = withMagnitude ? classLimits(rows.map((d) => d.value), limits, Math.round(sized(classes, 4))) : []
  const levels = cuts.length + 1
  rows.forEach((d) => (d.level = withMagnitude ? d3.bisectRight(cuts, d.value) : 0))
  const shade = d3.interpolateLab(lowColor, highColor)
  const color = (level) => (withMagnitude ? shade(levels > 1 ? level / (levels - 1) : 1) : sectorColor)

  const panels = d3.groups(rows, (d) => d.group).map(([group, list]) => {
    const counts = countSectors(list, { sectors: count, classes: levels, centered: unit === 'degrees', axial: mirrored })
    const per = measure === 'percent' ? 100 / list.length : 1
    const values = counts.map((c) => c.map((v) => v * per))
    return { group, list, values }
  })
  const top = d3.max(panels, (p) => d3.max(p.values, (v) => d3.sum(v))) || 1
  const ticks = d3.scaleLinear().domain([0, top]).nice(4).ticks(4).filter((t) => t > 0)
  const limit = Math.max(top, ticks[ticks.length - 1] || top)

  const legendHeight = withMagnitude ? 36 : 0
  const columns = Math.max(
    1,
    d3.greatest(d3.range(1, panels.length + 1), (c) =>
      Math.min(chartWidth / c, (chartHeight - legendHeight) / Math.ceil(panels.length / c))
    )
  )
  const cellW = chartWidth / columns
  const cellH = (chartHeight - legendHeight) / Math.ceil(panels.length / columns)
  const header = panels.length > 1 ? 18 : 0
  const footer = showTest ? 20 : 0
  const radius = Math.max(10, Math.min(cellW / 2 - 28, (cellH - header - footer) / 2 - 18))
  const scale = (v) => (areaScale ? Math.sqrt(v / limit) : v / limit) * radius
  const at = (degrees, r) => [r * Math.sin(degrees * RAD), -r * Math.cos(degrees * RAD)]
  const width = 360 / count
  const start = unit === 'degrees' ? -width / 2 : 0
  const arc = d3.arc()

  panels.forEach((panel, index) => {
    const cx = (index % columns) * cellW + cellW / 2
    const cy = Math.floor(index / columns) * cellH + header + (cellH - header - footer) / 2
    const g = svg.append('g').attr('class', 'ig-rose-panel').attr('transform', `translate(${cx},${cy})`)
    if (header) {
      g.append('text')
        .attr('class', 'ig-rose-title')
        .styles(styles.labelPrimary)
        .attr('y', -radius - 24)
        .attr('text-anchor', 'middle')
        .text(panel.group)
    }
    const rings = g.append('g').attr('class', 'ig-rose-rings').attr('fill', 'none').attr('stroke', '#d5d9de')
    ticks.forEach((t) => rings.append('circle').attr('r', scale(t)))
    const spokes = unit === 'months' ? 12 : 8
    d3.range(spokes).forEach((i) => {
      const [x, y] = at((i * 360) / spokes, radius)
      rings.append('line').attr('x2', x).attr('y2', y)
    })

    const bars = g.append('g').attr('class', `ig-rose-sectors${withMagnitude ? ' ig-fixed-color' : ''}`)
    panel.values.forEach((stack, i) => {
      let under = 0
      stack.forEach((v, level) => {
        if (v > 0) {
          bars
            .append('path')
            .attr('class', 'ig-rose-sector')
            .attr(
              'd',
              arc({
                innerRadius: scale(under),
                outerRadius: scale(under + v),
                startAngle: (start + i * width + width * 0.04) * RAD,
                endAngle: (start + (i + 1) * width - width * 0.04) * RAD,
              })
            )
            .attr('fill', color(level))
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 0.5)
        }
        under += v
      })
    })

    ticks.forEach((t) => {
      const [x, y] = at(unit === 'months' ? 15 : width, scale(t))
      g.append('text')
        .attr('class', 'ig-rose-tick')
        .styles(styles.labelSecondary)
        .attr('x', x + 2)
        .attr('y', y)
        .text(measure === 'percent' ? `${t}%` : t)
    })

    const names =
      unit === 'months'
        ? MONTH_NAMES.map((name, i) => ({ name, degrees: i * 30 + 15, month: i }))
        : unit === 'hours'
        ? d3.range(8).map((i) => ({ name: `${i * 3} h`, degrees: i * 45 }))
        : COMPASS.map((name, i) => ({ name, degrees: i * 45, compass: name }))
    names.forEach((n) => {
      const [x, y] = at(n.degrees, radius + 11)
      const text = g
        .append('text')
        .attr('class', 'ig-rose-name')
        .styles(styles.labelSecondary)
        .attr('x', x)
        .attr('y', y + 4)
        .attr('text-anchor', Math.abs(x) < 4 ? 'middle' : x > 0 ? 'start' : 'end')
        .text(n.name)
      if (n.compass) text.attr('data-compass', n.compass)
      if (n.month !== undefined) text.attr('data-month', n.month)
    })

    const stats = circularStats(
      panel.list.map((d) => d.degrees * RAD),
      mirrored
    )
    const mean = stats.mean / RAD
    // the arrow is as long as r: the whole radius means every value in the same direction
    if (showMean && stats.r > 1e-6) {
      const ends = mirrored ? [mean, mean + 180] : [mean]
      ends.forEach((degrees) => {
        const [x, y] = at(degrees, stats.r * radius)
        const head = [at(degrees, stats.r * radius + 7), at(degrees - 90, 4), at(degrees + 90, 4)]
        const arrow = g.append('g').attr('class', 'ig-rose-mean ig-fixed-color')
        arrow.append('line').attr('x2', x).attr('y2', y).attr('stroke', '#E4694B').attr('stroke-width', 2.5)
        arrow
          .append('path')
          .attr('d', `M${head[0]}L${x + head[1][0]},${y + head[1][1]}L${x + head[2][0]},${y + head[2][1]}Z`)
          .attr('fill', '#E4694B')
      })
    }
    if (showTest) {
      const text = meanText(mean, unit)
      g.append('text')
        .attr('class', 'ig-rose-stats')
        .attr('data-n', stats.n)
        .attr('data-mean', text)
        .attr('data-unit', unit)
        .attr('data-r', stats.r)
        .attr('data-p', stats.p)
        .styles(styles.labelSecondary)
        .attr('y', radius + 32)
        .attr('text-anchor', 'middle')
        .text(`n = ${stats.n} · mean ${text} · r = ${stats.r.toFixed(2)} · Rayleigh ${pText(stats.p)}`)
    }
  })

  if (withMagnitude) {
    const key = svg.append('g').attr('class', 'ig-rose-key ig-fixed-color').attr('transform', `translate(0,${chartHeight - 14})`)
    const name = String(mapping.magnitude.value)
    key.append('text').styles(styles.axisLabel).attr('y', -8).text(name)
    let x = 0
    d3.range(levels).forEach((level) => {
      const label = !cuts.length
        ? name
        : level === 0
        ? `< ${cuts[0]}`
        : level === cuts.length
        ? `≥ ${cuts[level - 1]}`
        : `${cuts[level - 1]} – ${cuts[level]}`
      key.append('rect').attr('class', 'ig-rose-swatch').attr('x', x).attr('width', 11).attr('height', 11).attr('fill', color(level))
      key.append('text').attr('class', 'ig-rose-class').styles(styles.labelSecondary).attr('x', x + 15).attr('y', 10).text(label)
      x += label.length * 6.4 + 32
    })
  }
}
