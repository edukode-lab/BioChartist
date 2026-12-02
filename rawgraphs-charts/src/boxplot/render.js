import * as d3 from 'd3'
import { geometryId } from '../charts-utils'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import {
  drawBrackets,
  placeBrackets,
  runSignificance,
  shownPairs,
  sigNoteText,
} from '../significance/marks'
import { drawRefLine, refOptions } from '../refline'

/*
Credits:
Inspired by https://observablehq.com/@d3/box-plot
*/

// BioChartist: quartiles computed in floating point show as 31.849999999999998
const cleanNumber = (v) => (typeof v === 'number' ? Number(v.toPrecision(12)) : v)

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  let {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // charts options
    barsWidth,
    iqrMultiplier, // to compute otuliers
    dotsDiameter,
    yOrigin,
    showPoints,
    pointsJitter,
    yLog,
    yManual,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    // significance
    sigTest,
    sigLabel,
    sigShowNs,
    sigNote,
    //legend
    showLegend,
    legendWidth,
    // color
    colorScale,
    // labels
    showValues,
    whiskersDashed,
    pointsColored,
  } = visualOptions

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  // The axis titles sit outside the drawing (y above the axis, x below the names); the plot
  // gives them the room the margins do not have
  const extraTop = Math.max(0, (mapping['value'].value ? 18 : 0) - margin.top)
  const noteRoom = sigNote && sigTest !== 'none' ? 20 : 0
  const extraBottom = Math.max(0, 15 + (mapping['group'].value ? 18 : 0) + noteRoom - margin.bottom)
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom

  // add background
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
    .attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')')
    .attr('id', 'viz')

  const yScale = boxplotYScale(data, { yOrigin, yLog, yManual, yMin, yMax }).range([
    chartHeight,
    0,
  ])
  const yAxis = d3.axisLeft(yScale)
  if (yScale.base) yAxis.ticks(6, '~g')

  // BioChartist: marks outside a manual range are cut at the plot edges
  const clipId = geometryId('ig-box-clip', -margin.left, 0, chartWidth + margin.left + margin.right, chartHeight)
  svg
    .append('clipPath')
    .attr('id', clipId)
    .append('rect')
    .attr('x', -margin.left)
    .attr('y', 0)
    .attr('width', chartWidth + margin.left + margin.right)
    .attr('height', chartHeight)

  const groupsDomain = [...new Set(data.map((d) => d.group))]

  const xScale = d3
    .scalePoint()
    .rangeRound([0, chartWidth])
    .domain(groupsDomain)
    .padding(0.5)

  // BioChartist: significance of the groups, with brackets above them and room made at the top
  const sig = runSignificance(
    groupsDomain.map((name) => ({ name, values: data.filter((d) => d.group === name).map((d) => d.value) })),
    sigTest
  )
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: (i) => xScale(groupsDomain[i]),
    topOf: (i) => d3.max(data.filter((d) => d.group === groupsDomain[i]), (d) => d.value),
    yScale,
    chartHeight,
  })

  // if series is exposed, recreate the nested structure
  const nestedData = d3.rollups(
    data,
    (v) => {
      const values = v.map((d) => d.value).sort(d3.ascending)

      const min = values[0]
      const max = values[values.length - 1]
      const q1 = d3.quantile(values, 0.25)
      const q2 = d3.quantile(values, 0.5)
      const q3 = d3.quantile(values, 0.75)
      const iqr = q3 - q1 // interquartile range
      const r0 = Math.max(min, q1 - iqr * iqrMultiplier)
      const r1 = Math.min(max, q3 + iqr * iqrMultiplier)

      return {
        group: v[0].group,
        color: v[0].color,
        values: v,
        quartiles: [q1, q2, q3],
        range: [r0, r1],
        outliers: v.filter((d) => d.value < r0 || d.value > r1),
      }
    },
    (d) => d.group
  )
  // append scales
  svg
    .append('g')
    .attr('id', 'y axis')
    .call(yAxis)
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -6)
    .attr('text-anchor', 'start')
    .text(mapping['value'].value)

  svg
    .append('g')
    .attr('id', 'x axis')
    .attr('transform', 'translate(0,' + chartHeight + ')')
    .call(d3.axisBottom(xScale))
    .call((g) => {
      if (!mapping['group'].value) return
      g.append('text')
        .styles(styles.axisLabel)
        .attr('x', chartWidth / 2)
        .attr('y', 29)
        .attr('text-anchor', 'middle')
        .text(mapping['group'].value)
    })

  //append boxplots

  const boxplots = svg
    .append('g')
    .attr('id', 'boxplots')
    .attr('clip-path', yManual ? `url(#${clipId})` : null)
    .selectAll('g')
    .data(nestedData)
    .join('g')

  // add the line between quartiles
  boxplots
    .append('line')
    .attr('x1', (d) => xScale(d[1].group))
    .attr('x2', (d) => xScale(d[1].group))
    .attr('y1', (d) => yScale(d[1].range[1]))
    .attr('y2', (d) => yScale(d[1].range[0]))
    .attr('class', 'ig-whisker')
    .attr('stroke', (d) => colorScale(d[1].color))
    .attr('stroke-dasharray', whiskersDashed ? 4 : null)

  // add lines at top and bottom
  boxplots
    .append('line')
    .attr('x1', (d) => xScale(d[1].group) - barsWidth / 2)
    .attr('x2', (d) => xScale(d[1].group) + barsWidth / 2)
    .attr('y1', (d) => yScale(d[1].range[1]))
    .attr('y2', (d) => yScale(d[1].range[1]))
    .attr('class', 'ig-whisker')
    .attr('stroke', (d) => colorScale(d[1].color))

  boxplots
    .append('line')
    .attr('x1', (d) => xScale(d[1].group) - barsWidth / 2)
    .attr('x2', (d) => xScale(d[1].group) + barsWidth / 2)
    .attr('y1', (d) => yScale(d[1].range[0]))
    .attr('y2', (d) => yScale(d[1].range[0]))
    .attr('class', 'ig-whisker')
    .attr('stroke', (d) => colorScale(d[1].color))

  // add the boxes
  boxplots
    .append('rect')
    .attr('x', (d) => xScale(d[1].group) - barsWidth / 2)
    .attr('y', (d) => yScale(d[1].quartiles[2]))
    .attr('width', barsWidth)
    .attr(
      'height',
      (d) => yScale(d[1].quartiles[0]) - yScale(d[1].quartiles[2])
    )
    .attr('fill', (d) => colorScale(d[1].color))

  //add the half line
  boxplots
    .append('line')
    .attr('x1', (d) => xScale(d[1].group) - barsWidth / 2)
    .attr('y1', (d) => yScale(d[1].quartiles[1]))
    .attr('x2', (d) => xScale(d[1].group) + barsWidth / 2)
    .attr('y2', (d) => yScale(d[1].quartiles[1]))
    .attr('class', 'ig-median')
    .attr('stroke', background)

  boxplots
    .selectAll('circle')
    .data((d) => d[1].outliers)
    .join('circle')
    .attr('r', dotsDiameter / 2)
    .attr('cx', (d) => xScale(d.group))
    .attr('cy', (d) => yScale(d.value))
    .attr('fill', background)
    .attr('stroke', (d) => colorScale(d.color))

  // BioChartist: every measurement, spread sideways so equal values stay visible
  if (showPoints) {
    const spread = barsWidth * Math.max(0, Math.min(1, pointsJitter || 0))
    const random = d3.randomLcg(42)
    boxplots
      .append('g')
      .attr('class', 'ig-points')
      .selectAll('circle')
      .data((d) => (yScale.base ? d[1].values.filter((v) => v.value > 0) : d[1].values))
      .join('circle')
      .attr('r', Math.max(dotsDiameter, 1) / 2 + (pointsColored ? 1 : 0.5))
      .attr('cx', (d) => xScale(d.group) + (random() - 0.5) * spread)
      .attr('cy', (d) => yScale(d.value))
      .attr('fill', (d) => (pointsColored ? colorScale(d.color) : '#333333'))
      .attr('fill-opacity', pointsColored ? 0.9 : 0.6)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', pointsColored ? 1 : 0.5)
  }

  if (showValues && !showPoints) {
    const valuesLabels = svg
      .append('g')
      .attr('id', 'boxplots')
      .selectAll('g')
      .data(nestedData)
      .join('g')

    valuesLabels
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d[1].group) + barsWidth / 2 + 4)
      .attr('y', (d) => yScale(d[1].range[1]))
      .attr('dominant-baseline', 'middle')
      .text((d) => cleanNumber(d[1].range[1]))

    valuesLabels
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d[1].group) + barsWidth / 2 + 4)
      .attr('y', (d) => yScale(d[1].range[0]))
      .attr('dominant-baseline', 'middle')
      .text((d) => cleanNumber(d[1].range[0]))

    valuesLabels
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d[1].group) + barsWidth / 2 + 4)
      .attr('y', (d) => yScale(d[1].quartiles[1]))
      .attr('dominant-baseline', 'middle')
      .text((d) => cleanNumber(d[1].quartiles[1]))

    valuesLabels
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d[1].group) - barsWidth / 2 - 4)
      .attr('y', (d) => yScale(d[1].quartiles[0]))
      .attr('dominant-baseline', 'middle')
      .attr('text-anchor', 'end')
      .text((d) => cleanNumber(d[1].quartiles[0]))

    valuesLabels
      .append('text')
      .styles(styles.labelSecondary)
      .attr('x', (d) => xScale(d[1].group) - 4)
      .attr('y', (d) => yScale(d[1].quartiles[2]))
      .attr('dominant-baseline', 'middle')
      .attr('text-anchor', 'end')
      .text((d) => cleanNumber(d[1].quartiles[2]))
  }

  drawBrackets(svg, brackets, { sigLabel, styles })
  if (refShow) {
    drawRefLine(svg, { scale: yScale, value: refValue, label: refLabel, length: chartWidth, styles })
  }

  // BioChartist: the test named under the figure, as journals ask for it
  if (sigNote && sig.test !== 'none') {
    svg
      .append('text')
      .attr('class', 'ig-sig-note')
      .attr('data-test', sig.test)
      .attr('data-stars', sigLabel === 'p' ? '0' : '1')
      .styles(styles.labelSecondary)
      .attr('x', 0)
      .attr('y', chartHeight + margin.bottom + extraBottom - 8)
      .text(sigNoteText(sig, sigLabel))
  }

  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale)
    }

    legendLayer.call(chartLegend)
  }
}

// BioChartist: the Y scale of the box plot, from the chart options
export function boxplotYScale(data, { yOrigin, yLog, yManual, yMin, yMax } = {}) {
  const values = data.map((d) => d.value)
  const positive = values.filter((v) => v > 0)
  const log = yLog && positive.length > 0
  let domain
  if (yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax) {
    domain = [Math.min(yMin, yMax), Math.max(yMin, yMax)]
    if (log && domain[0] <= 0) domain[0] = d3.min(positive)
    if (log && domain[1] <= domain[0]) domain[1] = d3.max(positive)
  } else if (log) {
    // a little room on both sides, or the lowest whisker sits on the axis
    const [lo, hi] = d3.extent(positive)
    domain = [lo / 1.1, hi * 1.1]
  } else {
    domain = yOrigin ? [0, d3.max(values)] : d3.extent(values)
  }
  const scale = log ? d3.scaleLog() : d3.scaleLinear()
  scale.domain(domain)
  // a nice log domain jumps to whole powers of ten and wastes the plot
  return yManual || log ? scale : scale.nice()
}
