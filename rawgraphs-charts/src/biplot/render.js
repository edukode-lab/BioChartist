import * as d3 from 'd3'
import { frame, axes, colorLegend, sized } from '../statchart'
import { confidenceEllipse, ellipsePoints } from '../ordination/stats'
import { drawArrows } from '../arrows'
import { pca } from './stats'

// BioChartist: biplot of a principal component analysis, with its scree plot

const SCREE_WIDTH = 150

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    scaleVariables,
    xComponent,
    yComponent,
    showArrows,
    arrowLength,
    showArrowLabels,
    ellipseKind,
    ellipseOpacity,
    showScree,
    dotsDiameter,
    pointsOpacity,
    showPointLabels,
    colorScale,
  } = visualOptions
  const names = [].concat(mapping.variables.value || []).map(String)
  const result = pca(data, names, { scale: scaleVariables })
  const { svg, chartWidth, chartHeight } = frame(svgNode, visualOptions)

  if (!result) {
    svg
      .append('text')
      .attr('class', 'ig-biplot-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('A biplot needs at least 2 numeric variables that vary and 3 rows')
    return
  }

  const count = result.names.length
  const pick = (v, fallback) => Math.max(0, Math.min(count - 1, Math.round(sized(v, fallback)) - 1))
  const ix = pick(xComponent, 1)
  const iy = pick(yComponent, 2)
  const title = (k) => `PC${k + 1} (${(result.explained[k] * 100).toFixed(1)}%)`

  const plotWidth = Math.max(60, chartWidth - (showScree ? SCREE_WIDTH + 40 : 0))
  const points = result.rows.map((d, i) => ({ ...d, x: result.scores[i][ix], y: result.scores[i][iy] }))
  const withEllipse = ellipseKind === 'data' || ellipseKind === 'mean'
  const groups = d3.groups(points, (d) => d.group).map(([group, rows]) => {
    const e = withEllipse ? confidenceEllipse(rows, 0.95, ellipseKind) : null
    return { group, color: rows[0].color, rows, outline: e ? ellipsePoints(e) : null }
  })

  const xs = [0, ...points.map((d) => d.x), ...groups.flatMap((g) => (g.outline || []).map((q) => q.x))]
  const ys = [0, ...points.map((d) => d.y), ...groups.flatMap((g) => (g.outline || []).map((q) => q.y))]
  const pad = ([a, b]) => {
    const room = (b - a || 1) * 0.08
    return [a - room, b + room]
  }
  const xDomain = pad(d3.extent(xs))
  const yDomain = pad(d3.extent(ys))
  const xScale = d3.scaleLinear().domain(xDomain).range([0, plotWidth])
  const yScale = d3.scaleLinear().domain(yDomain).range([chartHeight, 0])
  axes(svg, { xScale, yScale, styles, xTitle: title(ix), yTitle: title(iy) })

  const zero = svg.append('g').attr('class', 'ig-biplot-zero').attr('stroke', '#999999').attr('stroke-dasharray', '4 3')
  zero.append('line').attr('x1', xScale(0)).attr('x2', xScale(0)).attr('y1', 0).attr('y2', chartHeight)
  zero.append('line').attr('x1', 0).attr('x2', plotWidth).attr('y1', yScale(0)).attr('y2', yScale(0))

  const outline = d3
    .line()
    .x((q) => xScale(q.x))
    .y((q) => yScale(q.y))
    .curve(d3.curveLinearClosed)
  const layer = svg.append('g').attr('id', 'groups')
  groups.forEach((g) => {
    const color = colorScale(g.color)
    const one = layer.append('g').attr('class', 'ig-biplot-group')
    if (g.outline) {
      one
        .append('path')
        .attr('class', 'ig-biplot-ellipse')
        .attr('d', outline(g.outline))
        .attr('fill', color)
        .attr('fill-opacity', ellipseOpacity)
        .attr('stroke', color)
        .attr('stroke-width', 1.3)
    }
    one
      .selectAll('circle')
      .data(g.rows)
      .join('circle')
      .attr('class', 'ig-biplot-point')
      .attr('cx', (d) => xScale(d.x))
      .attr('cy', (d) => yScale(d.y))
      .attr('r', Math.max(1, dotsDiameter / 2))
      .attr('fill', color)
      .attr('fill-opacity', pointsOpacity)
    if (showPointLabels && mapping.label.value) {
      one
        .selectAll('text')
        .data(g.rows.filter((d) => d.label !== undefined && d.label !== null && d.label !== ''))
        .join('text')
        .attr('class', 'ig-biplot-label')
        .styles(styles.labelSecondary)
        .attr('x', (d) => xScale(d.x) + dotsDiameter / 2 + 3)
        .attr('y', (d) => yScale(d.y) + 3)
        .text((d) => d.label)
    }
  })

  if (showArrows) {
    // the loadings, scaled by the spread of their component, then stretched to fill the plot
    const tips = result.names.map((name, j) => ({
      name,
      x: result.loadings[ix][j] * Math.sqrt(result.values[ix]),
      y: result.loadings[iy][j] * Math.sqrt(result.values[iy]),
    }))
    drawArrows(svg, tips, {
      xScale,
      yScale,
      xDomain,
      yDomain,
      length: arrowLength,
      labels: showArrowLabels,
      styles,
      prefix: 'ig-biplot',
    })
  }

  if (showScree) {
    const shown = result.explained.slice(0, 8)
    const scree = svg.append('g').attr('class', 'ig-biplot-scree').attr('transform', `translate(${plotWidth + 40},0)`)
    const band = d3.scaleBand().domain(shown.map((_, k) => k)).range([0, SCREE_WIDTH]).padding(0.18)
    const height = Math.min(chartHeight, 220)
    const y = d3.scaleLinear().domain([0, 100]).range([chartHeight, chartHeight - height + 24])
    scree.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(band).tickFormat((k) => k + 1))
    scree
      .append('text')
      .attr('class', 'ig-biplot-scree-title')
      .styles(styles.axisLabel)
      .attr('x', SCREE_WIDTH / 2)
      .attr('y', chartHeight - height + 8)
      .attr('text-anchor', 'middle')
      .text('Variance explained (%)')
    scree
      .append('text')
      .attr('class', 'ig-biplot-scree-axis')
      .styles(styles.labelSecondary)
      .attr('x', SCREE_WIDTH / 2)
      .attr('y', chartHeight + 34)
      .attr('text-anchor', 'middle')
      .text('Component')
    shown.forEach((share, k) => {
      const percent = share * 100
      scree
        .append('rect')
        .attr('class', 'ig-biplot-bar')
        .attr('x', band(k))
        .attr('width', band.bandwidth())
        .attr('y', y(percent))
        .attr('height', chartHeight - y(percent))
        // the two components in the plot are darker
        .attr('fill', k === ix || k === iy ? '#4d565f' : '#b8c0c7')
      if (band.step() >= 24) {
        scree
          .append('text')
          .attr('class', 'ig-biplot-share')
          .styles(styles.labelSecondary)
          .attr('x', band(k) + band.bandwidth() / 2)
          .attr('y', y(percent) - 4)
          .attr('text-anchor', 'middle')
          .text(percent.toFixed(0))
      }
    })
  }

  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale)
}
