import { beforeAll, describe, expect, it } from 'vitest'
import { barchart, boxplot, linechart, meanerror, violinplot } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { styleLegend } from './legendStyle'

const dataset = ['A', 'B', 'C'].flatMap((g, k) =>
  Array.from({ length: 6 }, (_, i) => ({ g, y: 10 ** (k + 1) * (1 + i / 5) }))
)
const dataTypes = { g: 'string', y: 'number' }
const meanMapping = {
  value: { value: ['y'], mappedType: 'number' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}
const barMapping = {
  bars: { value: ['g'], mappedType: 'string' },
  size: { value: ['y'], mappedType: 'number', config: { aggregation: 'mean' } },
  color: { value: ['g'], mappedType: 'string' },
}
function draw(chart, mapping, visualOptions = {}) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data: { dataset, dataTypes }, mapping, visualOptions, lang: 'en' })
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

describe('reference line', () => {
  for (const [name, chart, mapping] of [
    ['mean ± error', meanerror, meanMapping],
    ['box plot', boxplot, meanMapping],
    ['violin', violinplot, meanMapping],
    ['bars', barchart, barMapping],
  ]) {
    it(`${name}: draws the line with its label only when asked and inside the range`, () => {
      expect(draw(chart, mapping).node.querySelector('.ig-refline')).toBeNull()
      const on = draw(chart, mapping, { refShow: true, refValue: 20, refLabel: 'Threshold' })
      expect(on.r.error).toBeNull()
      const line = on.node.querySelector('.ig-refline')
      expect(line).not.toBeNull()
      expect(line.querySelector('text').textContent).toBe('Threshold')
      // far outside the axis: nothing is drawn
      expect(draw(chart, mapping, { refShow: true, refValue: 1e9 }).node.querySelector('.ig-refline')).toBeNull()
    })
  }

  it('bars: runs across horizontal bars as a vertical line', () => {
    const { node } = draw(barchart, barMapping, { refShow: true, refValue: 20, barsOrientation: 'horizontal' })
    const l = node.querySelector('.ig-refline line')
    expect(l.getAttribute('x1')).toBe(l.getAttribute('x2'))
  })

  it('labels the line with its value when no text is given', () => {
    const { node } = draw(meanerror, meanMapping, { refShow: true, refValue: 20 })
    expect(node.querySelector('.ig-refline text').textContent).toBe('20')
  })
})

describe('logarithmic scale', () => {
  it('mean ± error: ticks follow powers of ten and every group is drawn', () => {
    const { node, r } = draw(meanerror, meanMapping, { yLog: true, markType: 'points' })
    expect(r.error).toBeNull()
    const ticks = Array.from(node.querySelectorAll('[id="y axis"] .tick text')).map((t) => t.textContent)
    expect(ticks).toContain('100')
    const ys = Array.from(node.querySelectorAll('.ig-mean')).map((c) => Number(c.getAttribute('cy')))
    expect(ys.every(Number.isFinite)).toBe(true)
    // the means 10x apart are evenly spaced on a log axis
    expect(Math.abs(ys[0] - ys[1] - (ys[1] - ys[2]))).toBeLessThan(2)
  })

  it('mean ± error: falls back to a linear axis without positive values', () => {
    const rows = dataset.map((d) => ({ ...d, y: -d.y }))
    const node = document.createElement('div')
    const r = renderChart(node, { chart: meanerror, data: { dataset: rows, dataTypes }, mapping: meanMapping, visualOptions: { yLog: true }, lang: 'en' })
    expect(r.error).toBeNull()
  })

  it('the line chart draws on it, and with a reference line', () => {
    const rows = dataset.map((d, i) => ({ ...d, x: i % 6 }))
    const node = document.createElement('div')
    const r = renderChart(node, {
      chart: linechart,
      data: { dataset: rows, dataTypes: { ...dataTypes, x: 'number' } },
      mapping: {
        x: { value: ['x'], mappedType: 'number' },
        y: { value: ['y'], mappedType: 'number', config: { aggregation: 'mean' } },
        lines: { value: ['g'], mappedType: 'string' },
        color: { value: ['g'], mappedType: 'string' },
      },
      visualOptions: { yLog: true, refShow: true, refValue: 100 },
      lang: 'en',
    })
    expect(r.error).toBeNull()
    expect(node.querySelector('.ig-refline')).not.toBeNull()
    const d = Array.from(node.querySelectorAll('path')).map((p) => p.getAttribute('d') || '')
    expect(d.some((x) => x.startsWith('M') && !x.includes('NaN'))).toBe(true)
    expect(d.some((x) => x.includes('NaN'))).toBe(false)
  })
})

describe('legend columns', () => {
  const NS = 'http://www.w3.org/2000/svg'
  function legend(names) {
    const svg = document.createElementNS(NS, 'svg')
    svg.innerHTML =
      '<g id="legend"><g class="legendColor"><g class="legendCells">' +
      names.map((n, i) => `<g class="cell" transform="translate(0, ${i * 20})"><rect class="swatch"/><text class="label">${n}</text></g>`).join('') +
      '</g></g></g>'
    return svg
  }
  const pos = (svg) => Array.from(svg.querySelectorAll('.cell')).map((c) => c.getAttribute('transform'))

  it('flows a vertical legend down the columns', () => {
    const svg = legend(['a', 'b', 'c', 'd', 'e'])
    styleLegend(svg, 'original', 0, 2)
    const p = pos(svg).map((t) => t.match(/translate\(([-\d.]+),([-\d.]+)\)/).slice(1).map(Number))
    // 5 names in 2 columns: 3 + 2
    expect(p.map((q) => q[1])).toEqual([0, 20, 40, 0, 20])
    expect(p[3][0]).toBeGreaterThan(p[0][0])
    expect(p[2][0]).toBe(p[0][0])
  })

  it('keeps one list by default', () => {
    const svg = legend(['a', 'b', 'c'])
    styleLegend(svg, 'original', 0, 1)
    expect(pos(svg)[1]).toBe('translate(0, 20)')
  })

  it('combines with the order', () => {
    const svg = legend(['c', 'a', 'b', 'd'])
    styleLegend(svg, 'az', 0, 2)
    expect(Array.from(svg.querySelectorAll('.label')).map((t) => t.textContent)).toEqual(['a', 'b', 'c', 'd'])
  })
})
