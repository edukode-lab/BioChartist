import * as d3 from 'd3'
import { frame, axes, colorLegend, sized } from '../statchart'
import { drawTrend } from '../trendline'
import { blandAltman } from './stats'

// BioChartist: Bland-Altman plot

/** Digits that suit the spread of the differences. */
export const decimalsFor = (spread) => {
  if (!(spread > 0)) return 2
  return Math.max(0, Math.min(6, 2 - Math.floor(Math.log10(spread))))
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    differenceKind,
    limitsK,
    showIntervals,
    showZeroLine,
    showValues,
    trendLine,
    trendBand,
    trendStats,
    trendShape,
    trendSpan,
    dotsDiameter,
    pointsOpacity,
    showPointLabels,
    xTitle,
    yTitle,
    colorScale,
  } = visualOptions
  const percent = differenceKind === 'percent'
  const k = Math.abs(sized(limitsK, 1.96))
  const { points, n, bias, upper, lower, ciBias, ciLimit, sd } = blandAltman(data, { percent, k })
  const spread = n > 1
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  // room at the right for the value of each line
  const plotWidth = chartWidth - (showValues && spread ? 70 : 0)
  const reach = spread ? [lower - (showIntervals ? ciLimit : 0), upper + (showIntervals ? ciLimit : 0)] : []
  const [y0, y1] = d3.extent([...points.map((d) => d.y), ...reach, ...(showZeroLine ? [0] : [])].filter(Number.isFinite))
  const [x0, x1] = d3.extent(points, (d) => d.x)
  const pad = (a = 0, b = 1) => {
    const room = (b - a || Math.abs(a) || 1) * 0.06
    return [a - room, b + room]
  }
  const xScale = d3.scaleLinear().domain(pad(x0, x1)).range([0, plotWidth])
  const yScale = d3.scaleLinear().domain(pad(y0, y1)).range([chartHeight, 0])

  const nameA = String(mapping.methodA.value)
  const nameB = String(mapping.methodB.value)
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || `Mean of ${nameA} and ${nameB}`,
    yTitle: yTitle || (percent ? `Difference (${nameA} − ${nameB}), % of the mean` : `Difference (${nameA} − ${nameB})`),
  })
  // the default titles are tagged so the app can write them in its language
  if (!xTitle) titles.x.attr('class', 'ig-ba-xlabel').attr('data-a', nameA).attr('data-b', nameB)
  if (!yTitle) {
    titles.y
      .attr('class', 'ig-ba-ylabel')
      .attr('data-a', nameA)
      .attr('data-b', nameB)
      .attr('data-percent', percent ? 1 : 0)
  }

  const lines = spread
    ? [
        { kind: 'upper', value: upper, half: ciLimit },
        { kind: 'bias', value: bias, half: ciBias },
        { kind: 'lower', value: lower, half: ciLimit },
      ]
    : []

  if (showIntervals) {
    const bands = svg.append('g').attr('class', 'ig-ba-intervals')
    lines.forEach((l) => {
      bands
        .append('rect')
        .attr('class', 'ig-ba-interval')
        .attr('data-kind', l.kind)
        .attr('x', 0)
        .attr('width', plotWidth)
        .attr('y', yScale(l.value + l.half))
        .attr('height', Math.max(0, yScale(l.value - l.half) - yScale(l.value + l.half)))
        .attr('fill', '#808080')
        .attr('fill-opacity', 0.14)
    })
  }
  if (showZeroLine) {
    svg
      .append('line')
      .attr('class', 'ig-ba-zero')
      .attr('x1', 0)
      .attr('x2', plotWidth)
      .attr('y1', yScale(0))
      .attr('y2', yScale(0))
      .attr('stroke', '#999999')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2 3')
  }

  const dec = decimalsFor(sd)
  const values = svg.append('g').attr('class', 'ig-ba-values')
  lines.forEach((l) => {
    const y = yScale(l.value)
    svg
      .append('line')
      .attr('class', `ig-ba-line ig-ba-${l.kind}`)
      .attr('data-value', l.value)
      .attr('x1', 0)
      .attr('x2', plotWidth)
      .attr('y1', y)
      .attr('y2', y)
      .attr('stroke', l.kind === 'bias' ? '#1b1f27' : '#555555')
      .attr('stroke-width', l.kind === 'bias' ? 1.6 : 1.2)
      .attr('stroke-dasharray', l.kind === 'bias' ? null : '6 4')
    if (!showValues) return
    values
      .append('text')
      .attr('class', 'ig-ba-name')
      .attr('data-kind', l.kind)
      .attr('data-k', k)
      .styles(styles.labelSecondary)
      .attr('x', plotWidth + 6)
      .attr('y', y - 3)
      .text(l.kind === 'bias' ? 'Mean' : `${l.kind === 'upper' ? '+' : '−'}${k} SD`)
    values
      .append('text')
      .attr('class', 'ig-ba-value')
      .styles(styles.labelPrimary)
      .attr('x', plotWidth + 6)
      .attr('y', y + 11)
      .text(l.value.toFixed(dec))
  })

  const dots = svg.append('g').attr('class', 'ig-ba-dots')
  dots
    .selectAll('circle')
    .data(points)
    .join('circle')
    .attr('class', 'ig-ba-point')
    .attr('cx', (d) => xScale(d.x))
    .attr('cy', (d) => yScale(d.y))
    .attr('r', Math.max(1, dotsDiameter / 2))
    .attr('fill', (d) => colorScale(d.color))
    .attr('fill-opacity', pointsOpacity)

  if (showPointLabels && mapping.label.value) {
    dots
      .selectAll('text')
      .data(points.filter((d) => d.label !== undefined && d.label !== null && d.label !== ''))
      .join('text')
      .attr('class', 'ig-ba-label')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d.x) + dotsDiameter / 2 + 3)
      .attr('y', (d) => yScale(d.y) + 3)
      .text((d) => d.label)
  }

  // a slope in the differences means the bias changes with the size of the measurement
  if (trendLine) {
    drawTrend(svg.append('g').attr('class', 'ig-ba-trend'), [{ name: '', color: '#1b1f27', points }], {
      xScale,
      yScale,
      styles,
      band: trendBand,
      stats: trendStats,
      shape: trendShape,
      span: trendSpan,
    })
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
