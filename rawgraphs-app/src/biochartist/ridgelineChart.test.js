import { beforeAll, describe, expect, it } from 'vitest'
import { ridgeline } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

const spread = (centre, n = 12) => Array.from({ length: n }, (_, i) => centre + ((i * 7) % 5) - 2 + i * 0.15)
const dataset = [
  ...spread(30).map((v) => ({ g: 'C', v })),
  ...spread(10).map((v) => ({ g: 'A', v })),
  ...spread(20).map((v) => ({ g: 'B', v })),
]
const dataTypes = { g: 'string', v: 'number' }
const mapping = {
  value: { value: ['v'], mappedType: 'number' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}
function draw(visualOptions = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: ridgeline, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}
const names = (node) => Array.from(node.querySelectorAll('.ig-ridge-name')).map((t) => t.textContent)

describe('ridgeline plot', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('draws a filled curve and a name per group, in the order of the data', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-ridge-area')).toHaveLength(3)
    expect(names(node)).toEqual(['C', 'A', 'B'])
  })

  it('sorts by name or by median', () => {
    expect(names(draw({ sortBy: 'name' }).node)).toEqual(['A', 'B', 'C'])
    expect(names(draw({ sortBy: 'median' }).node)).toEqual(['A', 'B', 'C'])
  })

  it('stacks the rows from top to bottom, further apart as the overlap falls', () => {
    const base = (o) => Array.from(draw({ overlap: o, sortBy: 'name' }).node.querySelectorAll('.ig-ridge-base')).map((l) => Number(l.getAttribute('y1')))
    const a = base(0.5)
    const b = base(3)
    expect(a[1]).toBeGreaterThan(a[0])
    expect(a[1] - a[0]).toBeGreaterThan(b[1] - b[0])
  })

  it('can mark the median, show the values and draw a reference line', () => {
    const { node } = draw({ showMedian: true, showRug: true, refShow: true, refValue: 20, refLabel: 'Threshold' })
    expect(node.querySelectorAll('.ig-ridge-median')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-ridge-tick')).toHaveLength(36)
    expect(node.querySelector('.ig-refline text').textContent).toBe('Threshold')
    const l = node.querySelector('.ig-refline line')
    expect(l.getAttribute('x1')).toBe(l.getAttribute('x2'))
  })

  it('a group with one value has no curve but keeps its row', () => {
    const { node, r } = draw({}, [...dataset, { g: 'D', v: 15 }])
    expect(r.error).toBeNull()
    expect(names(node)).toContain('D')
    expect(node.querySelectorAll('.ig-ridge-area')).toHaveLength(3)
  })

  it('the same density scale keeps the tall curves tall, and each peak can be made equal', () => {
    const tight = [...dataset.filter((d) => d.g !== 'A'), ...Array.from({ length: 12 }, (_, i) => ({ g: 'A', v: 10 + i * 0.02 }))]
    const peakOf = (opts, g) => {
      const { node } = draw({ sortBy: 'name', ...opts }, tight)
      const i = ['A', 'B', 'C'].indexOf(g)
      const y0 = Number(node.querySelectorAll('.ig-ridge-base')[i].getAttribute('y1'))
      const ys = node.querySelectorAll('.ig-ridge-line')[i].getAttribute('d').match(/-?\d+\.?\d*/g).map(Number).filter((_, k) => k % 2 === 1)
      return y0 - Math.min(...ys)
    }
    expect(peakOf({ sameScale: true }, 'B')).toBeLessThan(peakOf({ sameScale: true }, 'A'))
    expect(peakOf({ sameScale: false }, 'B')).toBeCloseTo(peakOf({ sameScale: false }, 'A'), 3)
  })
})
