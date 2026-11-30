import * as d3 from 'd3'
import { legend, dateFormats } from '@rawgraphs/rawgraphs-core'
import * as d3Gridding from 'd3-gridding'
import '../d3-styles.js'
import { manualRange } from '../charts-utils'

// a part's value as written on it: whole numbers as they are, others with up to 2 decimals
const formatValue = (v) =>
  Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v)

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn(color) {
  const c = d3.rgb(color)
  if (Number.isNaN(c.r)) return '#1b1f27'
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255
  return lum > 0.6 ? '#1b1f27' : '#ffffff'
}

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
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    stacksOrder,
    stacksPadding,
    barWidth,
    SortXAxisBy,
    barsOrientation,
    showPercent,
    percentScale,
    valueManual,
    valueMin,
    valueMax,
    legendTitle,
    showValues,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid = true,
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

  const horizontal = barsOrientation === 'horizontal'

  //check if there are negative values, in case throw error
  data.forEach((d) => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative')
    }
  })

  // parse eventual dates
  if (mapping.stacks.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(
      dateFormats[mapping.stacks.dataType.dateFormat]
    )
    // use it to format date
    data.forEach((d) => {
      d.stacks = timeFormat(Date.parse(d.stacks))
    })
  }

  // create nest structure
  const nestedData = d3
    .rollups(
      data,
      (v) => v,
      (d) => d.series
    )
    .map((d) => ({ data: d, totalSize: d3.sum(d[1], (d) => d.size) }))

  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a.totalSize, b.totalSize),
      valueAscending: d3.ascending(a.totalSize, b.totalSize),
      name: d3.ascending(a.data[0], b.data[0]),
    }[sortSeriesBy]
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

  // set up grid
  const gridding = d3Gridding
    .gridding()
    .size([width, height])
    .mode('grid')
    .padding(0) // no padding, margins will be applied inside
    .cols(columnsNumber)

  const griddingData = gridding(nestedData)

  const svg = d3.select(svgNode).append('g').attr('id', 'viz')

  const series = svg
    .selectAll('g')
    .data(griddingData)
    .join('g')
    .attr('id', (d) => d[0])
    .attr('transform', (d) => 'translate(' + d.x + ',' + d.y + ')')

  // domains
  // sum all values for each serie / stack
  const scaleRollup = d3
    .rollups(
      data,
      (v) => d3.sum(v, (d) => d.size),
      (d) => d.stacks + '_' + d.series
    )
    .map((d) => d[1])

  let sizeDomain = showPercent ? [0, 100] : [0, d3.max(scaleRollup)]

  // stacks (x axis) sorting functions
  const stacksSortings = {
    'Total value (descending)': function (a, b) {
      return d3.descending(a[1], b[1])
    },
    'Total value (ascending)': function (a, b) {
      return d3.ascending(a[1], b[1])
    },
    Name: function (a, b) {
      return d3.ascending(a[0], b[0])
    },
    Original: function (a, b) {
      return true
    },
  }
  // stacks (x axis) domain
  const stacksDomain = d3
    .rollups(
      data,
      (v) => d3.sum(v, (d) => d.size),
      (d) => d.stacks
    )
    .sort(stacksSortings[SortXAxisBy])
    .map((d) => d[0])

  const barsDomain = [...new Set(data.map((d) => d.bars))]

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

  let segmentId = 0
  series.each(function (d, serieIndex) {
    // Horizontal bars: the names of the stacks sit on the left and the plot gives them the room
    // the left margin does not have
    const widest = d3.max(stacksDomain, (b) => textWidth(b)) || 0
    // The value domain of this panel: vertical bars need the room for their longest tick label
    const localDomain = showPercent
      ? [0, 100]
      : [
          0,
          d3.max(
            d3
              .rollups(
                d.data[1],
                (v) => d3.sum(v, (d) => d.size),
                (d) => d.stacks
              )
              .map((d) => d[1])
          ),
        ]
    const niceScale = d3
      .scaleLinear()
      .domain(useSameScale ? sizeDomain : localDomain)
      .nice()
    const tickFormat = niceScale.tickFormat(10)
    const tickWidth =
      d3.max(niceScale.ticks(10), (t) =>
        textWidth(
          showPercent ? (percentScale === 'proportion' ? d3.format('.2f')(t / 100) : t + '%') : tickFormat(t)
        )
      ) || 0
    const extraLeft = horizontal
      ? Math.max(0, widest + 14 - margin.left)
      : Math.max(0, tickWidth + 14 - margin.left)

    // make a local selection for each serie
    const selection = d3
      .select(this)
      .append('g')
      .attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')')

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraLeft

    // Vertical bars: the names of the stacks turn when they would touch, and the title goes
    // below them; the plot gives them the room the bottom margin does not have.
    const showTitles = serieIndex == 0 || repeatAxesLabels
    // title of the value axis: the measures drawn in the stacks, with their aggregation when it is the same for all
    const measures = [].concat(mapping.bars.value || [])
    const aggs = [].concat((mapping.bars.config && mapping.bars.config.aggregation) || [])
    const sameAgg = aggs.length > 0 && aggs.every((a) => a === aggs[0])
    const fullTitle = measures.length ? measures.join(' + ') + (sameAgg ? ` [${aggs[0]}]` : '') : ''
    const maxChars = Math.max(12, Math.floor(serieWidth / 6))
    const valueTitle = fullTitle.length > maxChars ? fullTitle.slice(0, maxChars - 1) + '…' : fullTitle
    const turnLabels = !horizontal && widest + 6 > serieWidth / stacksDomain.length
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15
    const titleBlock = showTitles && (horizontal ? valueTitle : mapping.stacks.value) ? 16 : 0
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom)
    const serieHeight = d.height - margin.top - margin.bottom - extraBottom

    //prepare data for stack
    let localStack = Array.from(
      d3.rollup(
        d.data[1],
        ([e]) => e,
        (e) => e.stacks,
        (e) => e.bars
      )
    )

    // creaet an object with ordering methods
    const orderings = {
      Earliest: 'stackOrderAppearance',
      Ascending: 'stackOrderAscending',
      Descending: 'stackOrderDescending',
      'Inside out': 'stackOrderInsideOut',
      None: 'stackOrderNone',
      Reverse: 'stackOrderReverse',
    }

    // as a percentage, every bar is worth 100 and each part is its share of the bar
    const totalOf = (stackEntry) =>
      d3.sum(Array.from(stackEntry[1].values()), (e) => e.size)

    // create the stack
    // define the funciton to retrieve the value
    // inspired by https://observablehq.com/@stevndegwa/stack-chart
    let stack = d3
      .stack()
      .keys(barsDomain)
      .value((data, key) => {
        const v = data[1].has(key) ? data[1].get(key).size : 0
        if (!showPercent) return v
        const total = totalOf(data)
        return total ? (v / total) * 100 : 0
      })
      .order(d3[orderings[stacksOrder]])

    let stackedData = stack(localStack)

    // check if padding is too high and leave no space for bars
    if (
      stacksPadding * stacksDomain.length >
      (horizontal ? serieHeight : serieWidth)
    ) {
      throw new Error(
        'Padding is too high, decrase it in the panel "chart" > "Padding"'
      )
    }

    // scales
    const stacksScale = d3
      .scaleBand()
      .range([0, horizontal ? serieHeight : serieWidth])
      .domain(stacksDomain)
    // a set bar width (% of the space of each bar) replaces the padding in pixels
    if (barWidth > 0) {
      const gap = 1 - Math.min(100, barWidth) / 100
      stacksScale.paddingInner(gap).paddingOuter(gap / 2)
    } else {
      stacksScale.padding(
        stacksPadding /
          ((horizontal ? serieHeight : serieWidth) / stacksDomain.length) //convert padding from px to percentage
      )
    }

    // a range typed by hand cuts the bars at its ends (not in the 100 % mode, whose axis is fixed)
    const valueRange = showPercent ? null : manualRange(valueManual, valueMin, valueMax)
    const sizeScale = d3
      .scaleLinear()
      .domain(valueRange || (useSameScale ? sizeDomain : localDomain))
    if (valueRange) sizeScale.clamp(true)
    else sizeScale.nice()
    sizeScale
      .range(horizontal ? [0, serieWidth] : [serieHeight, 0])

    // the ends of a part along the value axis
    const lo = (e) => sizeScale(e[0])
    const hi = (e) => sizeScale(e[1])

    const layers = selection
      .append('g')
      .attr('class', 'bars')
      .selectAll('g')
      .data(stackedData)
      .join('g')
      .attr('id', (d) => d.key)
      .attr('fill', (d) => colorScale(d.key))

    const rects = layers
      .selectAll('rect')
      .data((d) => d.map((e) => Object.assign(e, { key: d.key })))
      .join('rect')
      .attr('class', 'ig-bar-mark')
      .attr('data-seg', () => 'sg' + segmentId++)
      .attr('x', (e) => (horizontal ? lo(e) : stacksScale(e.data[0])))
      .attr('y', (e) => (horizontal ? stacksScale(e.data[0]) : hi(e)))
      .attr('width', (e) =>
        horizontal ? hi(e) - lo(e) : stacksScale.bandwidth()
      )
      .attr('height', (e) =>
        horizontal ? stacksScale.bandwidth() : lo(e) - hi(e)
      )

    // the value of each part, centred on it; a part too small for its number has none
    if (showValues) {
      const texts = selection.append('g').attr('class', 'ig-values')
      rects.each(function (e) {
        const value = e[1] - e[0]
        if (!(value > 0)) return
        const label = showPercent
          ? d3.format('.1~f')(value) + '%'
          : formatValue(value)
        const textLength = textWidth(label)
        const along = Math.abs(hi(e) - lo(e)) // size of the part along the value axis
        const across = stacksScale.bandwidth()
        const fits = horizontal
          ? along >= textLength + 6 && across >= 12
          : along >= 12 && across >= textLength + 4
        if (!fits) return
        texts
          .append('text')
          .attr('class', 'ig-label ig-onfill')
          .attr('data-seg', d3.select(this).attr('data-seg'))
          .attr('font-family', 'Arial, sans-serif')
          .attr('font-size', 10)
          .attr('font-weight', 600)
          .attr('fill', readableOn(colorScale(e.key)))
          .attr(
            'x',
            horizontal
              ? (lo(e) + hi(e)) / 2
              : stacksScale(e.data[0]) + across / 2
          )
          .attr(
            'y',
            horizontal
              ? stacksScale(e.data[0]) + across / 2
              : (lo(e) + hi(e)) / 2
          )
          .attr('dy', '0.35em')
          .attr('text-anchor', 'middle')
          .text(label)
      })
    }

    const valueAxis = (axis) =>
      showPercent
        ? axis.tickFormat((v) => (percentScale === 'proportion' ? d3.format('.2f')(v / 100) : v + '%'))
        : axis

    if (horizontal) {
      selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + serieHeight + ')')
        .call(
          valueAxis(
            d3
              .axisBottom(sizeScale)
              .ticks(Math.max(2, Math.floor(serieWidth / (tickWidth + 24))))
          )
        )
        // the title of the values, centred under the ticks
        .call((g) =>
          g
            .append('text')
            .attr('x', serieWidth / 2)
            .attr('y', tickBlock + 12)
            .attr('text-anchor', 'middle')
            .attr('display', showTitles ? null : 'none')
            .text(valueTitle)
            .styles(styles.axisLabel)
        )

      selection
        .append('g')
        .attr('id', 'yAxis')
        .attr('transform', 'translate(' + sizeScale(0) + ',0)')
        .call(d3.axisLeft(stacksScale).tickSizeOuter(0))
        .call((g) =>
          g
            .append('text')
            .attr('x', 0)
            .attr('y', -8)
            .attr('text-anchor', 'start')
            .attr('display', showTitles ? null : 'none')
            .text(mapping.stacks.value)
            .styles(styles.axisLabel)
        )
    } else {
      selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + sizeScale(0) + ')')
        .call(d3.axisBottom(stacksScale).tickSizeOuter(0))
        .call((g) => {
          if (turnLabels) {
            g.selectAll('.tick text')
              .attr('transform', 'rotate(-45)')
              .attr('text-anchor', 'end')
              .attr('dx', '-0.4em')
              .attr('dy', '0.2em')
          }
        })
        // the title of the stacks, centred under the names
        .call((g) =>
          g
            .append('text')
            .attr('x', serieWidth / 2)
            .attr('y', tickBlock + 12)
            .attr('text-anchor', 'middle')
            .attr('display', showTitles ? null : 'none')
            .text(mapping.stacks.value)
            .styles(styles.axisLabel)
        )

      selection
        .append('g')
        .attr('id', 'yAxis')
        .call(valueAxis(d3.axisLeft(sizeScale)).tickSizeOuter(0))
        .call((g) =>
          g
            .append('text')
            .attr('x', 0)
            .attr('y', -8)
            .attr('text-anchor', 'start')
            .attr('display', showTitles ? null : 'none')
            .text(valueTitle)
            .styles(styles.axisLabel)
        )
    }

    if (showSeriesLabels) {
      d3.select(this)
        .append('text')
        .attr('x', 4)
        .attr('y', 4)
        .text((d) => d.data[0])
        .styles(styles.seriesLabel)
    }
  })

  // add legend
  if (showLegend) {
    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    chartLegend.addColor(legendTitle || 'Colors', colorScale)

    legendLayer.call(chartLegend)
  }
}
