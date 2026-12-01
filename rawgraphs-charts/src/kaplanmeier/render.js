import * as d3 from 'd3'
import { frame, axes, colorLegend } from '../statchart'
import { pText } from '../significance/marks'
import { eventValue, survivalRows, kaplanMeier, atRiskAt, logRank } from './stats'

// BioChartist: Kaplan-Meier survival curves

export const medianText = (name, curve) =>
  `${name ? `${name}: ` : ''}${curve.median === null ? 'median not reached' : `median ${curve.median}`} (${curve.events} events of ${curve.n})`

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    eventText,
    cumulative,
    showInterval,
    intervalOpacity,
    showCensored,
    showMedian,
    showRiskTable,
    showLogRank,
    showMedianText,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale,
  } = visualOptions
  const event = eventValue(
    data.map((d) => d.event),
    eventText
  )
  const groups = d3
    .groups(survivalRows(data, event), (d) => d.group)
    .map(([group, rows]) => ({
      name: group === undefined || group === null ? '' : String(group),
      color: rows[0].color,
      rows,
      curve: kaplanMeier(rows),
    }))
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const tableHeight = showRiskTable ? 24 + groups.length * 14 : 0
  const height = Math.max(40, chartHeight - tableHeight)
  const end = d3.max(groups, (g) => d3.max(g.rows, (d) => d.time)) || 1
  const xScale = d3.scaleLinear().domain([0, end]).range([0, chartWidth])
  const yScale = d3.scaleLinear().domain([0, 1.02]).range([height, 0])
  // the estimate, or what has accumulated of the event
  const value = (s) => (cumulative ? 1 - s : s)

  const timeName = String(mapping.duration.value)
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || timeName,
    yTitle: yTitle || (cumulative ? 'Cumulative proportion with the event' : 'Survival probability'),
  })
  if (!yTitle) titles.y.attr('class', 'ig-km-ylabel').attr('data-kind', cumulative ? 'events' : 'survival')

  const line = d3
    .line()
    .x((p) => xScale(p.time))
    .y((p) => yScale(value(p.survival)))
    .curve(d3.curveStepAfter)
  const area = d3
    .area()
    .x((p) => xScale(p.time))
    .y0((p) => yScale(value(p.lower)))
    .y1((p) => yScale(value(p.upper)))
    .curve(d3.curveStepAfter)

  const layer = svg.append('g').attr('id', 'groups')
  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-km-group')
    const last = d3.max(g.rows, (d) => d.time)
    const tail = g.curve.steps[g.curve.steps.length - 1]
    const points = [
      { time: 0, survival: 1, lower: 1, upper: 1 },
      ...g.curve.steps,
      { ...(tail || { survival: 1, lower: 1, upper: 1 }), time: last },
    ]
    if (showInterval) {
      one.append('path').attr('class', 'ig-km-interval').attr('d', area(points)).attr('fill', color).attr('fill-opacity', intervalOpacity)
    }
    one
      .append('path')
      .attr('class', 'ig-km-curve')
      .attr('d', line(points))
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', strokeWidth)
    if (showCensored) {
      one
        .selectAll('.ig-km-censored')
        .data(g.curve.censored)
        .join('path')
        .attr('class', 'ig-km-censored')
        .attr('d', (c) => `M${xScale(c.time)},${yScale(value(c.survival)) - 5}v10`)
        .attr('stroke', color)
        .attr('stroke-width', 1.4)
        .attr('fill', 'none')
    }
    if (showMedian && g.curve.median !== null) {
      one
        .append('path')
        .attr('class', 'ig-km-median')
        .attr('d', `M0,${yScale(0.5)}H${xScale(g.curve.median)}V${yScale(0)}`)
        .attr('stroke', color)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4 3')
        .attr('fill', 'none')
    }
  })

  // the numbers sit where the curves do not pass: low for survival, high for accumulated events
  const notes = []
  if (showMedianText) {
    groups.forEach((g) => notes.push({ cls: 'ig-km-summary ig-colored', group: g, text: medianText(g.name, g.curve) }))
  }
  const test = showLogRank ? logRank(groups.map((g) => g.rows)) : null
  if (test) {
    notes.push({ cls: 'ig-km-logrank', test, text: `Log-rank: χ² = ${test.chi2.toFixed(2)}, df = ${test.df}, ${pText(test.p)}` })
  }
  const first = cumulative ? 12 : height - 8 - (notes.length - 1) * 13
  notes.forEach((note, i) => {
    const t = svg
      .append('text')
      .attr('class', note.cls)
      .styles(styles.labelSecondary)
      .attr('x', 8)
      .attr('y', first + i * 13)
      .text(note.text)
    if (note.group) {
      const { name, curve, color } = { ...note.group }
      t.style('fill', colorScale(color))
        .attr('data-name', name)
        .attr('data-median', curve.median === null ? '' : curve.median)
        .attr('data-events', curve.events)
        .attr('data-n', curve.n)
    } else t.attr('data-chi', note.test.chi2).attr('data-df', note.test.df).attr('data-p', note.test.p)
  })

  if (showRiskTable) {
    const table = svg.append('g').attr('class', 'ig-km-risk').attr('transform', `translate(0,${height + 52})`)
    table.append('text').attr('class', 'ig-km-risk-title').styles(styles.labelSecondary).style('font-weight', 'bold').attr('x', -48).attr('y', 0).text('Number at risk')
    const ticks = xScale.ticks()
    groups.forEach((g, i) => {
      const y = 14 * (i + 1)
      const color = colorScale(g.color)
      // a stroke of the group's color marks its row; the name is in the lines above and the legend
      table
        .append('line')
        .attr('class', 'ig-km-risk-mark')
        .attr('x1', -34)
        .attr('x2', -16)
        .attr('y1', y - 3)
        .attr('y2', y - 3)
        .attr('stroke', color)
        .attr('stroke-width', 3)
      ticks.forEach((tick) => {
        table
          .append('text')
          .attr('class', 'ig-km-risk-value')
          .styles(styles.labelSecondary)
          .attr('x', xScale(tick))
          .attr('y', y)
          .attr('text-anchor', 'middle')
          .text(atRiskAt(g.rows, tick))
      })
    })
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
