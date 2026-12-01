import { beforeAll, describe, expect, it } from 'vitest'
import { regression } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { equationText, pValueText } from '../../../rawgraphs-charts/src/regression/render'

const line = (g, a, b, n = 8) => Array.from({ length: n }, (_, i) => ({ g, x: i + 1, y: a + b * (i + 1) + ((i * 7) % 5) * 0.2 }))
const dataset = [...line('A', 1, 2), ...line('B', 20, -1)]
const dataTypes = { g: 'string', x: 'number', y: 'number' }
const mapping = {
  x: { value: ['x'], mappedType: 'number' },
  y: { value: ['y'], mappedType: 'number' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}
function draw(visualOptions = {}, extra = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: regression, data: { dataset: rows, dataTypes }, mapping: { ...mapping, ...extra }, visualOptions, lang: 'en' })
  return { node, r }
}

describe('scatter with regression', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('draws the points, a line and a band per group, and the numbers under the plot', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-reg-point')).toHaveLength(16)
    expect(node.querySelectorAll('.ig-reg-line')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-reg-band')).toHaveLength(2)
    const stats = Array.from(node.querySelectorAll('.ig-reg-stats')).map((t) => t.textContent)
    expect(stats).toHaveLength(2)
    expect(stats[0]).toMatch(/^A: y = 2\.0\d?·x \+ [\d.]+;  R² = 0\.99\d;  p < 0\.001;  n = 8$/)
    expect(stats[1]).toContain('y = −0.9')
    expect(stats[1]).toContain('B: ')
  })

  it('names no group when there is only one line', () => {
    const { node } = draw({}, { group: { value: undefined } }, dataset.filter((d) => d.g === 'A'))
    const t = node.querySelector('.ig-reg-stats').textContent
    expect(t.startsWith('y = ')).toBe(true)
  })

  it('can leave out the band, the numbers, the line or the points', () => {
    expect(draw({ bandKind: 'none' }).node.querySelectorAll('.ig-reg-band')).toHaveLength(0)
    expect(draw({ showStats: false }).node.querySelectorAll('.ig-reg-stats')).toHaveLength(0)
    const noLine = draw({ showLine: false }).node
    expect(noLine.querySelectorAll('.ig-reg-line')).toHaveLength(0)
    expect(noLine.querySelectorAll('.ig-reg-stats')).toHaveLength(0)
    expect(draw({ showPoints: false }).node.querySelectorAll('.ig-reg-point')).toHaveLength(0)
  })

  it('the prediction band is wider than the confidence band', () => {
    const height = (kind) => {
      const d = draw({ bandKind: kind, yManual: true, yMin: -100, yMax: 100 }).node.querySelector('.ig-reg-band').getAttribute('d')
      const ys = d.match(/,?(-?\d+\.?\d*)/g).filter((_, i) => i % 2 === 1).map((v) => Number(v.replace(',', '')))
      return Math.max(...ys) - Math.min(...ys)
    }
    expect(height('prediction')).toBeGreaterThan(height('confidence'))
  })

  it('formats the equation and the p value', () => {
    expect(equationText({ slope: 1.234, intercept: -0.5 }, 'y', 'x')).toBe('y = 1.23·x − 0.5')
    expect(equationText({ slope: 0.0004, intercept: 12345.6 }, 'w', 'l')).toBe('w = 0.000400·l + 1.23e+4')
    expect(pValueText(0.0004)).toBe('p < 0.001')
    expect(pValueText(0.0234)).toBe('p = 0.02')
    expect(pValueText(0.0034)).toBe('p = 0.003')
  })
})
