import { beforeAll, describe, expect, it } from 'vitest'
import { forestplot } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { intervalText, pText } from '../../../rawgraphs-charts/src/forestplot/render'

const dataset = [
  { s: 'Study 1', e: 0.42, lo: 0.1, hi: 0.74, n: 50, r: 'North' },
  { s: 'Study 2', e: 0.85, lo: 0.5, hi: 1.2, n: 120, r: 'North' },
  { s: 'Study 3', e: 0.4, lo: 0.05, hi: 0.75, n: 80, r: 'South' },
  { s: 'Study 4', e: 1.1, lo: 0.62, hi: 1.58, n: 200, r: 'South' },
]
const dataTypes = { s: 'string', e: 'number', lo: 'number', hi: 'number', n: 'number', r: 'string' }
const base = {
  label: { value: ['s'], mappedType: 'string' },
  estimate: { value: ['e'], mappedType: 'number' },
  lower: { value: ['lo'], mappedType: 'number' },
  upper: { value: ['hi'], mappedType: 'number' },
}
function draw(visualOptions = {}, extra = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: forestplot, data: { dataset: rows, dataTypes }, mapping: { ...base, ...extra }, visualOptions, lang: 'en' })
  return { node, r }
}
const weight = { weight: { value: ['n'], mappedType: 'number' } }
const group = { group: { value: ['r'], mappedType: 'string' }, color: { value: ['r'], mappedType: 'string' } }

describe('forest plot', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('draws a square and an interval per estimate, and a line of no effect', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-forest-square')).toHaveLength(4)
    expect(node.querySelectorAll('.ig-forest-interval')).toHaveLength(4)
    expect(node.querySelectorAll('.ig-forest-null')).toHaveLength(1)
    expect(Array.from(node.querySelectorAll('.ig-forest-label')).map((t) => t.textContent)).toEqual(['Study 1', 'Study 2', 'Study 3', 'Study 4'])
    expect(node.querySelector('.ig-forest-value').textContent).toBe('0.42 [0.10, 0.74]')
  })

  it('puts each square on its estimate, inside its interval', () => {
    const { node } = draw()
    node.querySelectorAll('.ig-forest-row').forEach((row) => {
      const sq = row.querySelector('.ig-forest-square')
      const mid = Number(sq.getAttribute('x')) + Number(sq.getAttribute('width')) / 2
      const nums = row.querySelector('.ig-forest-interval').getAttribute('d').match(/-?\d+\.?\d*/g).map(Number)
      expect(mid).toBeGreaterThan(nums[0])
      expect(mid).toBeLessThan(nums[2])
    })
  })

  it('sizes the squares by their weight', () => {
    const { node } = draw({}, weight)
    const sides = Array.from(node.querySelectorAll('.ig-forest-square')).map((q) => Number(q.getAttribute('width')))
    expect(sides[3]).toBeGreaterThan(sides[0])
    expect(Math.max(...sides)).toBeCloseTo(12, 6)
    const flat = Array.from(draw({ sizeByWeight: false }, weight).node.querySelectorAll('.ig-forest-square')).map((q) => q.getAttribute('width'))
    expect(new Set(flat).size).toBe(1)
  })

  it('groups the rows under a header per subgroup', () => {
    const { node } = draw({}, group)
    expect(Array.from(node.querySelectorAll('.ig-forest-group')).map((t) => t.textContent)).toEqual(['North', 'South'])
    expect(node.querySelectorAll('.ig-forest-square')).toHaveLength(4)
  })

  it('adds the pooled diamond and the heterogeneity', () => {
    const { node, r } = draw({ summary: 'random' })
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-forest-diamond')).toHaveLength(1)
    expect(node.querySelector('.ig-forest-summary-label').textContent).toBe('Random effects')
    expect(node.querySelector('.ig-forest-het').textContent).toMatch(/^Heterogeneity: Q = [\d.]+ \(df = 3\), p [<=] [\d.]+; I² = \d+%$/)
    expect(draw({ summary: 'fixed' }).node.querySelector('.ig-forest-summary-label').textContent).toBe('Fixed effect')
    expect(draw({ summary: 'fixed', showHeterogeneity: false }).node.querySelector('.ig-forest-het')).toBeNull()
    expect(draw().node.querySelector('.ig-forest-diamond')).toBeNull()
  })

  it('draws ratios on a logarithmic scale around 1', () => {
    const ratios = dataset.map((d) => ({ ...d, e: Math.exp(d.e), lo: Math.exp(d.lo), hi: Math.exp(d.hi) }))
    const { node, r } = draw({ isRatio: true, nullValue: 1, summary: 'fixed' }, {}, ratios)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-forest-square')).toHaveLength(4)
    // equal ratios are equally far on a log axis: the diamond sits between its limits
    const d = node.querySelector('.ig-forest-diamond').getAttribute('d').match(/-?\d+\.?\d*/g).map(Number)
    expect(d[0]).toBeLessThan(d[2])
    expect(d[2]).toBeLessThan(d[4])
  })

  it('formats the numbers', () => {
    expect(intervalText({ estimate: 1.234, lower: 0.5, upper: 2 }, 1)).toBe('1.2 [0.5, 2.0]')
    expect(pText(0.0004)).toBe('p < 0.001')
    expect(pText(0.034)).toBe('p = 0.03')
  })
})
