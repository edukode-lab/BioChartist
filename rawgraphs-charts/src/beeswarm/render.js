import * as d3 from 'd3'
import { legend, dateFormats, labelsOcclusion } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'
import { getAxisTickValues } from '../charts-utils'

// width of a text in the axis font, to know before drawing whether labels collide
function textWidth(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = '10px Arial, sans-serif'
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
    // margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legends
    showLegend,
    legendWidth,
    // chart options
    minDiameter,
    maxDiameter,
    simulationStrength,
    nodePadding,
    sortSeriesBy,
    forceOnlyY,
    swarmOrientation,
    summaryLine,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    // colors
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    //TODO add labels legends
    labelStyles,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }
  // with a vertical value axis the groups sit side by side along the x axis
  const vertical = swarmOrientation === 'vertical'

  //check if there are negative values, in case throw error
  data.forEach((d) => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative')
    }
  })

  // create nest structure
  const grouped = d3.groups(data, (d) => d.series)
  // reduce them for sorting
  const reduced = grouped.reduce((map, d) => {
    map[d[0]] = d3.sum(d[1], (e) => e.size)
    return map
  }, {})

  // sort series
  switch (sortSeriesBy) {
    case 'Total value (descending)':
      grouped.sort((a, b) => d3.descending(reduced[a[0]], reduced[b[0]]))
      break
    case 'Total value (ascending)':
      grouped.sort((a, b) => d3.ascending(reduced[a[0]], reduced[b[0]]))
      break
    case 'Name':
      grouped.sort((a, b) => d3.ascending(a[0], b[0]))
  }

  mapping.xValue.dataType === 'number'
    ? (mapping.xValue.dataType = {
        type: 'number',
      })
    : null // @TODO it should be better to have always the same kind of object in mapping

  const isDate = mapping.xValue.dataType.type === 'date'
  const xDomain = d3.extent(data, (d) => d.xValue)
  const newValueScale = (range) =>
    (isDate ? d3.scaleTime() : d3.scaleLinear()).domain(xDomain).nice().range(range)

  // The room the texts need outside the plot: the names of the groups and the tick labels of
  // the value axis, and the titles of both axes. The plot gives them what the margins lack.
  const widest = d3.max(grouped, (g) => textWidth(g[0])) || 0
  const groupTitle = mapping.series.value
  const valueTitle = mapping.xValue.value
  const probe = newValueScale([0, 100])
  const tickFormat = probe.tickFormat(10)
  const tickWidth =
    d3.max(probe.ticks(10), (t) => textWidth(tickFormat(t))) || 0
  const extraLeft = Math.max(0, (vertical ? tickWidth : widest) + 14 - margin.left)
  const baseWidth = width - margin.left - margin.right - extraLeft
  const turnLabels = vertical && widest + 6 > baseWidth / Math.max(1, grouped.length)
  const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15
  const bottomTitle = vertical ? groupTitle : valueTitle
  const extraBottom = Math.max(0, tickBlock + (bottomTitle ? 16 : 0) - margin.bottom)
  const extraTop = Math.max(0, ((vertical ? valueTitle : groupTitle) ? 18 : 0) - margin.top)

  // define chart dimension
  const chartWidth = baseWidth
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom

  // the value scale, along the width (horizontal) or the height (vertical)
  const valueScale = newValueScale(vertical ? [chartHeight, 0] : [0, chartWidth])
  // the lanes of the groups, along the other direction
  const laneScale = d3
    .scaleBand()
    .rangeRound([0, vertical ? chartWidth : chartHeight])
    .domain(grouped.map((d) => d[0]))
    .align(0.5)
    .padding(0)

  // create scale for sizes
  const sizeDomain = d3.extent(data, (d) => d.size)
  const sizeScale = d3
    .scaleSqrt()
    .domain(sizeDomain)
    .range([minDiameter / 2, maxDiameter / 2])

  // If all sizes are identical, fall back to the maximum diameter for clarity.
  const isFlatSizeDomain = sizeDomain[0] === sizeDomain[1]
  const resolvedSize = (d) =>
    isFlatSizeDomain ? maxDiameter / 2 : sizeScale(d.size)

  // prepare data with initial vales, so the simulation won't start from 0,0
  // (the "value" coordinate is x when horizontal and y when vertical)
  const valuePos = (d) => valueScale(d.xValue)
  const lanePos = (d) => laneScale(d.series) + laneScale.bandwidth() / 2
  data.forEach((d) => {
    d.x = vertical ? lanePos(d) : valuePos(d)
    d.y = vertical ? valuePos(d) : lanePos(d)
    d.fx = null
    d.fy = null
    if (forceOnlyY) {
      if (vertical) d.fy = d.y
      else d.fx = d.x
    }
  })

  // initialise simulation
  let simulation = d3.forceSimulation(data)

  if (!forceOnlyY) {
    simulation = simulation.force(
      vertical ? 'y' : 'x',
      (vertical ? d3.forceY() : d3.forceX())[vertical ? 'y' : 'x'](valuePos)
    )
  }

  simulation
    .force(
      vertical ? 'x' : 'y',
      (vertical ? d3.forceX : d3.forceY)(lanePos)
    )
    .force(
      'collision',
      d3.forceCollide().radius((d) => resolvedSize(d) + nodePadding)
    )

  // add background
  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  // get svg node
  const svg = d3
    .select(svgNode)
    .append('g')
    .attr(
      'transform',
      'translate(' + (margin.left + extraLeft) + ',' + (margin.top + extraTop) + ')'
    )
    .attr('id', 'viz')

  // the axis of the values, with about one tick label every 60 px
  const valueTicks = getAxisTickValues({
    scale: valueScale,
    auto: xTicksAuto ?? true,
    amount: xTicksAmount,
    outer: xTicksOuter ?? false,
    count: Math.max(2, Math.min(10, Math.floor((vertical ? chartHeight : chartWidth) / (vertical ? 30 : 60)))),
  })

  // the axis of the groups: its lines mark the lane of each group
  const laneAxis = (g) =>
    g
      .call(
        (vertical
          ? d3.axisBottom(laneScale).tickSize(Math.round(-chartHeight))
          : d3.axisLeft(laneScale).tickSize(Math.round(-chartWidth))
        ).tickSizeOuter(0)
      )
      .call((g) => g.selectAll('line').styles(styles.axisLine))

  const axisLayer = svg.append('g').attr('id', 'axis')

  // value axis
  axisLayer
    .append('g')
    .attr('id', 'value axis')
    .attr('transform', vertical ? null : `translate(0,${chartHeight})`)
    .call(
      vertical
        ? d3.axisLeft(valueScale).tickValues(valueTicks)
        : d3.axisBottom(valueScale).tickValues(valueTicks)
    )
    .call((g) => {
      if (!valueTitle) return
      const text = g.append('text').text(valueTitle).styles(styles.axisLabel)
      if (vertical) {
        text.attr('x', 0).attr('y', -8).attr('text-anchor', 'start')
      } else {
        text
          .attr('x', chartWidth / 2)
          .attr('y', tickBlock + 12)
          .attr('text-anchor', 'middle')
      }
    })

  // groups axis
  axisLayer
    .append('g')
    .attr('id', 'groups axis')
    .attr('transform', vertical ? `translate(0,${chartHeight})` : null)
    .call(laneAxis)
    .call((g) => {
      if (turnLabels) {
        g.selectAll('.tick text')
          .attr('transform', 'rotate(-45)')
          .attr('text-anchor', 'end')
          .attr('dx', '-0.4em')
          .attr('dy', '0.2em')
      }
    })
    .call((g) => {
      if (!groupTitle) return
      const text = g.append('text').text(groupTitle).styles(styles.axisLabel)
      if (vertical) {
        text
          .attr('x', chartWidth / 2)
          .attr('y', tickBlock + 12)
          .attr('text-anchor', 'middle')
      } else {
        text.attr('x', 0).attr('y', -8).attr('text-anchor', 'start')
      }
    })

  // draw the viz
  const vizLayer = svg
    .append('g')
    .attr('id', 'visualization')
    .selectAll('g')
    .data(grouped)
    .join('g')
    .attr('id', (d) => d[0])

  // let the simulation run in background
  // @TODO move this to a web worker
  for (
    var i = 0,
      n = Math.ceil(
        Math.log(simulation.alphaMin()) / Math.log(1 - simulation.alphaDecay())
      );
    i < n;
    ++i
  ) {
    simulation.tick()
  }

  //add all the circles
  vizLayer
    .append('g')
    .attr('id', 'circles')
    .selectAll('circle')
    .data((d) => d[1])
    .join('circle')
    .attr('id', (d) => (Array.isArray(d.label) ? d.label.toString() : d.label))
    .attr('cx', (d) => d.x)
    .attr('cy', (d) => d.y)
    .attr('r', (d) => resolvedSize(d))
    .style('fill', (d) => colorScale(d.color))

  // BioChartist: the median or the mean of each group, as a line across its lane
  if (summaryLine && summaryLine !== 'none' && !isDate) {
    const stat = summaryLine === 'mean' ? d3.mean : d3.median
    const half = laneScale.bandwidth() * 0.4
    vizLayer
      .append('line')
      .attr('class', 'ig-summary')
      .attr('stroke', '#1b1f27')
      .attr('stroke-width', 2.5)
      .attr('stroke-linecap', 'round')
      .each(function (g) {
        const at = valueScale(stat(g[1], (d) => d.xValue))
        const lane = laneScale(g[0]) + laneScale.bandwidth() / 2
        d3.select(this)
          .attr('x1', vertical ? lane - half : at)
          .attr('x2', vertical ? lane + half : at)
          .attr('y1', vertical ? at : lane - half)
          .attr('y2', vertical ? at : lane + half)
      })
  }

  const labelsLayer = vizLayer.append('g').attr('id', 'labels')

  labelsLayer
    .selectAll('g')
    .data((d) => (mapping.label.value ? d[1] : []))
    .join('g')
    .attr('id', (d) => (Array.isArray(d.label) ? d.label.toString() : d.label))
    .attr('transform', (d) => `translate(${d.x},${d.y})`)
    .append('text')
    .attr('x', 0)
    .attr('y', 0)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'text-before-edge')
    .selectAll('tspan')
    .data((d) => (Array.isArray(d.label) ? d.label : [d.label]))
    .join('tspan')
    .attr('x', 0)
    .attr('y', 0)
    .attr('dy', (d, i) => i * 12)
    .text((d, i) => {
      if (d && mapping.label.dataType[i].type === 'date') {
        return d3.timeFormat(dateFormats[mapping.label.dataType[i].dateFormat])(
          d
        )
      } else {
        return d
      }
    })
    .styles((d, i) => styles[labelStyles[i]])

  labelsLayer.selectAll('text').call((sel) => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height
      return `translate(0,${-height / 2})`
    })
  })

  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline)
  }

  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), (d) => d.size)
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

    chartLegend.addSize(
      mapping.size.value ? mapping.size.value : 'Number of records',
      sizeScale,
      'circle'
    )

    legendLayer.call(chartLegend)
  }
}
