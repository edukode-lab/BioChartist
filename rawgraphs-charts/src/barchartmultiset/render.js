import * as d3 from 'd3'
import { legend, dateFormats } from '@rawgraphs/rawgraphs-core'
import * as d3Gridding from 'd3-gridding'
import '../d3-styles.js'

// a bar's value as written on the bar: whole numbers as they are, others with up to 2 decimals
const formatValue = (v) =>
  Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v)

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
    barsPadding,
    setsPadding,
    SortXAxisBy,
    barsOrientation,
    showValues,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth,
  } = visualOptions

  const horizontal = barsOrientation === 'horizontal'

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  // parse eventual dates
  if (mapping.groups.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(
      dateFormats[mapping.groups.dataType.dateFormat]
    )
    // use it to format date
    data.forEach((d) => {
      d.groups = timeFormat(Date.parse(d.groups))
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
  let originalDomain = d3.extent(data, (d) => d.size)

  let sizeDomain =
    originalDomain[0] > 0 ? [0, originalDomain[1]] : originalDomain

  // sets (x axis) sorting functions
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
  // sets (x axis) domain
  const setsDomain = d3
    .rollups(
      data,
      (v) => d3.sum(v, (d) => d.size),
      (d) => d.groups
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

  series.each(function (d, serieIndex) {
    // Horizontal bars: the names of the sets sit on the left. Vertical bars: the value labels do.
    // The plot gives them the room the left margin does not have.
    const widest = d3.max(setsDomain, (b) => textWidth(b)) || 0

    // bars start at zero, or their lengths would not be proportional to the values
    const [localMin, localMax] = d3.extent(d.data[1], (e) => e.size)
    const localDomain = [Math.min(0, localMin), Math.max(0, localMax)]
    const niceScale = d3
      .scaleLinear()
      .domain(useSameScale ? sizeDomain : localDomain)
      .nice()
    const tickFormat = niceScale.tickFormat(10)
    const tickWidth =
      d3.max(niceScale.ticks(10), (t) => textWidth(tickFormat(t))) || 0
    const extraLeft = Math.max(
      0,
      (horizontal ? widest : tickWidth) + 14 - margin.left
    )

    // make a local selection for each serie
    const selection = d3
      .select(this)
      .append('g')
      .attr(
        'transform',
        'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')'
      )

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraLeft

    // Vertical bars: the names of the sets turn when they would touch, and the title goes
    // below them; the plot gives them the room the bottom margin does not have.
    const showTitles = serieIndex == 0 || repeatAxesLabels
    const turnLabels =
      !horizontal && widest + 6 > serieWidth / setsDomain.length
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15
    const titleBlock =
      showTitles && !horizontal && mapping.groups.value ? 16 : 0
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom)
    const serieHeight = d.height - margin.top - margin.bottom - extraBottom
    const lengthOfSets = horizontal ? serieHeight : serieWidth

    // scales
    const setScale = d3
      .scaleBand()
      .range([0, lengthOfSets])
      .domain(setsDomain)
      .padding(
        setsPadding / (lengthOfSets / setsDomain.length) //convert padding from px to percentage
      )

    const barScale = d3
      .scaleBand()
      .range([0, setScale.bandwidth()])
      .domain(barsDomain)
      .padding(
        barsPadding / (setScale.bandwidth() / barsDomain.length) //convert padding from px to percentage
      )

    // values written at the end of horizontal bars need room on the right
    const valueRoom =
      showValues && horizontal
        ? (d3.max(d.data[1], (b) => textWidth(formatValue(b.size))) || 0) + 8
        : 0

    const sizeScale = d3
      .scaleLinear()
      .domain(useSameScale ? sizeDomain : localDomain)
      .nice()
      .range(horizontal ? [0, serieWidth - valueRoom] : [serieHeight, 0])

    // check if padding is too high and leave no space for bars

    if (
      setsPadding * setsDomain.length +
        barsPadding * barsDomain.length * setsDomain.length >=
      lengthOfSets
    ) {
      throw new Error(
        'Paddings are too high, decrase them in the "chart" options panel'
      )
    }

    const bars = selection
      .append('g')
      .attr('class', 'bars')
      .selectAll('rect')
      .data((d) => d.data[1])
      .join('rect')
      .attr('class', 'ig-bar-mark')
      .attr('id', (d) => d.series + ' - ' + d.bars)
      .attr('x', (d) =>
        horizontal
          ? sizeScale(Math.min(0, d.size))
          : setScale(d.groups) + barScale(d.bars)
      )
      .attr('y', (d) =>
        horizontal
          ? setScale(d.groups) + barScale(d.bars)
          : sizeScale(Math.max(0, d.size))
      )
      .attr('height', (d) =>
        horizontal
          ? barScale.bandwidth()
          : Math.abs(sizeScale(d.size) - sizeScale(0))
      )
      .attr('width', (d) =>
        horizontal
          ? Math.abs(sizeScale(d.size) - sizeScale(0))
          : barScale.bandwidth()
      )
      .attr('fill', (d) => colorScale(d.bars))

    const negative = sizeScale.domain()[0] < 0

    // the value at the free end of each bar (past the end for negative values); a vertical bar
    // narrower than its number has none
    if (showValues) {
      selection
        .append('g')
        .attr('class', 'ig-values')
        .selectAll('text')
        .data(
          d.data[1].filter(
            (b) =>
              horizontal ||
              barScale.bandwidth() >= textWidth(formatValue(b.size)) + 2
          )
        )
        .join('text')
        .attr('class', 'ig-label')
        .attr('font-family', 'Arial, sans-serif')
        .attr('font-size', 10)
        .attr('font-weight', 600)
        .attr('fill', '#1b1f27')
        .attr('x', (b) =>
          horizontal
            ? sizeScale(b.size) + (b.size < 0 ? -5 : 5)
            : setScale(b.groups) + barScale(b.bars) + barScale.bandwidth() / 2
        )
        .attr('y', (b) =>
          horizontal
            ? setScale(b.groups) + barScale(b.bars) + barScale.bandwidth() / 2
            : sizeScale(b.size) + (b.size < 0 ? 12 : -5)
        )
        .attr('dy', horizontal ? '0.35em' : null)
        .attr(
          'text-anchor',
          horizontal ? (b) => (b.size < 0 ? 'end' : 'start') : 'middle'
        )
        .text((b) => formatValue(b.size))
    }

    if (horizontal) {
      selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + serieHeight + ')')
        .call(
          d3
            .axisBottom(sizeScale)
            .ticks(Math.max(2, Math.floor(serieWidth / (tickWidth + 24))))
        )

      selection
        .append('g')
        .attr('id', 'yAxis')
        .attr('transform', 'translate(' + sizeScale(0) + ',0)')
        .call(d3.axisLeft(setScale).tickSizeOuter(0))
        // with negative bars, the names go to the edge of the plot, clear of the bars
        .call((g) => {
          if (negative) g.selectAll('.tick text').attr('x', -9 - sizeScale(0))
        })
        .call((g) =>
          g
            .append('text')
            .attr('x', 0)
            .attr('y', -8)
            .attr('text-anchor', 'start')
            .attr('display', showTitles ? null : 'none')
            .text(mapping.groups.value)
            .styles(styles.axisLabel)
        )
    } else {
      selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + sizeScale(0) + ')')
        .call(d3.axisBottom(setScale).tickSizeOuter(0))
        .call((g) => {
          // with negative bars, the names go to the bottom of the plot, clear of the bars
          const lift = sizeScale.domain()[0] < 0 ? serieHeight - sizeScale(0) : 0
          if (turnLabels) {
            g.selectAll('.tick text')
              .attr('transform', `translate(0,${lift}) rotate(-45)`)
              .attr('text-anchor', 'end')
              .attr('dx', '-0.4em')
              .attr('dy', '0.2em')
          } else if (lift) {
            g.selectAll('.tick text').attr('transform', `translate(0,${lift})`)
          }
        })
        // the title of the sets, centred under the names
        .call((g) =>
          g
            .append('text')
            .attr('x', serieWidth / 2)
            .attr('y', serieHeight - sizeScale(0) + tickBlock + 12)
            .attr('text-anchor', 'middle')
            .attr('display', showTitles ? null : 'none')
            .text(mapping.groups.value)
            .styles(styles.axisLabel)
        )

      selection
        .append('g')
        .attr('id', 'yAxis')
        .call(d3.axisLeft(sizeScale).tickSizeOuter(0))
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

    chartLegend.addColor('Colors', colorScale)

    legendLayer.call(chartLegend)
  }
}
