import { beforeAll, describe, expect, it } from 'vitest'
import { ordination } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

const cloud = (g, cx, cy, n = 10) =>
  Array.from({ length: n }, (_, i) => ({ g, s: `${g}${i}`, x: cx + Math.cos(i * 2.1) * 0.5 + i * 0.03, y: cy + Math.sin(i * 1.7) * 0.3 }))
const dataset = [...cloud('A', 0, 0), ...cloud('B', 3, 2)]
const dataTypes = { g: 'string', s: 'string', x: 'number', y: 'number' }
const mapping = {
  x: { value: ['x'], mappedType: 'number' },
  y: { value: ['y'], mappedType: 'number' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}
function draw(visualOptions = {}, extra = {}) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: ordination, data: { dataset, dataTypes }, mapping: { ...mapping, ...extra }, visualOptions, lang: 'en' })
  return { node, r }
}

describe('ordination plot', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('draws the points, an ellipse and a centroid per group', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-ord-point')).toHaveLength(20)
    expect(node.querySelectorAll('.ig-ord-ellipse')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-ord-centroid')).toHaveLength(2)
  })

  it('can leave out the ellipses, the centroids and the points', () => {
    expect(draw({ ellipseKind: 'none' }).node.querySelectorAll('.ig-ord-ellipse')).toHaveLength(0)
    expect(draw({ showCentroids: false }).node.querySelectorAll('.ig-ord-centroid')).toHaveLength(0)
    expect(draw({ showPoints: false }).node.querySelectorAll('.ig-ord-point')).toHaveLength(0)
  })

  it('the ellipse of the centroid is smaller than the one of the samples', () => {
    const box = (kind) => {
      const d = draw({ ellipseKind: kind, equalAspect: false }).node.querySelector('.ig-ord-ellipse').getAttribute('d')
      const nums = d.match(/-?\d+\.?\d*/g).map(Number)
      const xs = nums.filter((_, i) => i % 2 === 0)
      return Math.max(...xs) - Math.min(...xs)
    }
    expect(box('mean')).toBeLessThan(box('data'))
  })

  it('gives one unit the same length on both axes by default', () => {
    const { node } = draw()
    const pts = Array.from(node.querySelectorAll('.ig-ord-point'))
    const [a, b] = [pts[0], pts[10]]
    // the clouds are 3 apart in x and 2 in y: the pixels follow the same ratio
    const dx = Math.abs(Number(a.getAttribute('cx')) - Number(b.getAttribute('cx')))
    const dy = Math.abs(Number(a.getAttribute('cy')) - Number(b.getAttribute('cy')))
    const want = Math.abs(dataset[0].x - dataset[10].x) / Math.abs(dataset[0].y - dataset[10].y)
    expect(dx / dy).toBeCloseTo(want, 6)
  })

  it('titles the axes and names the points', () => {
    const { node } = draw({ xTitle: 'PCoA1 (41.2%)', yTitle: 'PCoA2 (18.0%)' }, { label: { value: ['s'], mappedType: 'string' } })
    const titles = Array.from(node.querySelectorAll('[id="x axis"] text, [id="y axis"] text')).map((t) => t.textContent)
    expect(titles).toContain('PCoA1 (41.2%)')
    expect(titles).toContain('PCoA2 (18.0%)')
    expect(node.querySelectorAll('.ig-ord-label')).toHaveLength(20)
  })
})
