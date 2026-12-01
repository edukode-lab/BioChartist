import * as d3 from 'd3'
import { legend, dateFormats } from '@rawgraphs/rawgraphs-core'
import * as d3Gridding from 'd3-gridding'
import '../d3-styles.js'
import { manualRange } from '../charts-utils'
import {
  drawBrackets,
  placeBrackets,
  runSignificance,
  shownPairs,
  sigNoteTextFor,
} from '../significance/marks'
import { drawRefLine, refOptions } from '../refline'
import { errorOf, summarize } from '../significance/stats'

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
    padding,
    barWidth,
    barsOrientation,
    valueManual,
    valueMin,
    valueMax,
    sortBarsBy,
    // significance
    sigTest,
    sigLabel,
    sigShowNs,
    sigNote,
    errorKind,
    refShow,
    refValue,
    refLabel,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    showValues,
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
  const horizontalBars = { horizontal: true, vertical: false }[barsOrientation]

  if (mapping.bars.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(
      dateFormats[mapping.bars.dataType.dateFormat]
    )
    // use it to format date
    data.forEach((d) => {
      d.bars = timeFormat(Date.parse(d.bars))
    })
  }

  // create nest structure
  const nestedData = d3
    .groups(data, (d) => d.series)
    .map((d) => ({ data: d, totalSize: d3.sum(d[1], (d) => d.size) }))

  // series sorting functions
  const seriesSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalSize, b.totalSize)
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalSize, b.totalSize)
    },
    name: function (a, b) {
      return d3.ascending(a.data[0], b.data[0])
    },
  }
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy])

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

  const series = svg
    .selectAll('g')
    .data(griddingData)
    .join('g')
    .attr('id', (d) => d.data[0])
    .attr('transform', (d) => 'translate(' + d.x + ',' + d.y + ')')

  // value domain
  let originalDomain = d3.extent(data, (d) => d.size)
  let sizeDomain =
    originalDomain[0] > 0 ? [0, originalDomain[1]] : originalDomain

  // bars sorting functions
  const barsSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a[1], b[1])
    },
    totalAscending: function (a, b) {
      return d3.ascending(a[1], b[1])
    },
    name: function (a, b) {
      return d3.ascending(a[0], b[0])
    },
    original: function (a, b) {
      return true
    },
  }
  // bars domain
  const barsDomain = d3
    .rollups(
      data,
      (v) => d3.sum(v, (d) => d.size),
      (d) => d.bars
    )
    .sort(barsSortings[sortBarsBy])
    .map((d) => d[0])

  // BioChartist: significance of the bars. What is compared are the values behind each bar (the size
  // column of the original rows), so the bars must show their mean or median to match the test.
  const sizeCol = mapping.size.value ? [].concat(mapping.size.value)[0] : null
  const barCol = [].concat(mapping.bars.value)[0]
  const seriesCol = mapping.series.value ? [].concat(mapping.series.value)[0] : null
  const sizeAgg = sizeCol ? mapping.size.config.aggregation : null
  const aggOk = sizeAgg === 'mean' || sizeAgg === 'median'
  const sigAsked = sigTest !== 'none' && !!sizeCol && mapping.bars.dataType.type !== 'date'
  const noSig = { test: 'none', anova: null, pairs: [] }
  const sigOf = new Map(
    nestedData.map((n) => {
      if (!sigAsked || !aggOk) return [n.data[0], noSig]
      const groups = barsDomain.map((name) => ({
        name,
        values: (originalData || [])
          .filter(
            (r) =>
              String(r[barCol]) === String(name) &&
              (!seriesCol || String(r[seriesCol]) === String(n.data[0]))
          )
          .map((r) => r[sizeCol]),
      }))
      return [n.data[0], runSignificance(groups, sigTest)]
    })
  )
  // BioChartist: error bars from the values behind each bar. SD, SE and CI go with a mean; the
  // quartiles go with a median
  const errAsked = ['sd', 'se', 'ci95', 'iqr'].includes(errorKind)
  const errNeeds = errorKind === 'iqr' ? 'median' : 'mean'
  const errOk = errAsked && sizeAgg === errNeeds
  // the two ends of the error bar of a bar, or null when there is nothing to draw
  const errorEnds = (values, size) => {
    if (errorKind === 'iqr') {
      const v = values.filter((x) => typeof x === 'number' && Number.isFinite(x))
      return v.length > 1 ? [d3.quantile(v, 0.25), d3.quantile(v, 0.75)] : null
    }
    const e = errorOf(summarize(values), errorKind)
    return Number.isFinite(e) ? [size - e, size + e] : null
  }
  const errOf = new Map(
    nestedData.map((n) => [
      n.data[0],
      new Map(
        n.data[1].map((b) => {
          if (!errOk) return [b.bars, null]
          const values = (originalData || [])
            .filter(
              (r) =>
                String(r[barCol]) === String(b.bars) &&
                (!seriesCol || String(r[seriesCol]) === String(n.data[0]))
            )
            .map((r) => r[sizeCol])
          return [b.bars, errorEnds(values, b.size)]
        })
      ),
    ])
  )
  // the bar and its error bar: where the value ends, on the side the bar points to
  const endOf = (panel, b) => {
    const ends = (errOf.get(panel) || new Map()).get(b.bars)
    return ends ? (b.size < 0 ? Math.min(b.size, ends[0]) : Math.max(b.size, ends[1])) : b.size
  }
  if (errOk) {
    const ends = nestedData.flatMap((n) =>
      n.data[1].flatMap((b) => errOf.get(n.data[0]).get(b.bars) || [])
    )
    sizeDomain = d3.extent([...sizeDomain, ...ends])
  }
  const sigNeedsMean = sigAsked && !aggOk
  const noteTests = (sigNeedsMean
    ? ['needs-mean']
    : [...new Set([...sigOf.values()].map((q) => q.test).filter((t) => t !== 'none'))]
  ).concat(errOk ? ['err-' + errorKind] : errAsked ? [`errors-need-${errNeeds}`] : [])
  const noteHasTest = noteTests.some((t) => !t.startsWith('err') && t !== 'needs-mean')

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

  series.each(function (d, seriesIndex) {
    // make a local selection for each serie
    // horizontal bars: the names of the bars sit on the left; the plot gives them the room
    // the left margin does not have
    const widest = d3.max(barsDomain, (b) => textWidth(b)) || 0
    const extraLeft = horizontalBars ? Math.max(0, widest + 14 - margin.left) : 0

    const selection = d3
      .select(this)
      .append('g')
      .attr(
        'transform',
        'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')'
      )

    // compute each serie width and height
    const seriesWidth = d.width - margin.right - margin.left - extraLeft

    // The axis titles used to sit over the bars. The one under the plot goes
    // below the tick labels (turned when the names would touch) and the plot
    // gives it the room the bottom margin does not have.
    const valueTitle = mapping['size'].value
      ? `${mapping['size'].value} [${mapping.size.config.aggregation}]`
      : ''
    const showTitles = seriesIndex === 0 || repeatAxesLabels
    const bottomTitle = horizontalBars ? valueTitle : mapping['bars'].value
    const turnLabels =
      !horizontalBars && widest + 6 > seriesWidth / barsDomain.length
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15
    const showNote = sigNote && showTitles && noteTests.length > 0
    const titleBlock = (showTitles && bottomTitle ? 16 : 0) + (showNote ? 14 : 0)
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom)
    const seriesHeight = d.height - margin.top - margin.bottom - extraBottom

    // check if padding is too high and leave no space for bars
    if (
      padding * barsDomain.length >
      (horizontalBars ? seriesHeight : seriesWidth)
    ) {
      throw new Error(
        'Padding is too high, decrase it in the panel "chart" > "Padding"'
      )
    }
    // scales
    const barScale = d3
      .scaleBand()
      .range([0, horizontalBars ? seriesHeight : seriesWidth])
      .domain(barsDomain)
    // a set bar width (% of the space of each bar) replaces the padding in pixels
    if (barWidth > 0) {
      const gap = 1 - Math.min(100, barWidth) / 100
      barScale.paddingInner(gap).paddingOuter(gap / 2)
    } else {
      //convert padding from px to percentage
      barScale.padding(
        padding /
          ((horizontalBars ? seriesHeight : seriesWidth) / barsDomain.length)
      )
    }

    // bars start at zero, or their lengths would not be proportional to the values
    const [seriesMin, seriesMax] = d3.extent(d.data[1], (d) => d.size)
    const ends = errOk
      ? d.data[1].flatMap((b) => {
          const e = errOf.get(d.data[0]).get(b.bars)
          return Number.isFinite(e) ? [b.size - e, b.size + e] : []
        })
      : []
    const seriesDomain = [Math.min(0, seriesMin, ...ends), Math.max(0, seriesMax, ...ends)]

    // values written at the end of horizontal bars need room on the right
    const valueRoom =
      showValues && horizontalBars
        ? (d3.max(d.data[1], (b) => textWidth(formatValue(b.size))) || 0) + 8
        : 0

    // a range typed by hand cuts the bars at its ends (the axis does not start at 0 then)
    const valueRange = manualRange(valueManual, valueMin, valueMax)
    const sizeScale = d3
      .scaleLinear()
      .domain(valueRange || (useSameScale ? sizeDomain : seriesDomain))
    if (valueRange) sizeScale.clamp(true)
    else sizeScale.nice()
    sizeScale
      .range(horizontalBars ? [0, seriesWidth - valueRoom] : [seriesHeight, 0])

    // brackets beside the bars (above them, or to the right of horizontal bars), with room made for them
    const panelSig = sigOf.get(d.data[0]) || noSig
    const brackets = placeBrackets({
      pairs: shownPairs(panelSig, sigShowNs),
      centerOf: (i) => barScale(barsDomain[i]) + barScale.bandwidth() / 2,
      topOf: (i) =>
        d3.max(
          d.data[1].filter((b) => b.bars === barsDomain[i]),
          (b) => Math.max(0, b.size, endOf(d.data[0], b))
        ),
      yScale: sizeScale,
      chartHeight: horizontalBars ? seriesWidth : seriesHeight,
      orientation: horizontalBars ? 'right' : 'up',
      gap: showValues ? 22 : 10,
      labelRoom: sigLabel === 'p' ? 52 : 28,
    })

    const bars = selection
      .append('g')
      .attr('class', 'bars')
      .selectAll('rect')
      .data((d) => d.data[1])
      .join('rect')
      .attr('class', 'ig-bar-mark')
      .attr('id', (d) => d.series + ' - ' + d.bars)
      .attr('x', (d) => {
        return horizontalBars
          ? sizeScale(Math.min(0, d.size))
          : barScale(d.bars)
      })
      .attr('y', (d) => {
        return horizontalBars
          ? barScale(d.bars)
          : sizeScale(Math.max(0, d.size))
      })
      .attr('height', (d) => {
        return horizontalBars
          ? barScale.bandwidth()
          : Math.abs(sizeScale(d.size) - sizeScale(0))
      })
      .attr('width', (d) => {
        return horizontalBars
          ? Math.abs(sizeScale(d.size) - sizeScale(0))
          : barScale.bandwidth()
      })
      .attr('fill', (d) => colorScale(d.color))

    // error bars: a line through the value with a cap at each end
    if (errOk) {
      const errs = errOf.get(d.data[0])
      const cap = Math.min(barScale.bandwidth() * 0.35, 8)
      const layer = selection.append('g').attr('class', 'ig-errorbars')
      d.data[1].forEach((b) => {
        const ends = errs.get(b.bars)
        if (!ends) return
        const mid = barScale(b.bars) + barScale.bandwidth() / 2
        const lo = sizeScale(ends[0])
        const hi = sizeScale(ends[1])
        layer
          .append('path')
          .attr('class', 'ig-errorbar')
          .attr(
            'd',
            horizontalBars
              ? `M${lo},${mid}H${hi}M${lo},${mid - cap}V${mid + cap}M${hi},${mid - cap}V${mid + cap}`
              : `M${mid},${lo}V${hi}M${mid - cap},${lo}H${mid + cap}M${mid - cap},${hi}H${mid + cap}`
          )
          .attr('stroke', '#1b1f27')
          .attr('stroke-width', 1.4)
          .attr('fill', 'none')
      })
    }

    // the value at the free end of each bar (past the end for negative values)
    if (showValues) {
      selection
        .append('g')
        .attr('class', 'ig-values')
        .selectAll('text')
        .data((d) => d.data[1])
        .join('text')
        .attr('class', 'ig-label')
        .attr('font-family', 'Arial, sans-serif')
        .attr('font-size', 10)
        .attr('font-weight', 600)
        .attr('fill', '#1b1f27')
        .attr('x', (b) =>
          horizontalBars
            ? sizeScale(endOf(d.data[0], b)) + (b.size < 0 ? -5 : 5)
            : barScale(b.bars) + barScale.bandwidth() / 2
        )
        .attr('y', (b) =>
          horizontalBars
            ? barScale(b.bars) + barScale.bandwidth() / 2
            : sizeScale(endOf(d.data[0], b)) + (b.size < 0 ? 12 : -5)
        )
        .attr('dy', horizontalBars ? '0.35em' : null)
        .attr('text-anchor', horizontalBars ? (d) => (d.size < 0 ? 'end' : 'start') : 'middle')
        .text((b) => formatValue(b.size))
    }

    if (horizontalBars) {
      const xAxis = selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + seriesHeight + ')')
        .call(d3.axisBottom(sizeScale))
        .call((g) =>
          g
            .append('text')
            .attr('font-family', 'Arial, sans-serif')
            .attr('font-size', 10)
            .attr('x', seriesWidth / 2)
            .attr('y', tickBlock + 12)
            .attr('fill', 'black')
            .attr('font-weight', 'bold')
            .attr('text-anchor', 'middle')
            .attr('display', showTitles ? null : 'none')
            .text(valueTitle)
        )

      const yAxis = selection
        .append('g')
        .attr('id', 'yAxis')
        .attr('transform', 'translate(' + sizeScale(0) + ',0)')
        .call(d3.axisLeft(barScale).tickSizeOuter(0))
        // with negative bars, the names go to the edge of the plot, clear of the bars
        .call((g) => {
          if (sizeScale.domain()[0] < 0) {
            g.selectAll('.tick text').attr('x', -9 - sizeScale(0))
          }
        })
        .call((g) =>
          g
            .append('text')
            .attr('font-family', 'Arial, sans-serif')
            .attr('font-size', 10)
            .attr('x', 0)
            .attr('y', -8)
            .attr('fill', 'black')
            .attr('font-weight', 'bold')
            .attr('text-anchor', 'start')
            .attr('display', showTitles ? null : 'none')
            .text(mapping['bars'].value)
        )
    } else {
      const xAxis = selection
        .append('g')
        .attr('id', 'xAxis')
        .attr('transform', 'translate(0,' + sizeScale(0) + ')')
        .call(d3.axisBottom(barScale).tickSizeOuter(0))
        .call((g) => {
          // with negative bars, the names go to the bottom of the plot, clear of the bars
          const lift = sizeScale.domain()[0] < 0 ? seriesHeight - sizeScale(0) : 0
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
        .call((g) =>
          g
            .append('text')
            .attr('x', seriesWidth / 2)
            .attr('y', seriesHeight - sizeScale(0) + tickBlock + 12)
            .attr('text-anchor', 'middle')
            .attr('display', showTitles ? null : 'none')
            .text(mapping['bars'].value)
            .styles(styles.axisLabel)
        )

      const yAxis = selection
        .append('g')
        .attr('id', 'yAxis')
        .call(d3.axisLeft(sizeScale))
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

    if (refShow) {
      drawRefLine(selection, {
        scale: sizeScale,
        value: refValue,
        label: refLabel,
        length: horizontalBars ? seriesHeight : seriesWidth,
        styles,
        horizontal: horizontalBars,
      })
    }

    drawBrackets(selection, brackets, {
      sigLabel,
      styles,
      orientation: horizontalBars ? 'right' : 'up',
    })

    // the test named under the plot, as journals ask for it
    if (showNote) {
      selection
        .append('text')
        .attr('class', 'ig-sig-note')
        .attr('data-test', noteTests.join(','))
        .attr('data-stars', sigLabel === 'p' || !noteHasTest ? '0' : '1')
        .styles(styles.labelSecondary)
        .attr('x', 0)
        .attr('y', seriesHeight + tickBlock + 12 + (showTitles && bottomTitle ? 14 : 0))
        .text(sigNoteTextFor(noteTests, sigLabel))
    }

    if (showSeriesLabels) {
      d3.select(this)
        .append('text')
        .text((d) => d.data[0])
        .attr('y', 4)
        .attr('x', 4)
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

    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale)
    }

    legendLayer.call(chartLegend)
  }
}

// auto format time scale if used as axis:

function multiFormat(date) {
  const formatMillisecond = d3.timeFormat('.%L'),
    formatSecond = d3.timeFormat(':%S'),
    formatMinute = d3.timeFormat('%I:%M'),
    formatHour = d3.timeFormat('%I %p'),
    formatDay = d3.timeFormat('%a %d'),
    formatWeek = d3.timeFormat('%b %d'),
    formatMonth = d3.timeFormat('%B'),
    formatYear = d3.timeFormat('%Y')

  return (d3.timeSecond(date) < date
    ? formatMillisecond
    : d3.timeMinute(date) < date
    ? formatSecond
    : d3.timeHour(date) < date
    ? formatMinute
    : d3.timeDay(date) < date
    ? formatHour
    : d3.timeMonth(date) < date
    ? d3.timeWeek(date) < date
      ? formatDay
      : formatWeek
    : d3.timeYear(date) < date
    ? formatMonth
    : formatYear)(date)
}
