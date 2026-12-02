import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import * as d3Gridding from 'd3-gridding'
import '../d3-styles'
import { createXAxis, createYAxis, hideOverlappingLabels, manualRange } from '../charts-utils'
import { drawRefLine, refOptions } from '../refline'
import { bandHalf, drawTrend, movingAverage } from '../trendline'

// width of a text in the label font, to leave room for it before drawing
function textWidth(text, font = '10px sans-serif') {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = font
    return ctx.measureText(String(text)).width
  } catch (e) {
    return String(text).length * 5.5
  }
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
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    interpolation,
    strokeWidth = 1,
    smoothing = 0,
    showPoints,
    dotsDiameter,
    yOrigin,
    yManual,
    trendKind,
    trendWindow,
    trendBand,
    trendStats,
    trendSpan,
    yLog,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    // ticks options
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    // series options
    columnsNumber,
    useSameScale, // @TODO: add
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    // labels options
    showLabels,
    labelsPosition,
    labelsInSeriesColor,
    hideOverlappingLabels: hideOverlaps = true,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  // create nest structure
  const nestedData = d3.rollups(
    data,
    (v) => v.sort((a, b) => d3.ascending(a.x, b.x)),
    (d) => d.series,
    (d) => d.lines
  )

  // comupte max values for series
  // will add it as property to each series.

  nestedData.forEach(function (serie) {
    serie.totalValue = data
      .filter((item) => item.series == serie[0])
      .reduce((result, item) => result + item.y, 0)
  })

  // series sorting functions
  const seriesSortings = {
    'Total value (descending)': function (a, b) {
      return d3.descending(a.totalValue, b.totalValue)
    },
    'Total value (ascending)': function (a, b) {
      return d3.ascending(a.totalValue, b.totalValue)
    },
    Name: function (a, b) {
      return d3.ascending(a[0], b[0])
    },
  }
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy])

  // Titles and labels used to sit over the lines or outside the drawing. The plot
  // takes the room the margins do not have: titles above, the x title below the
  // ticks, and the right side for the last tick and the names written there.
  const yTitle = mapping['y'].value ? 18 : 0
  const seriesTitle = showSeriesLabels && mapping.series.value ? 14 : 0
  const extraTop = Math.max(0, yTitle + seriesTitle - margin.top)
  const xTitle = mapping['x'].value ? 16 : 0
  const extraBottom = Math.max(0, 15 + xTitle - margin.bottom)
  const widestName =
    showLabels && labelsPosition === 'side'
      ? d3.max(data, (e) => textWidth(e.lines)) || 0
      : 0
  const extraRight = Math.max(0, Math.max(14, widestName + 8) - margin.right)

  // add background
  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  // set up grid
  const gridding = d3Gridding
    .gridding()
    .size([width, height])
    .mode('grid')
    .padding(0) // no padding, margins will be applied inside
    .cols(mapping.series.value ? columnsNumber : 1)

  const griddingData = gridding(nestedData)

  const svg = d3.select(svgNode).append('g').attr('id', 'viz')

  // create the clip path
  svg
    .append('clipPath')
    .attr('id', 'serieClipPath')
    .append('rect')
    .attr('x', -margin.left)
    .attr('y', -margin.top - extraTop)
    .attr('width', griddingData[0].width)
    .attr('height', griddingData[0].height)

  const series = svg
    .selectAll('g')
    .data(griddingData)
    .join('g')
    .attr('id', (d) => d[0])
    .attr('transform', (d) => 'translate(' + d.x + ',' + d.y + ')')

  mapping.x.dataType === 'number'
    ? (mapping.x.dataType = { type: 'number' })
    : null // @TODO it should be better to have always the same kind of object in mapping

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg
      .append('g')
      .attr('id', 'grid')
      .selectAll('rect')
      .data(griddingData)
      .enter()
      .append('rect')
      .attr('x', (d) => d.x)
      .attr('y', (d) => d.y)
      .attr('width', (d) => d.width)
      .attr('height', (d) => d.height)
      .attr('fill', 'none')
      .attr('stroke', '#ccc')
  }
  // now add everything to each series

  series.each(function (d, serieIndex) {
    // load the single selection
    const selection = d3
      .select(this)
      .append('g')
      .attr(
        'transform',
        'translate(' + margin.left + ',' + (margin.top + extraTop) + ')'
      )
    // add the clip path
    // clip-path: url(#clipPath);
    selection.attr('clip-path', 'url(#serieClipPath)')

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraRight
    const serieHeight =
      d.height - margin.top - margin.bottom - extraTop - extraBottom

    // get domains
    const xDomain = d3.extent(data, (e) => e.x)

    const yDomain = useSameScale
      ? // compute extent of the whole dataset
        d3.extent(data, (e) => e.y)
      : // compute extent of the single serie
        d3.extent(d[1].map((e) => e[1]).flat(2), (e) => e.y)

    if (yOrigin) {
      yDomain[0] = 0
    }

    // BioChartist: a logarithmic axis needs positive values; lower ones sit at the foot of it
    const yValues = useSameScale ? data : d[1].map((e) => e[1]).flat(2)
    const lowestPositive = d3.min(
      yValues.filter((e) => e.y > 0),
      (e) => e.y
    )
    const yLogOn = !!yLog && lowestPositive !== undefined
    if (yLogOn) {
      yDomain[0] = lowestPositive / 1.1
      yDomain[1] = yDomain[1] * 1.1
    }

    // define the x scale
    let xScale

    switch (mapping.x.dataType.type) {
      case 'number':
        xScale = d3.scaleLinear().domain(xDomain).nice().range([0, serieWidth])
        break
      case 'date':
        xScale = d3.scaleTime().domain(xDomain).nice().range([0, serieWidth])
        break
    }

    // define the y scale
    const yRange = manualRange(yManual, yMin, yMax)
    const yScale = (yLogOn ? d3.scaleLog() : d3.scaleLinear()).domain(
      yRange ? (yLogOn ? [Math.max(yRange[0], yDomain[0]), yRange[1]] : yRange) : yDomain
    )
    // typed by hand: the lines are cut at the ends of the range
    if (yRange || yLogOn) yScale.clamp(true)
    else yScale.nice()
    yScale.range([serieHeight, 0])

    // define the line path function
    // BioChartist: an empty cell leaves a gap instead of a NaN that blanks the whole path
    const line = d3
      .line()
      .defined((d) => d.x != null && Number.isFinite(xScale(d.x)) && Number.isFinite(yScale(d.y)))
      .x(function (d) {
        return xScale(d.x)
      })
      .y(function (d) {
        return yScale(d.y)
      })
      // smoothing passes through every point like Excel's "smoothed line":
      // 0 is the selected curve, more rounds the corners (tension 1 -> 0)
      .curve(
        smoothing > 0
          ? d3.curveCardinal.tension(1 - smoothing / 100)
          : d3[interpolation]
      )

    const xAxis = createXAxis({
      xScale,
      yScale,
      serieHeight,
      serieWidth,
      yDomain,
      xTicksAuto,
      xTicksAmount,
      xTicksOuter,
      label: mapping['x'].value,
      labelOffset: 15 + 12,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel,
    })

    const yAxis = createYAxis({
      yScale,
      xOffset:
        mapping.x.dataType.type === 'date' || xDomain[0] >= 0
          ? 0
          : xScale(0),
      yTicksAuto,
      yTicksAmount,
      yTicksOuter,
      label: mapping['y'].value,
      labelAbove: -6,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel,
      tickSizeOuter: 0,
    })

    const axisLayer = selection.append('g').attr('id', 'axis')

    axisLayer.append('g').call(xAxis)
    axisLayer.append('g').call(yAxis)

    if (refShow) {
      drawRefLine(selection, {
        scale: yScale,
        value: refValue,
        label: refLabel,
        length: serieWidth,
        styles,
      })
    }

    // create a group for each line.
    // the group will contain the line and the dots.

    const groups = selection
      .append('g')
      .attr('id', 'viz')
      .selectAll('g')
      .data((d) => d[1]) // pass the single line
      .join('g')
      .attr('id', (d) => d[0])

    groups
      .append('path')
      .attr('d', (d) => line(d[1]))
      .attr('stroke', (d) => colorScale(d[1][0].color))
      .attr('stroke-width', strokeWidth)
      .attr('fill', 'none')

    // BioChartist: the trend of each line, a straight line fitted to it or a moving average
    if (trendKind && trendKind !== 'none') {
      const asNumber = (v) => +v
      const lines = selection.datum()[1].map((l) => ({
        name: l[0],
        color: colorScale(l[1][0].color),
        points: l[1].map((p) => ({ x: asNumber(p.x), y: p.y })),
      }))
      if (trendKind !== 'movingAverage') {
        drawTrend(selection.append('g').attr('id', 'trend'), lines, {
          xScale,
          yScale,
          styles,
          band: trendBand,
          stats: trendStats,
          shape: trendKind,
          span: trendSpan,
          strokeWidth: strokeWidth * 0.9,
          xName: mapping.x.value,
          yName: mapping.y.value,
        })
      } else {
        const layer = selection.append('g').attr('id', 'trend').attr('class', 'ig-trend')
        lines.forEach((l) => {
          layer
            .append('path')
            .attr('class', 'ig-trend-line')
            .attr('d', d3.line().x((p) => xScale(p.x)).y((p) => yScale(p.y))(movingAverage(l.points, trendWindow)))
            .attr('fill', 'none')
            .attr('stroke', l.color)
            .attr('stroke-width', strokeWidth * 0.9)
            .attr('stroke-dasharray', '6 3')
        })
      }
    }

    if (showPoints) {
      groups
        .append('g')
        .selectAll('circle')
        .data((d) => d[1])
        .join('circle')
        .attr('class', 'dot')
        .attr('cx', (d) => xScale(d.x))
        .attr('cy', (d) => yScale(d.y))
        .attr('r', dotsDiameter / 2)
        .attr('fill', (d) => colorScale(d.color))
    }

    // add lines labels
    if (showLabels) {
      let labels = groups
        .append('text')
        .attr('font-family', 'sans-serif')
        .attr('font-size', 10)
        .attr('class', labelsInSeriesColor ? 'labels ig-colored' : 'labels')
        .attr('fill', (d) => (labelsInSeriesColor ? colorScale(d[1][0].color) : null))
        .attr('font-weight', labelsInSeriesColor ? 600 : null)
        .attr('data-priority', (d) => d3.max(d[1], (e) => e.y)) // the app hides overlaps again if the text grows
        .text((d) => d[0])

      if (labelsPosition == 'side') {
        labels
          .attr('x', (d) => xScale(d[1].slice(-1)[0].x)) // get last x
          .attr('y', (d) =>
            Math.min(yScale(d[1].slice(-1)[0].y), serieHeight - 8)
          ) // get last y, never on the axis
          .attr('dx', 5)
          .attr('dy', 4)
          .attr('text-anchor', 'start')
      } else if (labelsPosition == 'inline') {
        labels
          .attr('x', (d) => {
            const maxPos = d3.greatest(d[1], (e) => e.y)
            return xScale(maxPos.x)
          })
          .attr('y', (d) => {
            const maxPos = d3.greatest(d[1], (e) => e.y)
            return Math.min(yScale(maxPos.y), serieHeight - 8) // never on the axis
          })
          .attr('dx', 0)
          .attr('dy', -4)
          .attr('text-anchor', (d) => {
            // a name at either end of the plot stays inside the figure
            const x = xScale(d3.greatest(d[1], (e) => e.y).x)
            const half = textWidth(d[0]) / 2
            if (x + half > serieWidth + margin.right + extraRight) return 'end'
            if (x - half < -margin.left) return 'start'
            return 'middle'
          })
      }
    }

    // add series titles
    if (showSeriesLabels) {
      d3.select(this)
        .append('text')
        .attr('y', 12)
        .attr('x', 4)
        .text((d) => d[0])
        .styles(styles.seriesLabel)
    }
  })

  // names that would be written over each other: the lines with the highest peak keep theirs
  if (showLabels && hideOverlaps) {
    hideOverlappingLabels(
      svgNode.querySelectorAll('text.labels'),
      (node) => d3.max(d3.select(node).datum()[1], (e) => e.y),
      2,
      svgNode.querySelectorAll('.tick text')
    )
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
