import { beforeAll, describe, expect, it } from 'vitest'
import { dendrogram } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

// two clades; a row that stops at a level gives that node's own branch length
const rows = [
  { a: 'X', b: '', len: 2 },
  { a: 'X', b: 'x1', len: 1 },
  { a: 'X', b: 'x2', len: 5 },
  { a: 'Y', b: 'y1', len: 9 },
]
const dataTypes = { a: 'string', b: 'string', len: 'number' }
const mapping = (withLen) => ({
  hierarchy: { value: ['a', 'b'], mappedType: 'string' },
  ...(withLen ? { length: { value: ['len'], mappedType: 'number', config: { aggregation: 'mean' } } } : {}),
})
function xs(withLen, visualOptions = {}) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: dendrogram, data: { dataset: rows, dataTypes }, mapping: mapping(withLen), visualOptions, lang: 'en' })
  expect(r.error).toBeNull()
  const at = {}
  node.querySelectorAll('#nodes > g').forEach((g) => {
    at[g.getAttribute('id')] = Number(/translate\(([-\d.]+)/.exec(g.getAttribute('transform'))[1])
  })
  return at
}

describe('dendrogram branch lengths', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: 10, height: 12 }
    }
  })

  it('places each node at its distance from the root', () => {
    const at = xs(true)
    // root 0, X 2, x1 3 (2+1), x2 7 (2+5), y1 9 (Y has no length: 1, then y1 9 -> 10)
    const unit = at.x2 - at.X
    expect(at.x2 - at.X).toBeCloseTo(5 * (unit / 5))
    expect((at.x1 - at.X) / unit).toBeCloseTo(1 / 5)
    expect(at.X).toBeGreaterThan(0)
    // the farthest leaf reaches the end of the plot
    expect(Math.max(...Object.values(at))).toBe(at.y1)
  })

  it('keeps the levels aligned without a length, or when switched off', () => {
    const plain = xs(false)
    expect(plain.x1).toBe(plain.x2)
    const off = xs(true, { branchLengths: false })
    expect(off.x1).toBe(off.x2)
  })
})
