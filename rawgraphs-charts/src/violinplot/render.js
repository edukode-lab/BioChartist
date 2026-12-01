import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { createYAxis } from '../charts-utils'
import {
  drawBrackets,
  placeBrackets,
  runSignificance,
  shownPairs,
  sigNoteText,
} from '../significance/marks'
import { drawRefLine, refOptions } from '../refline'

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // charts options
    padding,
    sortGroupsBy,
    binsNumber, // how many 'bins' are available
    interpolation,
    smooth,
    smoothing,
    showDots,
    dotsDiameter,
    pointsJitter,
    pointsColored,
    showQuartiles,
    //legend
    showLegend,
    legendWidth,
    // color dimension option, defined in visualOptions.js
    colorScale,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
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

  //get vertical scale
  // BioChartist: a manual range keeps several figures on the same scale
  const manual =
    yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax
  const yScale = d3
    .scaleLinear()
    .domain(
      manual
        ? [Math.min(yMin, yMax), Math.max(yMin, yMax)]
        : d3.extent(data, (d) => d.value)
    )
    .range([chartHeight, 0])
  if (!manual) yScale.nice()

  // prepare the data
  const span = yScale.domain()[1] - yScale.domain()[0]
  const nestedData = d3.rollups(
    data,
    (v) => {
      const values = v.map((e) => ({ value: e.value, color: e.color, group: e.group }))
      const numbers = values.map((e) => e.value).sort(d3.ascending)
      return {
        group: v[0].group,
        color: v[0].color,
        values,
        numbers,
        profile: smooth
          ? densityProfile(numbers, span, smoothing)
          : histogramProfile(numbers, yScale.domain(), binsNumber),
        totalValue: d3.sum(v, (d) => d.value),
      }
    },
    (d) => d.group
  )

  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a[1].totalValue, b[1].totalValue),
      valueAscending: d3.ascending(a[1].totalValue, b[1].totalValue),
      name: d3.ascending(a[0], b[0]),
    }[sortGroupsBy]
  })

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

  const groupsDomain = nestedData.map((d) => d[0])

  const xScale = d3
    .scaleBand()
    .range([0, chartWidth])
    .domain(groupsDomain)
    .padding(padding / (chartWidth / groupsDomain.length)) // convert padding from pixel to percentage @TODO: not working, check

  // BioChartist: significance of the groups, with brackets above them and room made at the top
  const sig = runSignificance(
    nestedData.map((d) => ({ name: d[0], values: d[1].numbers })),
    sigTest
  )
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: (i) => xScale(groupsDomain[i]) + xScale.bandwidth() / 2,
    topOf: (i) => d3.max(nestedData[i][1].numbers),
    yScale,
    chartHeight,
  })

  // get the max value in the bins
  const maxValue = d3.max(nestedData, (d) => d3.max(d[1].profile, (e) => e.w))

  // compute the scale used to draw shapes
  const shapeScale = d3
    .scaleLinear()
    .range([0, xScale.bandwidth()])
    .domain([-maxValue, maxValue])

  // append scales
  svg
    .append('g')
    .attr('id', 'y axis')
    .call(
      createYAxis({
        yScale,
        yTicksAuto,
        yTicksAmount,
        yTicksOuter,
        label: mapping['value'].value,
        showLabel: true,
        axisLabelStyles: styles.axisLabel,
        labelAbove: -6,
      })
    )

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

  // the first and last bins are padding that closes the shape at zero: they lie outside the
  // axis and must not be drawn past it
  svg
    .append('clipPath')
    .attr('id', 'ig-violin-clip')
    .append('rect')
    .attr('x', -margin.left)
    .attr('width', chartWidth + margin.left + margin.right)
    .attr('height', chartHeight)

  let shapes = svg
    .append('g')
    .attr('id', 'shapes')
    .attr('clip-path', 'url(#ig-violin-clip)')
    .selectAll('g')
    .data(nestedData)
    .join('g')
    .attr('id', (d) => d[0])
    .attr('transform', (d) => 'translate(' + xScale(d[0]) + ' ,0)')
    .style('fill', (d) => colorScale(d[1].color))

  shapes
    .append('path')
    .datum((d) => d[1].profile)
    .style('stroke', 'none')
    .attr(
      'd',
      d3
        .area()
        .x0((d) => shapeScale(-d.w))
        .x1((d) => shapeScale(d.w))
        .y((d) => yScale(d.y))
        .curve(smooth ? d3.curveLinear : d3[interpolation])
    )

  // BioChartist: every measurement, spread sideways inside the width of the shape at its height
  if (showDots) {
    const random = d3.randomLcg(42)
    const spread = Math.max(0, Math.min(1, pointsJitter || 0))
    shapes
      .append('g')
      .attr('class', 'ig-points')
      .selectAll('circle')
      .data((d) => d[1].values.map((e) => ({ ...e, profile: d[1].profile })))
      .join('circle')
      .attr('cy', (d) => yScale(d.value))
      .attr(
        'cx',
        (d) =>
          xScale.bandwidth() / 2 +
          (random() * 2 - 1) *
            spread *
            (shapeScale(widthAt(d.profile, d.value)) - shapeScale(0))
      )
      .attr('r', Math.max(dotsDiameter, 1) / 2 + (pointsColored ? 1 : 0.5))
      .attr('fill', (d) => (pointsColored ? colorScale(d.color) : '#333333'))
      .attr('fill-opacity', pointsColored ? 0.9 : 0.6)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', pointsColored ? 1 : 0.5)
  }

  // BioChartist: median and quartiles inside the shape (thin line = whiskers, thick = quartiles)
  if (showQuartiles) {
    shapes.each(function (d) {
      const nums = d[1].numbers
      const q1 = d3.quantileSorted(nums, 0.25)
      const med = d3.quantileSorted(nums, 0.5)
      const q3 = d3.quantileSorted(nums, 0.75)
      const iqr = q3 - q1
      const lo = d3.min(nums.filter((v) => v >= q1 - 1.5 * iqr))
      const hi = d3.max(nums.filter((v) => v <= q3 + 1.5 * iqr))
      const cx = xScale.bandwidth() / 2
      const g = d3.select(this).append('g').attr('class', 'ig-points ig-quartiles')
      const line = (a, b, width) =>
        g
          .append('line')
          .attr('x1', cx)
          .attr('x2', cx)
          .attr('y1', yScale(a))
          .attr('y2', yScale(b))
          .attr('stroke', '#333333')
          .attr('stroke-width', width)
      line(lo, hi, 1)
      line(q1, q3, 5)
      g.append('circle')
        .attr('cx', cx)
        .attr('cy', yScale(med))
        .attr('r', 3)
        .attr('fill', '#ffffff')
        .attr('stroke', 'none')
    })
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

// Width (items per bin) of each slice of the shape, from the lowest to the highest value; a
// slice with no data at the ends is dropped, and the shape is closed at zero just outside them
function histogramProfile(numbers, domain, binsNumber) {
  const bins = d3.bin().domain(domain).thresholds(binsNumber)(numbers)
  const first = bins.findIndex((b) => b.length)
  const last = bins.length - 1 - [...bins].reverse().findIndex((b) => b.length)
  const delta = bins[0].x1 - bins[0].x0
  const slices = bins.slice(Math.max(first, 0), last + 1).map((b) => ({
    y: (b.x0 + b.x1) / 2,
    w: b.length,
  }))
  slices.unshift({ y: slices[0].y - delta, w: 0 })
  slices.push({ y: slices[slices.length - 1].y + delta, w: 0 })
  return slices
}

// Gaussian kernel density estimate over the range of the data (no tails beyond it). With
// smoothing = 100 the bandwidth follows Silverman's rule of thumb; 50 is half of it, 200 twice.
function densityProfile(numbers, span, smoothing) {
  const n = numbers.length
  const sd = d3.deviation(numbers) || 0
  const iqr = d3.quantileSorted(numbers, 0.75) - d3.quantileSorted(numbers, 0.25)
  const spread = Math.min(sd, iqr / 1.34) || sd
  const silverman = spread ? 0.9 * spread * Math.pow(n, -0.2) : span / 40
  const h = Math.max(silverman * ((smoothing || 100) / 100), span / 400, 1e-9)
  let lo = numbers[0]
  let hi = numbers[n - 1]
  if (lo === hi) {
    lo -= h
    hi += h
  }
  const points = 80
  const norm = 1 / (h * Math.sqrt(2 * Math.PI))
  return d3.range(points + 1).map((i) => {
    const y = lo + ((hi - lo) * i) / points
    return { y, w: d3.sum(numbers, (x) => Math.exp(-0.5 * ((y - x) / h) ** 2)) * norm }
  })
}

// Width of a shape at a given value, interpolated between its slices
function widthAt(profile, value) {
  const i = d3.bisector((d) => d.y).left(profile, value)
  if (i <= 0) return profile[0].w
  if (i >= profile.length) return profile[profile.length - 1].w
  const a = profile[i - 1]
  const b = profile[i]
  return b.y === a.y ? a.w : a.w + ((b.w - a.w) * (value - a.y)) / (b.y - a.y)
}
