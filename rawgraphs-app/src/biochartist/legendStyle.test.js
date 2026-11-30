import { describe, expect, it } from 'vitest'
import { styleLegend } from './legendStyle'
import { applyOffsets, setOffset } from './labelDrag'

const NS = 'http://www.w3.org/2000/svg'

// a legend as d3-svg-legend draws it: cells one under another, each moved with a translate
function legend(names) {
  const svg = document.createElementNS(NS, 'svg')
  svg.innerHTML =
    '<g id="legend"><g class="legendColor"><g class="legendCells">' +
    names.map((n, i) => `<g class="cell" transform="translate(0, ${i * 20})"><rect class="swatch"/><text class="label">${n}</text></g>`).join('') +
    '</g></g></g>'
  return svg
}
const cells = (svg) =>
  Array.from(svg.querySelectorAll('.cell')).map((c) => [c.querySelector('text').textContent, c.getAttribute('transform')])

describe('legend order and spacing', () => {
  it('leaves the legend alone with the defaults', () => {
    const svg = legend(['b', 'a', 'c'])
    styleLegend(svg, 'original', 0)
    expect(cells(svg).map((c) => c[0])).toEqual(['b', 'a', 'c'])
    expect(cells(svg)[1][1]).toBe('translate(0, 20)')
  })

  it('orders the categories A–Z or Z–A, keeping the places of the cells', () => {
    const az = legend(['b', 'a', 'c'])
    styleLegend(az, 'az', 0)
    expect(cells(az)).toEqual([['a', 'translate(0,0)'], ['b', 'translate(0,20)'], ['c', 'translate(0,40)']])
    const za = legend(['b', 'a', 'c'])
    styleLegend(za, 'za', 0)
    expect(cells(za).map((c) => c[0])).toEqual(['c', 'b', 'a'])
  })

  it('reads numbers in the names as numbers', () => {
    const svg = legend(['10', '9', '2'])
    styleLegend(svg, 'az', 0)
    expect(cells(svg).map((c) => c[0])).toEqual(['2', '9', '10'])
  })

  it('spreads the categories by the extra space', () => {
    const svg = legend(['a', 'b', 'c'])
    styleLegend(svg, 'original', 10)
    expect(cells(svg).map((c) => c[1])).toEqual(['translate(0,0)', 'translate(0,30)', 'translate(0,60)'])
  })

  it('brings the categories closer with a negative space', () => {
    const svg = legend(['a', 'b', 'c'])
    styleLegend(svg, 'original', -6)
    expect(cells(svg).map((c) => c[1])).toEqual(['translate(0,0)', 'translate(0,14)', 'translate(0,28)'])
  })

  it('does not reorder a gradient (cells without names)', () => {
    const svg = legend(['', '', 'x'])
    styleLegend(svg, 'za', 5)
    expect(cells(svg).map((c) => c[0])).toEqual(['', '', 'x'])
  })
})

describe('turning a text', () => {
  it('adds a rotation after the move, in front of the chart’s own transform', () => {
    const svg = document.createElementNS(NS, 'svg')
    svg.innerHTML = '<text transform="translate(5,6)">BST</text>'
    const text = svg.querySelector('text')
    setOffset(text, 3, 4, 90)
    // jsdom cannot measure the text: it turns around the origin of its own space
    expect(text.getAttribute('transform')).toBe('translate(3,4) rotate(90) translate(5,6)')
    setOffset(text, 3, 4, 0)
    expect(text.getAttribute('transform')).toBe('translate(3,4) translate(5,6)')
  })

  it('puts a saved rotation on a freshly drawn figure', () => {
    const svg = document.createElementNS(NS, 'svg')
    svg.innerHTML = '<text>BST</text>'
    applyOffsets(svg, { 'BST#1': { dx: 0, dy: 0, rot: 30 } })
    expect(svg.querySelector('text').getAttribute('transform')).toContain('rotate(30')
  })
})
