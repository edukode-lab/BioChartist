import * as d3 from 'd3'
import { frame, axes, colorLegend } from '../statchart'
import { summarize, errorOf } from '../significance/stats'
import { doseRows, fitDoseResponse, responseAt } from './stats'

// BioChartist: dose-response curves with a four parameter logistic fit

/** Three significant digits, without trailing zeros. */
export const short = (v) => String(+v.toPrecision(3))

export function fitText(name, fit, label) {
  const lead = name ? `${name}: ` : ''
  if (!fit) return `${lead}the curve could not be fitted (it needs 4 doses and a change in the response)`
  const interval = Number.isFinite(fit.lower) && Number.isFinite(fit.upper) ? ` (95% CI ${short(fit.lower)}–${short(fit.upper)})` : ''
  const outside = fit.inside ? '' : ', outside the tested doses'
  return `${lead}${label} = ${short(fit.ec50)}${interval}${outside}; Hill = ${fit.hill.toFixed(2)}; R² = ${fit.r2.toFixed(3)}`
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    pointsKind,
    fixBottom,
    bottomValue,
    fixTop,
    topValue,
    showMidpoint,
    midpointName,
    showResults,
    dotsDiameter,
    pointsOpacity,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale,
  } = visualOptions
  const rows = doseRows(data)
  const options = { bottom: fixBottom ? bottomValue : undefined, top: fixTop ? topValue : undefined }
  const groups = d3.groups(rows, (d) => d.group).map(([group, own]) => {
    const fit = fitDoseResponse(own, options)
    const byDose = d3
      .groups(own, (d) => d.dose)
      .map(([dose, list]) => {
        const s = summarize(list.map((d) => d.response))
        const error = pointsKind === 'sd' || pointsKind === 'se' ? errorOf(s, pointsKind) : NaN
        return { dose, mean: s.mean, error }
      })
    return { name: group === undefined || group === null ? '' : String(group), color: own[0].color, rows: own, byDose, fit }
  })
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  const positive = rows.map((d) => d.dose).filter((v) => v > 0)
  const [first = 0.1, last = 10] = d3.extent(positive)
  const hasZero = rows.some((d) => d.dose === 0)
  const margin = Math.pow(last / first || 10, 0.05) * 1.02
  // a dose of 0 has no place on a logarithmic axis: it gets its own column on the left
  const zeroWidth = hasZero ? 50 : 0
  const xScale = d3.scaleLog().domain([first / margin, last * margin]).range([zeroWidth, chartWidth])
  const xOf = (dose) => (dose > 0 ? xScale(dose) : 10)

  const ys = groups.flatMap((g) => [
    ...(pointsKind === 'values' ? g.rows.map((d) => d.response) : []),
    ...g.byDose.flatMap((d) => [d.mean - (d.error || 0), d.mean + (d.error || 0)]),
    ...(g.fit ? [responseAt(g.fit, first), responseAt(g.fit, last)] : []),
  ])
  const [lo = 0, hi = 1] = d3.extent(ys.filter(Number.isFinite))
  const room = (hi - lo || 1) * 0.07
  const yScale = d3.scaleLinear().domain([lo - room, hi + room]).range([chartHeight, 0])

  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || String(mapping.dose.value),
    yTitle: yTitle || String(mapping.response.value),
  })
  // powers of ten written plainly, with the unlabelled ticks between them
  svg.select('[id="x axis"]').call(d3.axisBottom(xScale).ticks(8, '~g'))
  titles.x.raise()
  // the title was centred on the logarithmic part only
  titles.x.attr('x', chartWidth / 2)
  if (hasZero) {
    // the y axis moves to the far left, before the column of the zero dose
    svg.select('[id="y axis"]').attr('transform', 'translate(0,0)')
    titles.y.attr('x', 0)
    const zero = svg.append('g').attr('class', 'ig-dose-zero')
    zero.append('line').attr('x1', 0).attr('x2', zeroWidth).attr('y1', chartHeight).attr('y2', chartHeight).attr('stroke', '#000000')
    zero.append('line').attr('x1', 10).attr('x2', 10).attr('y1', chartHeight).attr('y2', chartHeight + 6).attr('stroke', '#000000')
    zero.append('text').styles(styles.labelSecondary).attr('x', 10).attr('y', chartHeight + 18).attr('text-anchor', 'middle').text('0')
    zero
      .append('path')
      .attr('d', `M${zeroWidth - 9},${chartHeight + 5}l4,-10M${zeroWidth - 4},${chartHeight + 5}l4,-10`)
      .attr('stroke', '#000000')
      .attr('fill', 'none')
  }

  const doses = d3.range(121).map((i) => first * Math.pow(last / first, i / 120))
  const line = d3
    .line()
    .x((p) => xScale(p.dose))
    .y((p) => yScale(p.y))
  const layer = svg.append('g').attr('id', 'groups')
  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-dose-group')
    if (g.fit) {
      one
        .append('path')
        .attr('class', 'ig-dose-curve')
        .attr('d', line(doses.map((dose) => ({ dose, y: responseAt(g.fit, dose) }))))
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', strokeWidth)
      if (showMidpoint && g.fit.inside) {
        const x = xScale(g.fit.ec50)
        const y = yScale(responseAt(g.fit, g.fit.ec50))
        one
          .append('path')
          .attr('class', 'ig-dose-midpoint')
          .attr('d', `M${zeroWidth},${y}H${x}V${chartHeight}`)
          .attr('stroke', color)
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '4 3')
          .attr('fill', 'none')
      }
    }
    const marks = pointsKind === 'values' ? g.rows.map((d) => ({ dose: d.dose, mean: d.response, error: NaN })) : g.byDose
    marks.forEach((m) => {
      const x = xOf(m.dose)
      if (Number.isFinite(m.error)) {
        one
          .append('path')
          .attr('class', 'ig-dose-error')
          .attr(
            'd',
            `M${x},${yScale(m.mean - m.error)}V${yScale(m.mean + m.error)}M${x - 4},${yScale(m.mean - m.error)}h8M${x - 4},${yScale(m.mean + m.error)}h8`
          )
          .attr('stroke', color)
          .attr('stroke-width', 1.3)
          .attr('fill', 'none')
      }
      one
        .append('circle')
        .attr('class', 'ig-dose-point')
        .attr('cx', x)
        .attr('cy', yScale(m.mean))
        .attr('r', Math.max(1, dotsDiameter / 2))
        .attr('fill', color)
        .attr('fill-opacity', pointsOpacity)
    })
  })

  if (showResults) {
    const label = midpointName || 'EC50'
    groups.forEach((g, i) => {
      const t = svg
        .append('text')
        .attr('class', 'ig-dose-result ig-colored')
        .styles(styles.labelSecondary)
        .style('fill', colorScale(g.color))
        .attr('x', 0)
        .attr('y', chartHeight + 52 + i * 13)
        .attr('data-name', g.name)
        .attr('data-label', label)
        .text(fitText(g.name, g.fit, label))
      if (!g.fit) return
      ;['ec50', 'lower', 'upper', 'hill', 'r2'].forEach((k) => t.attr(`data-${k}`, g.fit[k]))
      t.attr('data-inside', g.fit.inside ? 1 : 0)
    })
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
