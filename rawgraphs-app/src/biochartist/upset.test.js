import { beforeAll, describe, expect, it } from 'vitest'
import { upset } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { upsetCombinations } from '../../../rawgraphs-charts/src/upset/render'

// a: 1 2 3 4   b: 3 4 5   c: 4 6      -> only a: 1,2; a+b: 3; a+b+c: 4; only b: 5; only c: 6
const rows = [
  ...[1, 2, 3, 4].map((e) => ({ s: 'a', e })),
  ...[3, 4, 5].map((e) => ({ s: 'b', e })),
  ...[4, 6].map((e) => ({ s: 'c', e })),
]
const dataTypes = { s: 'string', e: 'number' }
const mapping = {
  set: { value: ['s'], mappedType: 'string' },
  element: { value: ['e'], mappedType: 'number' },
  color: { value: ['s'], mappedType: 'string' },
}
function draw(visualOptions = {}, data = rows) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: upset, data: { dataset: data, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}
const sizes = (node) => Array.from(node.querySelectorAll('.ig-upset-bar')).map((b) => Number(b.getAttribute('data-size')))
const names = (node) => Array.from(node.querySelectorAll('.ig-upset-bar')).map((b) => b.getAttribute('data-sets'))

describe('UpSet plot', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('counts every element once, in the combination of sets it belongs to', () => {
    const { sets, combos } = upsetCombinations(rows.map((d) => ({ set: d.s, element: d.e, color: d.s })))
    expect(sets.map((s) => [s.name, s.total])).toEqual([['a', 4], ['b', 3], ['c', 2]])
    expect(combos.reduce((n, c) => n + c.size, 0)).toBe(6)
    expect(combos.find((c) => c.members.join() === '0').size).toBe(2)
    expect(combos.find((c) => c.members.join() === '0,1,2').size).toBe(1)
  })

  it('draws a bar per combination, largest first, with the dots of its sets', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(sizes(node)).toEqual([2, 1, 1, 1, 1])
    expect(names(node)[0]).toBe('a')
    // 1 + 2 + 3 + 1 + 1 dots on, and two combinations of several sets joined by a link
    expect(node.querySelectorAll('.ig-upset-dot.on')).toHaveLength(8)
    expect(node.querySelectorAll('.ig-upset-link')).toHaveLength(2)
  })

  it('sorts by the number of sets when asked', () => {
    const { node } = draw({ sortBy: 'degree' })
    expect(names(node)[0].includes('∩')).toBe(false)
    expect(names(node).at(-1)).toBe('a ∩ b ∩ c')
  })

  it('limits the combinations by size and by number', () => {
    expect(sizes(draw({ minSize: 2 }).node)).toEqual([2])
    expect(sizes(draw({ maxIntersections: 3 }).node)).toHaveLength(3)
  })

  it('asks for two sets', () => {
    const { node, r } = draw({}, rows.filter((d) => d.s === 'a'))
    expect(r.error).toBeNull()
    expect(node.querySelector('.ig-upset-message').textContent).toBe('An UpSet plot needs 2 or more sets (found 1).')
  })
})
