import { beforeAll, describe, expect, it } from 'vitest'
import { barchart, bubblechart, linechart, regression } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

const num = (c, extra = {}) => ({ value: [c], mappedType: 'number', ...extra })
const str = (c) => ({ value: [c], mappedType: 'string' })
const dataTypes = { g: 'string', x: 'number', y: 'number' }

function draw(chart, mapping, visualOptions = {}, rows) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

// two groups with a clear slope and some noise
const cloud = Array.from({ length: 24 }, (_, i) => ({ g: i % 2 ? 'A' : 'B', x: i, y: (i % 2 ? 2 : -1) * i + ((i * 7) % 5) }))

describe('trend line in the bubble chart', () => {
  const mapping = { x: num('x'), y: num('y'), color: str('g') }
  it('draws a line and a band for each group when asked, and nothing otherwise', () => {
    expect(draw(bubblechart, mapping, {}, cloud).node.querySelector('.ig-trend')).toBeNull()
    const { node, r } = draw(bubblechart, mapping, { trendLine: true }, cloud)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-trend-line')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-trend-band')).toHaveLength(2)
  })
  it('the band can be left out or made of the residual standard deviation, and the numbers written', () => {
    const none = draw(bubblechart, mapping, { trendLine: true, trendBand: 'none' }, cloud).node
    expect(none.querySelectorAll('.ig-trend-band')).toHaveLength(0)
    const sd = draw(bubblechart, mapping, { trendLine: true, trendBand: 'sd', trendStats: true }, cloud).node
    expect(sd.querySelectorAll('.ig-trend-band')).toHaveLength(2)
    const text = Array.from(sd.querySelectorAll('.ig-trend-stats')).map((t) => t.textContent)
    expect(text).toHaveLength(2)
    expect(text[0]).toMatch(/^[AB]: y = .*R² = 0\.\d+;  p [<=] .*n = 12$/)
  })
  it('one line without a color variable', () => {
    const { node } = draw(bubblechart, { x: num('x'), y: num('y') }, { trendLine: true }, cloud)
    expect(node.querySelectorAll('.ig-trend-line')).toHaveLength(1)
  })
})

describe('regression chart band of one standard deviation', () => {
  it('has the same width all along the line', () => {
    const mapping = { x: num('x'), y: num('y') }
    const one = cloud.filter((d) => d.g === 'A')
    const { node, r } = draw(regression, mapping, { bandKind: 'sd', equalAspect: false }, one)
    expect(r.error).toBeNull()
    const d = node.querySelector('.ig-reg-band').getAttribute('d')
    const nums = d.match(/-?\d+\.?\d*/g).map(Number)
    const pts = []
    for (let i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]])
    const half = pts.length / 2
    const upper = pts.slice(0, half)
    const lower = pts.slice(half).reverse()
    const widths = upper.map((p, i) => lower[i][1] - p[1])
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5)
  })
})

describe('trend of each line in the line chart', () => {
  const rows = Array.from({ length: 30 }, (_, i) => ({ g: i % 2 ? 'A' : 'B', x: Math.floor(i / 2), y: 3 * Math.floor(i / 2) + ((i * 7) % 5) }))
  const mapping = { x: num('x'), y: num('y', { config: { aggregation: 'sum' } }), lines: str('g'), color: str('g') }
  it('draws nothing by default, and a straight line per line when asked', () => {
    expect(draw(linechart, mapping, {}, rows).node.querySelector('.ig-trend')).toBeNull()
    const { node, r } = draw(linechart, mapping, { trendKind: 'linear', trendBand: 'confidence', trendStats: true }, rows)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-trend-line')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-trend-band')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-trend-stats')).toHaveLength(2)
  })
  it('a moving average is a path through the points of each line', () => {
    const { node, r } = draw(linechart, mapping, { trendKind: 'movingAverage', trendWindow: 3 }, rows)
    expect(r.error).toBeNull()
    const paths = Array.from(node.querySelectorAll('.ig-trend-line'))
    expect(paths).toHaveLength(2)
    paths.forEach((p) => expect(p.getAttribute('d')).not.toContain('NaN'))
    expect(node.querySelectorAll('.ig-trend-band')).toHaveLength(0)
  })
})

describe('error bars in the bar chart', () => {
  // group A: values 8, 10, 12 (sd 2); group B: values 18, 20, 22 (sd 2) and C: 25, 30, 35 (sd 5)
  const rows = [
    ...[8, 10, 12].map((y) => ({ g: 'A', y })),
    ...[18, 20, 22].map((y) => ({ g: 'B', y })),
    ...[25, 30, 35].map((y) => ({ g: 'C', y })),
  ]
  const mapping = (agg) => ({ bars: str('g'), size: num('y', { config: { aggregation: agg } }), color: str('g') })
  const length = (path) => {
    const n = path.getAttribute('d').match(/-?\d+\.?\d*/g).map(Number)
    return Math.abs(n[2] - n[1])
  }

  it('draws a line with two caps over each bar when asked, and nothing otherwise', () => {
    expect(draw(barchart, mapping('mean'), {}, rows).node.querySelector('.ig-errorbars')).toBeNull()
    const { node, r } = draw(barchart, mapping('mean'), { errorKind: 'sd' }, rows)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-errorbar')).toHaveLength(3)
    expect(node.querySelector('.ig-sig-note').textContent).toBe('Error bars: ± standard deviation')
  })

  it('the length of each error bar follows the standard deviation of the values behind the bar', () => {
    const { node } = draw(barchart, mapping('mean'), { errorKind: 'sd' }, rows)
    const [a, b, c] = Array.from(node.querySelectorAll('.ig-errorbar')).map(length)
    expect(a).toBeCloseTo(b, 6)
    expect(c / a).toBeCloseTo(2.5, 6)
  })

  it('the standard error and the confidence interval are drawn on the same bars, the interval the longest', () => {
    // a fixed range, so the three draw on the same scale
    const on = (errorKind) => draw(barchart, mapping('mean'), { errorKind, valueManual: true, valueMin: -20, valueMax: 80 }, rows).node
    const sd = on('sd')
    const se = on('se')
    const ci = on('ci95')
    const len = (n) => length(n.querySelector('.ig-errorbar'))
    // n = 3: se = sd / sqrt(3) and the 95% interval is t(2) = 4.303 times that
    expect(len(se) / len(sd)).toBeCloseTo(1 / Math.sqrt(3), 6)
    expect(len(ci) / len(se)).toBeCloseTo(4.3027, 3)
  })

  it('draws them to the right of horizontal bars too', () => {
    const { node } = draw(barchart, mapping('mean'), { errorKind: 'sd', barsOrientation: 'horizontal' }, rows)
    const path = node.querySelector('.ig-errorbar').getAttribute('d')
    expect(path).toMatch(/^M[-\d.]+,[-\d.]+H/)
  })

  it('asks for the mean when the bars show something else', () => {
    const { node } = draw(barchart, mapping('sum'), { errorKind: 'sd' }, rows)
    expect(node.querySelectorAll('.ig-errorbar')).toHaveLength(0)
    expect(node.querySelector('.ig-sig-note').textContent).toBe('Error bars: set the size aggregation to mean')
  })

  it('names the test and the error bars together, with the stars only for the test', () => {
    const { node } = draw(barchart, mapping('mean'), { errorKind: 'sd', sigTest: 'auto' }, rows)
    expect(node.querySelector('.ig-sig-note').textContent).toBe('ANOVA + Tukey / Error bars: ± standard deviation: * p < 0.05, ** p < 0.01, *** p < 0.001')
    expect(node.querySelector('.ig-sig-note').getAttribute('data-stars')).toBe('1')
  })

  it('a bar with a single value has no error bar', () => {
    const single = [...rows, { g: 'D', y: 40 }]
    const { node } = draw(barchart, mapping('mean'), { errorKind: 'sd' }, single)
    expect(node.querySelectorAll('.ig-errorbar')).toHaveLength(3)
  })
})
