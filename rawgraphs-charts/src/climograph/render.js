import * as d3 from 'd3'
import { frame, sized } from '../statchart'
import { monthlyClimate, toTemperatureScale, fromTemperatureScale } from './stats'

// BioChartist: climate diagram (Walter-Lieth, or bars and line)

const INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const SIDE = 38

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { kind, startMonth, showSummary, temperatureColor, precipitationColor } = visualOptions
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)
  const first = (((Math.round(sized(startMonth, 1)) - 1) % 12) + 12) % 12

  const panels = d3
    .groups(data, (d) => d.group)
    .map(([group, rows]) => {
      const climate = monthlyClimate(rows)
      const months = d3.range(12).map((i) => climate.months[(first + i) % 12])
      return { group, ...climate, months }
    })
    .filter((p) => p.months.some((m) => Number.isFinite(m.temperature) || Number.isFinite(m.precipitation)))
  if (!panels.length) {
    svg
      .append('text')
      .attr('class', 'ig-climate-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('No months found: use numbers from 1 to 12, month names or dates')
    return
  }

  const columns = Math.max(
    1,
    d3.greatest(d3.range(1, panels.length + 1), (c) =>
      Math.min(chartWidth / c, (1.2 * chartHeight) / Math.ceil(panels.length / c))
    )
  )
  const cellW = chartWidth / columns
  const cellH = chartHeight / Math.ceil(panels.length / columns)
  const walter = kind !== 'bars'

  // every panel shares its scales, so places can be compared
  const temperatures = panels.flatMap((p) => p.months.map((m) => m.temperature)).filter(Number.isFinite)
  const rains = panels.flatMap((p) => p.months.map((m) => m.precipitation)).filter(Number.isFinite)
  const low = Math.min(0, Math.floor((d3.min(temperatures) || 0) / 10) * 10)
  const walterTop = Math.max(40, Math.ceil((Math.max(d3.max(temperatures) || 0, toTemperatureScale(d3.max(rains) || 0)) + 2) / 10) * 10)

  panels.forEach((panel, index) => {
    const g = svg
      .append('g')
      .attr('class', 'ig-climate-panel')
      .attr('transform', `translate(${(index % columns) * cellW},${Math.floor(index / columns) * cellH})`)
    const title = panels.length > 1 || mapping.group.value ? String(panel.group) : ''
    const header = (title ? 18 : 0) + (showSummary ? 16 : 0) + 18
    const width = Math.max(40, cellW - 2 * SIDE - 10)
    const height = Math.max(40, cellH - header - 28)
    if (title) {
      g.append('text')
        .attr('class', 'ig-climate-title')
        .styles(styles.labelPrimary)
        .style('font-weight', 'bold')
        .attr('x', SIDE + width / 2)
        .attr('y', 13)
        .attr('text-anchor', 'middle')
        .text(title)
    }
    if (showSummary && panel.complete) {
      g.append('text')
        .attr('class', 'ig-climate-summary')
        .attr('data-t', panel.meanTemperature)
        .attr('data-p', panel.totalPrecipitation)
        .attr('data-years', panel.years)
        .styles(styles.labelSecondary)
        .attr('x', SIDE + width / 2)
        .attr('y', (title ? 18 : 0) + 12)
        .attr('text-anchor', 'middle')
        .text(`${panel.meanTemperature.toFixed(1)} °C · ${Math.round(panel.totalPrecipitation)} mm`)
    }
    const plot = g.append('g').attr('transform', `translate(${SIDE},${header})`)
    const x = (i) => ((i + 0.5) * width) / 12

    const temperatureScale = walter
      ? d3.scaleLinear().domain([low, walterTop]).range([height, 0])
      : d3
          .scaleLinear()
          .domain([low, Math.max(10, d3.max(temperatures) || 0)])
          .range([height, 0])
          .nice()
    const rainScale = walter
      ? (mm) => temperatureScale(toTemperatureScale(mm))
      : d3
          .scaleLinear()
          .domain([0, Math.max(10, d3.max(rains) || 0)])
          .range([height, 0])
          .nice()

    if (!walter) {
      plot
        .append('g')
        .attr('class', 'ig-climate-bars ig-fixed-color')
        .selectAll('rect')
        .data(panel.months.map((m, i) => ({ ...m, i })).filter((m) => Number.isFinite(m.precipitation)))
        .join('rect')
        .attr('class', 'ig-climate-bar')
        .attr('x', (m) => x(m.i) - width / 30)
        .attr('width', width / 15)
        .attr('y', (m) => rainScale(m.precipitation))
        .attr('height', (m) => height - rainScale(m.precipitation))
        .attr('fill', precipitationColor)
        .attr('fill-opacity', 0.75)
    }

    // left axis: temperature; right axis: precipitation
    const leftValues = walter ? d3.range(low, Math.min(walterTop, 50) + 1, 10) : temperatureScale.ticks(6)
    const left = plot.append('g').attr('class', 'ig-climate-taxis').call(d3.axisLeft(temperatureScale).tickValues(leftValues))
    left.select('.domain').attr('d', `M0,0V${height}`)
    const rightAxis = walter
      ? d3
          .axisRight(temperatureScale)
          .tickValues(d3.range(0, walterTop + 1, 10))
          .tickFormat((t) => fromTemperatureScale(t))
      : d3.axisRight(rainScale).ticks(6)
    plot.append('g').attr('class', 'ig-climate-paxis').attr('transform', `translate(${width},0)`).call(rightAxis)
    ;[
      ['°C', -4, 'end', temperatureColor],
      ['mm', width + 4, 'start', precipitationColor],
    ].forEach(([text, at, anchor, color]) => {
      plot
        .append('text')
        .attr('class', 'ig-climate-unit ig-colored')
        .styles(styles.axisLabel)
        .style('fill', color)
        .attr('x', at)
        .attr('y', -8)
        .attr('text-anchor', anchor)
        .text(text)
    })
    const bottom = plot.append('g').attr('class', 'ig-climate-months').attr('transform', `translate(0,${height})`)
    bottom.append('path').attr('d', `M0,0H${width}`).attr('stroke', '#000000').attr('fill', 'none')
    if (low < 0) {
      plot
        .append('line')
        .attr('class', 'ig-climate-zero')
        .attr('x2', width)
        .attr('y1', temperatureScale(0))
        .attr('y2', temperatureScale(0))
        .attr('stroke', '#999999')
        .attr('stroke-dasharray', '4 3')
    }
    panel.months.forEach((m, i) => {
      bottom
        .append('text')
        .attr('class', 'ig-climate-month')
        .attr('data-month', m.month - 1)
        .styles(styles.labelSecondary)
        .attr('x', x(i))
        .attr('y', 15)
        .attr('text-anchor', 'middle')
        .text(INITIALS[m.month - 1])
    })

    // the curves reach the edges: half way between the last month and the first one
    const series = (key) => {
      const values = panel.months.map((m) => m[key])
      const edge = (values[0] + values[11]) / 2
      return [
        { at: 0, v: edge },
        ...values.map((v, i) => ({ at: x(i), v })),
        { at: width, v: edge },
      ]
    }
    const temperature = series('temperature')
    const rain = series('precipitation')

    if (walter) {
      // vertical strokes between the curves: lines where it rains more than twice the
      // temperature (wet), dots where it rains less (dry), solid above 100 mm
      const wet = []
      const dry = []
      const flood = []
      const steps = Math.max(24, Math.round(width / 4))
      const interpolate = (list, at) => {
        const j = Math.max(1, list.findIndex((p) => p.at >= at))
        const [a, b] = [list[j - 1], list[j]]
        return a.v + ((b.v - a.v) * (at - a.at)) / (b.at - a.at || 1)
      }
      d3.range(steps + 1).forEach((s) => {
        const at = (width * s) / steps
        const t = interpolate(temperature, at)
        const mm = interpolate(rain, at)
        if (!Number.isFinite(t) || !Number.isFinite(mm)) {
          flood.push({ at, v: NaN })
          return
        }
        const p = toTemperatureScale(mm)
        if (p > t) wet.push({ at, from: t, to: Math.max(t, Math.min(p, 50)) })
        else if (t > p) dry.push({ at, from: p, to: t })
        flood.push({ at, v: Math.max(50, p) })
      })
      const areas = plot.append('g').attr('class', 'ig-climate-seasons ig-fixed-color')
      const strokes = (list, cls, color, dash) =>
        areas
          .selectAll(`line.${cls}`)
          .data(list.filter((d) => d.to > d.from))
          .join('line')
          .attr('class', cls)
          .attr('x1', (d) => d.at)
          .attr('x2', (d) => d.at)
          .attr('y1', (d) => temperatureScale(d.from))
          .attr('y2', (d) => temperatureScale(d.to))
          .attr('stroke', color)
          .attr('stroke-width', dash ? 1.6 : 1)
          .attr('stroke-dasharray', dash)
      strokes(wet, 'ig-climate-wet', precipitationColor, null)
      strokes(dry, 'ig-climate-dry', temperatureColor, '1.6 3')
      if (flood.some((d) => d.v > 50)) {
        areas
          .append('path')
          .attr('class', 'ig-climate-flood')
          .attr(
            'd',
            d3
              .area()
              .defined((d) => Number.isFinite(d.v))
              .x((d) => d.at)
              .y0(temperatureScale(50))
              .y1((d) => temperatureScale(d.v))(flood)
          )
          .attr('fill', precipitationColor)
      }
    }

    const draw = (list, y, cls, color) =>
      plot
        .append('path')
        .attr('class', `${cls} ig-fixed-color`)
        .attr(
          'd',
          d3
            .line()
            .defined((d) => Number.isFinite(d.v))
            .x((d) => d.at)
            .y((d) => y(d.v))(list)
        )
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 2)
    if (walter) draw(rain, rainScale, 'ig-climate-rain', precipitationColor)
    draw(walter ? temperature : temperature.slice(1, -1), temperatureScale, 'ig-climate-temperature', temperatureColor)
  })
}
