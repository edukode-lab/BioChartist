import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { dendrogramSegments, distanceMatrix, leafOrder, linkage, zScore } from './cluster'

// BioChartist: heat map whose rows and columns are grouped by similarity, with their dendrograms

const textWidth = (text) => String(text).length * 6.2
const order = (n) => Array.from({ length: n }, (_, i) => i)

/**
 * Cluster the lines of a matrix (missing values count as 0) and return the order of the lines
 * and the dendrogram.
 */
export function clusterLines(lines, metric, method) {
  if (lines.length < 2) return { order: order(lines.length), Z: [] }
  const vectors = lines.map((l) => l.map((v) => (Number.isFinite(v) ? v : 0)))
  // Ward needs Euclidean distances
  const Z = linkage(distanceMatrix(vectors, metric), method === 'ward' && metric !== 'euclidean' ? 'average' : method)
  return { order: leafOrder(Z), Z }
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    clusterRows,
    clusterColumns,
    metric,
    method,
    standardize,
    dendrogramSize,
    showValues,
    decimals,
    cellGap,
    showLegend,
    legendWidth,
    colorScale,
  } = visualOptions

  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const rowNames = [...new Set(data.map((d) => d.row))]
  const colNames = [...new Set(data.map((d) => d.column))]
  const rowIndex = new Map(rowNames.map((r, i) => [r, i]))
  const colIndex = new Map(colNames.map((c, i) => [c, i]))
  const matrix = rowNames.map(() => colNames.map(() => null))
  data.forEach((d) => {
    if (Number.isFinite(d.color)) matrix[rowIndex.get(d.row)][colIndex.get(d.column)] = d.color
  })
  const shown = zScore(matrix, standardize)

  // the lines of the clusterings are the standardized ones, as in the usual clustermaps
  const rows = clusterRows ? clusterLines(shown, metric, method) : { order: order(rowNames.length), Z: [] }
  const cols = clusterColumns
    ? clusterLines(
        colNames.map((_, j) => shown.map((r) => r[j])),
        metric,
        method
      )
    : { order: order(colNames.length), Z: [] }

  const margin = { top: marginTop, right: marginRight, bottom: marginBottom, left: marginLeft }
  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom
  const leftDend = rows.Z.length ? dendrogramSize : 0
  const topDend = cols.Z.length ? dendrogramSize : 0
  const rowLabelRoom = (d3.max(rowNames, (r) => textWidth(r)) || 0) + 8
  const colLabelRoom = Math.min(110, (d3.max(colNames, (c) => textWidth(c)) || 0) + 8)
  const gridLeft = leftDend + (leftDend ? 6 : 0)
  const gridTop = topDend + (topDend ? 6 : 0)
  const gridWidth = Math.max(20, chartWidth - gridLeft - rowLabelRoom)
  const gridHeight = Math.max(20, chartHeight - gridTop - colLabelRoom)
  const cellW = gridWidth / colNames.length
  const cellH = gridHeight / rowNames.length

  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)
    .attr('id', 'viz')

  // a standardized matrix is painted through the same scale, stretched over its own range
  const values = shown.flat().filter(Number.isFinite)
  const [vMin, vMax] = d3.extent(values)
  const dom = colorScale.domain ? colorScale.domain() : []
  const d0 = dom[0]
  const d1 = dom[dom.length - 1]
  const paint = (v) => {
    if (standardize === 'none' || !Number.isFinite(d0) || !Number.isFinite(d1) || vMax === vMin) return colorScale(v)
    return colorScale(d0 + ((v - vMin) / (vMax - vMin)) * (d1 - d0))
  }

  const cells = svg.append('g').attr('class', 'ig-cm-cells')
  const gap = Math.max(0, Math.min(Number(cellGap) || 0, cellW / 3, cellH / 3))
  rows.order.forEach((r, y) => {
    cols.order.forEach((c, x) => {
      const v = shown[r][c]
      const g = cells.append('g').attr('class', 'ig-cm-cell').attr('data-row', rowNames[r]).attr('data-column', colNames[c])
      g.append('rect')
        .attr('x', gridLeft + x * cellW + gap / 2)
        .attr('y', gridTop + y * cellH + gap / 2)
        .attr('width', Math.max(0, cellW - gap))
        .attr('height', Math.max(0, cellH - gap))
        .attr('fill', Number.isFinite(v) ? paint(v) : '#f1f1f1')
      if (showValues && Number.isFinite(matrix[r][c]) && cellW > 18 && cellH > 10) {
        const fill = Number.isFinite(v) ? paint(v) : '#f1f1f1'
        g.append('text')
          .attr('class', 'ig-cm-value')
          .styles(styles.labelSecondary)
          .attr('x', gridLeft + (x + 0.5) * cellW)
          .attr('y', gridTop + (y + 0.5) * cellH)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'middle')
          .attr('fill', d3.lab(fill).l < 55 ? '#ffffff' : '#1b1f27')
          .text(matrix[r][c].toFixed(Math.max(0, Math.min(6, Math.round(Number(decimals)) || 0))))
      }
    })
  })

  // names: rows at the right of the grid, columns under it
  const rowLabels = svg.append('g').attr('class', 'ig-cm-row-labels')
  rows.order.forEach((r, y) => {
    rowLabels
      .append('text')
      .attr('class', 'ig-cm-row-label')
      .styles(styles.labelPrimary)
      .attr('x', gridLeft + gridWidth + 6)
      .attr('y', gridTop + (y + 0.5) * cellH)
      .attr('dominant-baseline', 'middle')
      .text(String(rowNames[r]))
  })
  const colLabels = svg.append('g').attr('class', 'ig-cm-column-labels')
  const turn = cellW < colLabelRoom * 0.4 || d3.max(colNames, (c) => textWidth(c)) > cellW - 2
  cols.order.forEach((c, x) => {
    const cx = gridLeft + (x + 0.5) * cellW
    const cy = gridTop + gridHeight + 6
    const t = colLabels
      .append('text')
      .attr('class', 'ig-cm-column-label')
      .styles(styles.labelPrimary)
      .text(String(colNames[c]))
    if (turn) t.attr('transform', `translate(${cx},${cy}) rotate(-90)`).attr('text-anchor', 'end').attr('dominant-baseline', 'middle')
    else t.attr('x', cx).attr('y', cy + 8).attr('text-anchor', 'middle')
  })

  // dendrograms: the root at the outer side, the leaves touching the grid
  const stroke = (p) => p.attr('fill', 'none').attr('stroke', '#5b6471').attr('stroke-width', 1.1)
  if (rows.Z.length) {
    const segs = dendrogramSegments(rows.Z)
    const hmax = d3.max(segs, (s) => s.h) || 1
    const X = (h) => leftDend - (h / hmax) * leftDend
    const Y = (pos) => gridTop + (pos + 0.5) * cellH
    const g = svg.append('g').attr('class', 'ig-cm-row-tree')
    segs.forEach((s) => {
      stroke(g.append('path').attr('d', `M${X(s.a.h)},${Y(s.a.pos)}H${X(s.h)}V${Y(s.b.pos)}H${X(s.b.h)}`))
    })
  }
  if (cols.Z.length) {
    const segs = dendrogramSegments(cols.Z)
    const hmax = d3.max(segs, (s) => s.h) || 1
    const Y = (h) => topDend - (h / hmax) * topDend
    const X = (pos) => gridLeft + (pos + 0.5) * cellW
    const g = svg.append('g').attr('class', 'ig-cm-column-tree')
    segs.forEach((s) => {
      stroke(g.append('path').attr('d', `M${X(s.a.pos)},${Y(s.a.h)}V${Y(s.h)}H${X(s.b.pos)}V${Y(s.b.h)}`))
    })
  }

  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)
    const chartLegend = legend().legendWidth(legendWidth)
    // a standardized matrix has its own range: the legend shows it
    const legendScale = standardize !== 'none' && colorScale.copy && dom.length === 2 && Number.isFinite(vMin) ? colorScale.copy().domain([vMin, vMax]) : colorScale
    chartLegend.addColor(standardize !== 'none' ? `${mapping.color.value} (z)` : mapping.color.value, legendScale)
    legendLayer.call(chartLegend)
  }
}
