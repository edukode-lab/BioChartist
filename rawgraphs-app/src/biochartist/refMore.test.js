import { beforeAll, describe, expect, it } from 'vitest'
import { bubblechart, histogram, regression } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

// values that span three orders of magnitude, so a log axis has something to show
const dataset = Array.from({ length: 24 }, (_, i) => ({ g: i % 2 ? 'A' : 'B', x: 10 ** (i / 8), y: 5 * 10 ** ((i * 7) % 24 / 8) }))
const dataTypes = { g: 'string', x: 'number', y: 'number' }
const num = (c) => ({ value: [c], mappedType: 'number' })
const str = (c) => ({ value: [c], mappedType: 'string' })

function draw(chart, mapping, visualOptions = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}
const lineOf = (node) => node.querySelector('.ig-refline line')
const ticks = (node, id) => Array.from(node.querySelectorAll(`[id="${id}"] .tick text`)).map((t) => t.textContent)

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

describe('histogram reference line', () => {
  const mapping = { value: num('x'), group: str('g'), color: str('g') }
  it('draws a vertical line at a value of the measurement, only when asked and inside the axis', () => {
    expect(draw(histogram, mapping).node.querySelector('.ig-refline')).toBeNull()
    const on = draw(histogram, mapping, { refShow: true, refValue: 3, refLabel: 'Mean' })
    expect(on.r.error).toBeNull()
    const l = lineOf(on.node)
    expect(l.getAttribute('x1')).toBe(l.getAttribute('x2'))
    expect(on.node.querySelector('.ig-refline text').textContent).toBe('Mean')
    expect(draw(histogram, mapping, { refShow: true, refValue: 1e6 }).node.querySelector('.ig-refline')).toBeNull()
  })
})

describe('bubble chart', () => {
  const mapping = { x: num('x'), y: num('y'), color: str('g') }

  it('reference line on the Y axis is horizontal and on the X axis vertical', () => {
    const y = lineOf(draw(bubblechart, mapping, { refShow: true, refValue: 100 }).node)
    expect(y.getAttribute('y1')).toBe(y.getAttribute('y2'))
    const x = lineOf(draw(bubblechart, mapping, { refShow: true, refAxis: 'x', refValue: 3 }).node)
    expect(x.getAttribute('x1')).toBe(x.getAttribute('x2'))
    expect(draw(bubblechart, mapping).node.querySelector('.ig-refline')).toBeNull()
  })

  it('logarithmic axes put equal ratios at equal distances', () => {
    const { node, r } = draw(bubblechart, mapping, { xLog: true, yLog: true })
    expect(r.error).toBeNull()
    const cx = Array.from(node.querySelectorAll('circle')).map((c) => Number(c.getAttribute('cx'))).filter(Number.isFinite)
    expect(cx.length).toBeGreaterThan(10)
    // x = 10^(i/8): on a log axis the points are evenly spread
    const sorted = [...new Set(cx)].sort((a, b) => a - b)
    const gaps = sorted.slice(1).map((v, i) => v - sorted[i])
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(3)
    expect(ticks(node, 'axis').length).toBeGreaterThan(0)
  })

  it('falls back to a linear axis when the numbers are not all positive', () => {
    const rows = dataset.map((d, i) => ({ ...d, x: i - 5 }))
    const { r } = draw(bubblechart, mapping, { xLog: true }, rows)
    expect(r.error).toBeNull()
  })

  it('the log axis ignores an axis that must start at 0', () => {
    const { r } = draw(bubblechart, mapping, { xLog: true, xOrigin: true })
    expect(r.error).toBeNull()
  })
})

describe('scatter with regression reference line', () => {
  const mapping = { x: num('x'), y: num('y'), group: str('g'), color: str('g') }
  it('goes on either axis', () => {
    const y = lineOf(draw(regression, mapping, { refShow: true, refValue: 50 }).node)
    expect(y.getAttribute('y1')).toBe(y.getAttribute('y2'))
    const x = lineOf(draw(regression, mapping, { refShow: true, refAxis: 'x', refValue: 3 }).node)
    expect(x.getAttribute('x1')).toBe(x.getAttribute('x2'))
  })
})

describe('histogram with a range typed by hand', () => {
  const mapping = { value: num('x') }
  const vals = Array.from({ length: 60 }, (_, i) => ({ g: 'A', x: (i % 12) + (i % 7) * 0.1, y: 0 }))
  const xs = (node) =>
    Array.from(node.querySelectorAll('[id="x axis"] .tick text')).map((t) => Number(t.textContent)).filter(Number.isFinite)

  it('ends at the maximum written, not at the next whole bin', () => {
    const { node, r } = draw(histogram, mapping, { xManual: true, xMin: 0, xMax: 5, binMethod: 'width', binWidth: 2 }, vals)
    expect(r.error).toBeNull()
    expect(Math.max(...xs(node))).toBe(5)
    expect(Math.min(...xs(node))).toBe(0)
  })
})
