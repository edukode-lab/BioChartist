import * as d3 from 'd3'
import { legend, dateFormats } from '@rawgraphs/rawgraphs-core'
import * as d3Gridding from 'd3-gridding'
import '../d3-styles.js'

// a bar's value as written on the bar: whole numbers as they are, others with up to 2 decimals
const formatValue = (v) =>
  Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v)

// width of a text in the label font, to know before drawing how much room the names need
function textWidth(text, size = 11) {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = `${size}px Arial, sans-serif`
    return ctx.measureText(String(text)).width
  } catch (e) {
    return String(text).length * size * 0.55
  }
}

// a name cut to a width, with an ellipsis
function fitText(text, maxWidth, size) {
  const full = String(text)
  if (textWidth(full, size) <= maxWidth) return full
  let end = full.length
  while (end > 1 && textWidth(full.slice(0, end) + '…', size) > maxWidth) end--
  return full.slice(0, end) + '…'
}

// angles run clockwise from 12 o'clock
const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)]
// where a text anchored at a point of the circle should extend so it leaves the circle
const anchorAt = (a) => {
  const s = Math.sin(a)
  return s > 0.3 ? 'start' : s < -0.3 ? 'end' : 'middle'
}

const pt = (r, a) => polar(r, a).map((v) => +v.toFixed(2)).join(',')

// A ring from 12 o'clock to `end`. Rounded: only the far end is a half circle, the start stays square
// (d3's cornerRadius would round all four corners). The half circle ends exactly at `end`.
function ringPath(inner, outer, end, round) {
  if (!round) return d3.arc().innerRadius(inner).outerRadius(outer).startAngle(0).endAngle(end)()
  const cap = (outer - inner) / 2
  const mid = (inner + outer) / 2
  const stop = Math.max(0, end - cap / mid) // where the half circle starts
  const big = stop > Math.PI ? 1 : 0
  return (
    `M${pt(outer, 0)}A${outer},${outer} 0 ${big} 1 ${pt(outer, stop)}` +
    `A${cap},${cap} 0 0 1 ${pt(inner, stop)}` +
    `A${inner},${inner} 0 ${big} 0 ${pt(inner, 0)}Z`
  )
}

// A spoke from `inner` to `outer`. Rounded: only the two corners at the outer end.
function spokePath(inner, outer, from, to, round) {
  if (!round) return d3.arc().innerRadius(inner).outerRadius(outer).startAngle(from).endAngle(to)()
  const r = Math.max(0, Math.min(8, ((to - from) * outer) / 2, (outer - inner) / 2))
  const d = r / outer
  const bigOuter = to - from - 2 * d > Math.PI ? 1 : 0
  const bigInner = to - from > Math.PI ? 1 : 0
  return (
    `M${pt(inner, from)}L${pt(outer - r, from)}` +
    `A${r},${r} 0 0 1 ${pt(outer, from + d)}` +
    `A${outer},${outer} 0 ${bigOuter} 1 ${pt(outer, to - d)}` +
    `A${r},${r} 0 0 1 ${pt(outer - r, to)}` +
    `L${pt(inner, to)}` +
    `A${inner},${inner} 0 ${bigInner} 0 ${pt(inner, from)}Z`
  )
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
    showLegend,
    legendWidth,
    // chart options
    layout,
    sortBarsBy,
    totalAngle,
    innerDiameter,
    padding,
    roundedEnds,
    showTracks,
    showScale,
    showValues,
    // series options
    useSameScale,
    columnsNumber,
    sortSeriesBy,
    showSeriesLabels,
    // color options
    colorScale,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }
  const rings = layout !== 'spokes'

  // a bar cannot go backwards round the circle
  data.forEach((d) => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative')
    }
  })

  if (mapping.bars.dataType.type === 'date') {
    const timeFormat = d3.timeFormat(
      dateFormats[mapping.bars.dataType.dateFormat]
    )
    data.forEach((d) => {
      d.bars = timeFormat(Date.parse(d.bars))
    })
  }

  // one circle per series
  const nestedData = d3
    .groups(data, (d) => d.series)
    .map((d) => ({ data: d, totalSize: d3.sum(d[1], (b) => b.size) }))

  const seriesSortings = {
    totalDescending: (a, b) => d3.descending(a.totalSize, b.totalSize),
    totalAscending: (a, b) => d3.ascending(a.totalSize, b.totalSize),
    name: (a, b) => d3.ascending(a.data[0], b.data[0]),
  }
  nestedData.sort(seriesSortings[sortSeriesBy] || seriesSortings.totalDescending)

  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const gridding = d3Gridding
    .gridding()
    .size([width, height])
    .mode('grid')
    .padding(0) // no padding, margins are applied inside
    .cols(mapping.series.value ? columnsNumber : 1)

  const griddingData = gridding(nestedData)

  const svg = d3.select(svgNode).append('g').attr('id', 'viz')

  const series = svg
    .selectAll('g')
    .data(griddingData)
    .join('g')
    .attr('id', (d) => d.data[0])
    .attr('transform', (d) => 'translate(' + d.x + ',' + d.y + ')')

  // the same bars in the same order in every circle
  const barsSortings = {
    totalDescending: (a, b) => d3.descending(a[1], b[1]),
    totalAscending: (a, b) => d3.ascending(a[1], b[1]),
    name: (a, b) => d3.ascending(a[0], b[0]),
    original: () => 0,
  }
  const barsDomain = d3
    .rollups(
      data,
      (v) => d3.sum(v, (d) => d.size),
      (d) => d.bars
    )
    .sort(barsSortings[sortBarsBy] || barsSortings.totalDescending)
    .map((d) => d[0])

  const globalMax = d3.max(data, (d) => d.size) || 1
  const sweep = (rings ? totalAngle : 360) * (Math.PI / 180)
  const hole = Math.max(0, innerDiameter / 2)
  const nameSize = 11
  const titleRoom = showSeriesLabels && mapping.series.value ? 16 : 0
  // names of the bars stand outside a radial-bars circle: it leaves them room (at most 40 % of the half)
  const widestName = d3.max(barsDomain, (b) => textWidth(b, nameSize)) || 0

  series.each(function (d) {
    const cellW = d.width - margin.left - margin.right
    const cellH = d.height - margin.top - margin.bottom - titleRoom
    const half = Math.max(30, Math.min(cellW, cellH) / 2)
    const cx = margin.left + cellW / 2
    const cy = margin.top + titleRoom + cellH / 2

    const bars = d.data[1].filter((b) => barsDomain.includes(b.bars))
    const seriesMax = d3.max(bars, (b) => b.size) || 1
    // nice: the scale ends on a round number, and the longest bar may stop short of the full sweep
    const valueScale = d3
      .scaleLinear()
      .domain([0, useSameScale ? globalMax : seriesMax])
      .nice(4)

    // room outside the circle: the names of the radial bars, or the numbers at the end of the scale
    // (names that would be cut to a few letters are left out: the colours and the legend say which is which)
    const namesRoom = Math.min(widestName + 12, half * 0.4)
    const namesFit = namesRoom - 8 >= 36
    const outsideRoom = rings
      ? showScale
        ? 16
        : 4
      : namesFit
      ? namesRoom
      : 8
    const outer = Math.max(hole + 24, half - outsideRoom)

    const g = d3
      .select(this)
      .append('g')
      .attr('class', 'ig-radial')
      .attr('transform', `translate(${cx},${cy})`)

    const n = barsDomain.length

    if (rings) {
      /*
        CONCENTRIC RINGS: one ring per bar, the longest category outside; its length is an angle
      */
      const step = (outer - hole) / n
      const band = d3
        .scaleBand()
        .domain(barsDomain)
        .range([outer, hole])
        .padding(Math.min(0.4, padding / Math.max(1, step)))
      const bw = band.bandwidth()
      const angle = valueScale.copy().range([0, sweep])

      if (showScale) {
        const scale = g.append('g').attr('class', 'ig-scale')
        const ticks = angle.ticks(5)
        const fmt = angle.tickFormat(5)
        scale
          .selectAll('line')
          .data(ticks)
          .join('line')
          .attr('x1', (t) => polar(hole, angle(t))[0])
          .attr('y1', (t) => polar(hole, angle(t))[1])
          .attr('x2', (t) => polar(outer, angle(t))[0])
          .attr('y2', (t) => polar(outer, angle(t))[1])
          .attr('stroke', '#ccc')
          .attr('stroke-width', 1)
        scale
          .selectAll('text')
          .data(ticks)
          .join('text')
          .attr('x', (t) => polar(outer + 6, angle(t))[0])
          .attr('y', (t) => polar(outer + 6, angle(t))[1])
          .attr('text-anchor', (t) => anchorAt(angle(t)))
          .attr('dy', (t) => (Math.cos(angle(t)) > 0.3 ? '0' : Math.cos(angle(t)) < -0.3 ? '0.8em' : '0.35em'))
          .attr('font-family', 'Arial, sans-serif')
          .attr('font-size', 10)
          .attr('fill', '#7b7b7b')
          .text((t) => fmt(t))
      }

      const ringArc = (name, to) => ringPath(band(name), band(name) + bw, to, roundedEnds)

      if (showTracks) {
        // greys are structure to the app: the colours chosen for the data never reach them
        g.append('g')
          .attr('class', 'ig-tracks')
          .selectAll('path')
          .data(barsDomain.map((b) => ({ bars: b })))
          .join('path')
          .attr('d', (b) => ringArc(b.bars, sweep))
          .attr('fill', '#000')
          .attr('fill-opacity', 0.06)
      }

      g.append('g')
        .attr('class', 'bars')
        .selectAll('path')
        .data(bars.filter((b) => b.size > 0))
        .join('path')
        .attr('class', 'ig-radial-mark')
        .attr('id', (b) => b.series + ' - ' + b.bars)
        .attr('d', (b) => ringArc(b.bars, angle(b.size)))
        .attr('fill', (b) => colorScale(b.color))

      // names at the start of each ring, in the quarter the sweep leaves free; thin rings have no room for them
      const fontSize = Math.max(8, Math.min(12, bw * 0.72))
      g.append('g')
        .attr('class', 'ig-names')
        .selectAll('text')
        .data(step >= 10 ? barsDomain : [])
        .join('text')
        .attr('class', 'ig-label')
        .attr('x', -6)
        .attr('y', (b) => -(band(b) + bw / 2))
        .attr('dy', '0.35em')
        .attr('text-anchor', 'end')
        .attr('font-family', 'Arial, sans-serif')
        .attr('font-size', fontSize)
        .attr('fill', '#1b1f27')
        .text((b) => fitText(b, outer * 0.95, fontSize))

      if (showValues) {
        g.append('g')
          .attr('class', 'ig-values')
          .selectAll('text')
          .data(bars.filter((b) => b.size > 0))
          .join('text')
          .attr('class', 'ig-label')
          .attr('font-family', 'Arial, sans-serif')
          .attr('font-size', Math.max(8, Math.min(11, bw * 0.7)))
          .attr('font-weight', 600)
          .attr('fill', '#1b1f27')
          .each(function (b) {
            // just past the end of the bar, along the direction it was growing
            const a = angle(b.size)
            const [px, py] = polar(band(b.bars) + bw / 2, a)
            const tx = Math.cos(a)
            const ty = Math.sin(a)
            d3.select(this)
              .attr('x', px + tx * 6)
              .attr('y', py + ty * 6)
              .attr('dy', '0.35em')
              .attr('text-anchor', anchorAt(Math.atan2(tx, -ty)))
              .text(formatValue(b.size))
          })
      }
    } else {
      /*
        RADIAL BARS: one spoke per bar around the whole circle; its length is a radius
      */
      // a free wedge at 12 o'clock keeps the numbers of the scale clear of the bars
      const gap = showScale ? 0.12 : 0
      const midR = (hole + outer) / 2
      const stepPx = ((sweep - 2 * gap) * midR) / n
      const angleBand = d3
        .scaleBand()
        .domain(barsDomain)
        .range([gap, sweep - gap])
        .padding(Math.min(0.4, padding / Math.max(1, stepPx)))
      const bwAngle = angleBand.bandwidth()
      // the number at the tip of the longest bar needs room before the names
      const valueRoom = showValues
        ? Math.min(
            half * 0.3,
            (d3.max(bars, (b) => textWidth(formatValue(b.size), 10)) || 0) + 10
          )
        : 0
      const radius = valueScale
        .copy()
        .range([hole, Math.max(hole + 20, outer - valueRoom)])

      if (showScale) {
        const scale = g.append('g').attr('class', 'ig-scale')
        const ticks = radius.ticks(4).filter((t) => t > 0)
        const fmt = radius.tickFormat(4)
        scale
          .selectAll('circle')
          .data(ticks)
          .join('circle')
          .attr('r', (t) => radius(t))
          .attr('fill', 'none')
          .attr('stroke', '#ccc')
          .attr('stroke-width', 1)
        // numbers on the circles, as many as fit one above the other
        let lastShown = hole
        const labelled = ticks.filter((t) => {
          if (radius(t) - lastShown < 14) return false
          lastShown = radius(t)
          return true
        })
        scale
          .selectAll('text')
          .data(labelled)
          .join('text')
          .attr('x', 0)
          .attr('y', (t) => -radius(t) - 2)
          .attr('text-anchor', 'middle')
          .attr('font-family', 'Arial, sans-serif')
          .attr('font-size', 10)
          .attr('fill', '#7b7b7b')
          .text((t) => fmt(t))
      }

      g.append('g')
        .attr('class', 'bars')
        .selectAll('path')
        .data(bars.filter((b) => b.size > 0))
        .join('path')
        .attr('class', 'ig-radial-mark')
        .attr('id', (b) => b.series + ' - ' + b.bars)
        .attr('d', (b) =>
          spokePath(hole, radius(b.size), angleBand(b.bars), angleBand(b.bars) + bwAngle, roundedEnds)
        )
        .attr('fill', (b) => colorScale(b.color))

      // names around the circle, turned so they read from the centre outwards
      const nameRoom = Math.max(20, outsideRoom - 8)
      g.append('g')
        .attr('class', 'ig-names')
        .selectAll('text')
        .data(namesFit ? barsDomain : [])
        .join('text')
        .attr('class', 'ig-label')
        .attr('font-family', 'Arial, sans-serif')
        .attr('font-size', nameSize)
        .attr('fill', '#1b1f27')
        .attr('dy', '0.35em')
        .each(function (b) {
          const mid = angleBand(b) + bwAngle / 2
          const right = Math.sin(mid) >= 0
          const deg = (mid * 180) / Math.PI
          d3.select(this)
            .attr(
              'transform',
              right
                ? `rotate(${deg - 90}) translate(${outer + 6},0)`
                : `rotate(${deg + 90}) translate(${-(outer + 6)},0)`
            )
            .attr('text-anchor', right ? 'start' : 'end')
            .text(fitText(b, nameRoom, nameSize))
        })

      if (showValues) {
        g.append('g')
          .attr('class', 'ig-values')
          .selectAll('text')
          .data(bars.filter((b) => b.size > 0))
          .join('text')
          .attr('class', 'ig-label')
          .attr('font-family', 'Arial, sans-serif')
          .attr('font-size', 10)
          .attr('font-weight', 600)
          .attr('fill', '#1b1f27')
          .each(function (b) {
            const mid = angleBand(b.bars) + bwAngle / 2
            const [px, py] = polar(radius(b.size) + 5, mid)
            d3.select(this)
              .attr('x', px)
              .attr('y', py)
              .attr('text-anchor', anchorAt(mid))
              .attr('dy', Math.cos(mid) > 0.3 ? '0' : Math.cos(mid) < -0.3 ? '0.8em' : '0.35em')
              .text(formatValue(b.size))
          })
      }
    }

    if (showSeriesLabels && mapping.series.value) {
      d3.select(this)
        .append('text')
        .text(d.data[0])
        .attr('y', 4)
        .attr('x', 4)
        .styles(styles.seriesLabel)
    }
  })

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
