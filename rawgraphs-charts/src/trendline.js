// BioChartist: trend lines over the points of a chart (bubbles, lines): a straight line fitted by
// least squares with its band, and a moving average. The fit is the one of the regression chart.
import * as d3 from 'd3'
import { fitCurve, curveXs, polynomialText, SHAPES } from './curves'

/** The options that switch a fitted line on in the scatter plots. */
export const trendOptions = {
  trendLine: {
    type: 'boolean',
    label: 'Show a trend line',
    default: false,
    group: 'chart',
  },
  trendShape: {
    type: 'text',
    label: 'Shape of the trend',
    group: 'chart',
    options: SHAPES,
    default: 'linear',
    disabled: { trendLine: false },
  },
  trendSpan: {
    type: 'number',
    label: 'Share of points in each local fit (LOWESS)',
    default: 0.66,
    group: 'chart',
    disabled: { trendLine: false },
  },
  trendBand: {
    type: 'text',
    label: 'Band around the trend line',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: '95% confidence interval of the line', value: 'confidence' },
      { label: '95% prediction interval', value: 'prediction' },
      { label: '±1 standard deviation of the residuals', value: 'sd' },
    ],
    default: 'confidence',
    disabled: { trendLine: false },
  },
  trendStats: {
    type: 'boolean',
    label: 'Write the equation, R², p and n over the plot',
    default: false,
    group: 'chart',
    disabled: { trendLine: false },
  },
}

/** "y = 1.23·x + 4.5" with the sign of the intercept in the middle. */
export const equationText = (fit, yName = 'y', xName = 'x') => {
  const f = (v) => (Math.abs(v) >= 100 || Math.abs(v) < 0.01 ? v.toPrecision(3) : String(+v.toFixed(2)))
  const minus = (text) => text.replace('-', '−')
  const sign = fit.intercept < 0 ? '−' : '+'
  return `${yName} = ${minus(f(fit.slope))}·${xName} ${sign} ${f(Math.abs(fit.intercept))}`
}
export const pValueText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)

/** Half width of the band at a point of the fitted line. */
export const bandHalf = (e, kind) => (kind === 'prediction' ? e.pi : kind === 'sd' ? e.sd : e.ci)

/** The numbers of a fitted curve, for the line written over the plot. */
export function fitSummary(fit, yName = 'y', xName = 'x') {
  if (fit.kind === 'lowess') return [`LOWESS ${+fit.span.toFixed(2)}`, `n = ${fit.n}`]
  const equation = fit.kind === 'polynomial' ? polynomialText(fit.coefficients, yName, xName) : equationText(fit, yName, xName)
  return [equation, `R² = ${fit.r2.toFixed(3)}`, pValueText(fit.p), `n = ${fit.n}`]
}

/**
 * Moving average of y over a centred window of `size` points (shorter at the ends), as
 * pandas rolling(size, center=True, min_periods=1).mean() once the points are sorted by x.
 * @param {{x: number, y: number}[]} points
 */
export function movingAverage(points, size) {
  const sorted = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x)
  const w = Math.max(1, Math.round(size) || 1)
  const before = Math.floor(w / 2)
  const after = w - 1 - before
  return sorted.map((p, i) => {
    const slice = sorted.slice(Math.max(0, i - before), Math.min(sorted.length, i + after + 1))
    return { x: p.x, y: slice.reduce((a, q) => a + q.y, 0) / slice.length }
  })
}

/**
 * Draw the fitted line (and its band) of each group.
 * @param layer   where to draw (a d3 selection with the origin of the plot)
 * @param groups  [{name, color, points: [{x, y}]}] numbers only (dates as milliseconds)
 * @param options {xScale, yScale, styles, band, stats, strokeWidth, xName, yName}
 */
export function drawTrend(layer, groups, options) {
  const { xScale, yScale, styles, band = 'none', stats = false, strokeWidth = 1.8, xName = 'x', yName = 'y', shape, span } = options
  const g = layer.append('g').attr('class', 'ig-trend')
  const area = d3
    .area()
    .x((p) => xScale(p.x))
    .y0((p) => yScale(p.lo))
    .y1((p) => yScale(p.hi))
  const line = d3
    .line()
    .x((p) => xScale(p.x))
    .y((p) => yScale(p.y))
  let row = 0
  groups.forEach((grp) => {
    const fit = fitCurve(grp.points, shape, span)
    if (!fit) return
    const [a, b] = d3.extent(grp.points.filter((p) => Number.isFinite(p.x)), (p) => p.x)
    const xs = curveXs(fit, a, b)
    const one = g.append('g').attr('class', 'ig-trend-group')
    // a local regression has no single interval to shade
    if (band !== 'none' && fit.kind !== 'lowess') {
      one
        .append('path')
        .attr('class', 'ig-trend-band')
        .attr('d', area(xs.map((x) => { const e = fit.at(x); const h = bandHalf(e, band); return { x, lo: e.y - h, hi: e.y + h } })))
        .attr('fill', grp.color)
        .attr('fill-opacity', 0.18)
    }
    one
      .append('path')
      .attr('class', 'ig-trend-line')
      .attr('d', line((fit.kind ? xs : [a, b]).map((x) => ({ x, y: fit.at(x).y }))))
      .attr('fill', 'none')
      .attr('stroke', grp.color)
      .attr('stroke-width', strokeWidth)
      .attr('stroke-dasharray', '6 3')
    if (stats) {
      one
        .append('text')
        .attr('class', 'ig-trend-stats')
        .styles(styles.labelSecondary)
        .attr('x', 4)
        .attr('y', 12 + row * 12)
        .text(
          (grp.name !== undefined && grp.name !== null && grp.name !== '' ? `${grp.name}: ` : '') +
            fitSummary(fit, yName, xName).join(';  ')
        )
    }
    row++
  })
}
