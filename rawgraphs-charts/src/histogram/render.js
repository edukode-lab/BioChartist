import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { manualRange, geometryId } from '../charts-utils'
import { drawRefLine } from '../refline'

// BioChartist: histogram of one measurement, one set of bars per group

// edges of the bins (from the first to the last) for the chosen way of setting them
function binEdges(values, [lo, hi], { binMethod, binCount, binWidth }) {
  if (binMethod === 'width' && binWidth > 0) {
    const start = Math.floor(lo / binWidth) * binWidth
    const edges = []
    for (let x = start; x < hi + binWidth * 0.999; x += binWidth) edges.push(+x.toFixed(10))
    if (edges.length < 2) edges.push(start + binWidth)
    return edges
  }
  let n = binCount > 0 ? Math.round(binCount) : d3.thresholdFreedmanDiaconis(values, lo, hi)
  if (!(n >= 1)) n = d3.thresholdSturges(values)
  n = Math.max(1, Math.min(200, n))
  // nice edges: ticks over the range, widened to cover it
  const edges = d3.ticks(lo, hi, n)
  if (edges.length < 2) return [lo, hi === lo ? lo + 1 : hi]
  const step = edges[1] - edges[0]
  while (edges[0] > lo) edges.unshift(+(edges[0] - step).toFixed(10))
  while (edges[edges.length - 1] < hi) edges.push(+(edges[edges.length - 1] + step).toFixed(10))
  return edges
}

// Gaussian kernel density with Silverman's bandwidth
function density(values) {
  const sorted = values.slice().sort(d3.ascending)
  const sd = d3.deviation(sorted) || 0
  const iqr = d3.quantile(sorted, 0.75) - d3.quantile(sorted, 0.25)
  const spread = Math.min(sd || iqr / 1.34, iqr / 1.34 || sd) || sd || 1
  const h = Math.max(1e-9, 1.06 * spread * Math.pow(sorted.length, -0.2))
  return (x) =>
    d3.sum(sorted, (v) => Math.exp(-0.5 * Math.pow((x - v) / h, 2))) /
    (sorted.length * h * Math.sqrt(2 * Math.PI))
}

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    binMethod,
    binCount,
    binWidth,
    yMeasure,
    groupLayout,
    barPadding,
    showDensity,
    curveWidth,
    showCounts,
    shape,
    polygonWidth,
    polygonOpacity,
    xManual,
    refShow,
    refValue,
    refLabel,
    xMin,
    xMax,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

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
    .attr('transform', `translate(${margin.left},${margin.top})`)
    .attr('id', 'viz')

  const numeric = data.filter((d) => Number.isFinite(+d.value) && d.value !== null && d.value !== '')
  const groups = d3.groups(numeric, (d) => d.group).map(([name, rows]) => ({
    name,
    color: rows[0].color,
    values: rows.map((d) => +d.value),
  }))
  const all = numeric.map((d) => +d.value)
  if (!all.length) return

  const manual = xManual && Number.isFinite(xMin) && Number.isFinite(xMax) && xMin !== xMax
  const range = manual ? [Math.min(xMin, xMax), Math.max(xMin, xMax)] : d3.extent(all)
  const edges = binEdges(all, range, { binMethod, binCount, binWidth })
  // the bins keep whole widths, so the last ones can reach past a range typed by hand: they stop at its
  // ends, and only the values inside them are counted
  const bins = edges
    .slice(0, -1)
    .map((x0, i) => ({ x0: manual ? Math.max(x0, range[0]) : x0, x1: manual ? Math.min(edges[i + 1], range[1]) : edges[i + 1] }))
    .filter((b) => b.x1 > b.x0)

  // per group: how many values in each bin, as count, proportion or density
  groups.forEach((g) => {
    g.n = g.values.length
    g.bars = bins.map((b, i) => {
      const last = i === bins.length - 1
      const count = g.values.filter((v) => v >= b.x0 && (v < b.x1 || (last && v <= b.x1))).length
      const value =
        yMeasure === 'proportion' ? count / g.n : yMeasure === 'density' ? count / (g.n * (b.x1 - b.x0)) : count
      return { x0: b.x0, x1: b.x1, count, value }
    })
  })

  const polygon = shape === 'polygon' || shape === 'both'
  const drawBars = shape !== 'polygon'
  // a polygon starts every group at zero, so its bars are not stacked on each other
  const layout = polygon && groupLayout === 'stacked' ? 'overlap' : groupLayout
  const stacked = layout === 'stacked' && groups.length > 1
  if (stacked) {
    bins.forEach((_, i) => {
      let base = 0
      groups.forEach((g) => {
        g.bars[i].y0 = base
        base += g.bars[i].value
        g.bars[i].y1 = base
      })
    })
  } else {
    groups.forEach((g) => g.bars.forEach((b) => ((b.y0 = 0), (b.y1 = b.value))))
  }

  // density curves, drawn in the units of the bars
  const meanWidth = (edges[edges.length - 1] - edges[0]) / bins.length
  const xs = d3.range(0, 161).map((k) => edges[0] + ((edges[edges.length - 1] - edges[0]) * k) / 160)
  if (showDensity) {
    groups.forEach((g) => {
      const pdf = g.values.length > 1 ? density(g.values) : () => 0
      const scale = yMeasure === 'count' ? g.n * meanWidth : yMeasure === 'proportion' ? meanWidth : 1
      g.curve = xs.map((x) => ({ x, y: pdf(x) * scale }))
    })
  }

  const top =
    d3.max(groups, (g) => d3.max(g.bars, (b) => b.y1)) || 1
  const curveTop = showDensity ? d3.max(groups, (g) => d3.max(g.curve, (p) => p.y)) || 0 : 0

  // the polygon closes at zero in the middle of an empty bin before the first and after the last
  const half = (b) => (b.x1 - b.x0) / 2
  const [firstBin, lastBin] = [bins[0], bins[bins.length - 1]]
  const reach = polygon && !manual ? [firstBin.x0 - half(firstBin), lastBin.x1 + half(lastBin)] : [firstBin.x0, lastBin.x1]
  const xScale = d3.scaleLinear().domain(reach).range([0, chartWidth])
  // a range typed by hand cuts the bars and the curves at its ends
  const yRange = manualRange(yManual, yMin, yMax)
  const yScale = d3.scaleLinear().domain(yRange || [0, Math.max(top, curveTop) * 1.05]).range([chartHeight, 0])
  if (yRange) yScale.clamp(true)
  else yScale.nice()

  svg.append('g').attr('id', 'y axis').call(d3.axisLeft(yScale).ticks(6))
    .append('text')
    .attr('class', 'ig-hist-ylabel')
    .attr('data-measure', yMeasure)
    .styles(styles.axisLabel)
    .attr('x', 0)
    .attr('y', -10)
    .attr('text-anchor', 'start')
    .text(yMeasure === 'proportion' ? 'Proportion' : yMeasure === 'density' ? 'Density' : 'Count')

  if (refShow) {
    drawRefLine(svg, { scale: xScale, value: refValue, label: refLabel, length: chartHeight, styles, horizontal: true })
  }

  svg.append('g').attr('id', 'x axis')
    .attr('transform', `translate(0,${chartHeight})`)
    .call(d3.axisBottom(xScale).ticks(Math.max(2, Math.min(10, Math.floor(chartWidth / 70)))))
    .append('text')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', 36)
    .attr('text-anchor', 'middle')
    .text(mapping.value.value)

  const clipId = geometryId('ig-hist-clip', -1, -1, chartWidth + 2, chartHeight + 2)
  svg.append('clipPath').attr('id', clipId).append('rect')
    .attr('x', -1).attr('y', -1).attr('width', chartWidth + 2).attr('height', chartHeight + 2)

  const layer = svg.append('g').attr('id', 'bars').attr('clip-path', `url(#${clipId})`)
  const pad = Math.max(0, barPadding)
  const slot = layout === 'dodge' ? groups.length : 1

  groups.forEach((g, gi) => {
    const color = colorScale(g.color)
    const group = layer.append('g').attr('class', 'ig-hist-group')
    ;(drawBars ? g.bars : []).forEach((b) => {
      const full = Math.max(0, xScale(b.x1) - xScale(b.x0) - pad)
      const w = full / (layout === 'dodge' ? slot : 1)
      const x = xScale(b.x0) + pad / 2 + (layout === 'dodge' ? gi * w : 0)
      const y = yScale(b.y1)
      const h = Math.max(0, yScale(b.y0) - yScale(b.y1))
      // a group with nothing in this bin draws no bar: an empty one would count as stacked
      if (h <= 0) return
      group.append('rect')
        .attr('class', 'ig-bar-mark')
        .attr('x', x)
        .attr('y', y)
        .attr('width', w)
        .attr('height', h)
        .attr('fill', color)
        // under a polygon the bars step back so the line is read
        .attr('fill-opacity', polygon ? 0.35 : null)
    })
    if (polygon) {
      const points = g.bars.map((b) => ({ x: (b.x0 + b.x1) / 2, y: b.value }))
      const ends = manual
        ? points
        : [{ x: firstBin.x0 - half(firstBin), y: 0 }, ...points, { x: lastBin.x1 + half(lastBin), y: 0 }]
      if (polygonOpacity > 0) {
        group
          .append('path')
          .attr('class', 'ig-hist-polygon-area')
          .attr(
            'd',
            d3
              .area()
              .x((p) => xScale(p.x))
              .y0(yScale(Math.max(0, yScale.domain()[0])))
              .y1((p) => yScale(p.y))(ends)
          )
          .attr('fill', color)
          .attr('fill-opacity', polygonOpacity)
      }
      group
        .append('path')
        .attr('class', 'ig-hist-polygon')
        .attr(
          'd',
          d3
            .line()
            .x((p) => xScale(p.x))
            .y((p) => yScale(p.y))(ends)
        )
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', polygonWidth)
        .attr('stroke-linejoin', 'round')
    }
    if (showDensity) {
      group.append('path')
        .attr('class', 'ig-hist-curve')
        .attr('d', d3.line().curve(d3.curveBasis).x((p) => xScale(p.x)).y((p) => yScale(p.y))(g.curve))
        .attr('fill', 'none')
        .attr('stroke', d3.color(color) ? d3.color(color).darker(0.6).formatHex() : color)
        .attr('stroke-width', curveWidth)
    }
  })

  if (showCounts) {
    const labels = svg.append('g').attr('id', 'labels')
    groups.forEach((g, gi) => {
      g.bars.forEach((b) => {
        if (!b.count) return
        const full = Math.max(0, xScale(b.x1) - xScale(b.x0) - pad)
        const w = full / (layout === 'dodge' ? slot : 1)
        // without bars the number goes over its vertex, in the middle of the bin
        const x = drawBars
          ? xScale(b.x0) + pad / 2 + (layout === 'dodge' ? gi * w : 0) + w / 2
          : xScale((b.x0 + b.x1) / 2)
        labels.append('text')
          .attr('class', 'ig-hist-count')
          .styles(styles.labelSecondary)
          .attr('x', x)
          .attr('y', yScale(b.y1) - 3)
          .attr('text-anchor', 'middle')
          .text(b.count)
      })
    })
  }

  if (showLegend && groups.length > 1) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    const name = mapping.color.value || mapping.group.value
    if (name) chartLegend.addColor(name, colorScale)
    legendLayer.call(chartLegend)
  }
}
