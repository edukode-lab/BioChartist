import { describe, expect, it } from 'vitest'
import { colorMatrixValues, CVD_MATRICES, pickCategory } from './figurePick'

const NS = 'http://www.w3.org/2000/svg'

function figure() {
  const svg = document.createElementNS(NS, 'svg')
  svg.innerHTML = `
    <rect class="bg" />
    <g><g class="y"><path class="domain" /><g class="tick"><line /><text>10</text></g></g>
       <rect class="bar" /><text class="label">Control</text></g>
    <text class="title"><tspan>Title</tspan></text>`
  document.body.appendChild(svg)
  return svg
}

describe('pickCategory', () => {
  const svg = figure()
  const q = (s) => svg.querySelector(s)
  it('maps parts of the figure to panel pages', () => {
    expect(pickCategory(q('.tick text'), svg)).toBe('axes')
    expect(pickCategory(q('.domain'), svg)).toBe('axes')
    expect(pickCategory(q('.label'), svg)).toBe('text')
    expect(pickCategory(q('.title tspan'), svg)).toBe('text')
    expect(pickCategory(q('.bar'), svg)).toBe('colors')
    expect(pickCategory(q('.bg'), svg)).toBe('size')
  })
  it('ignores clicks outside the figure', () => {
    expect(pickCategory(document.body, svg)).toBeNull()
    expect(pickCategory(null, svg)).toBeNull()
  })
})

describe('colour-vision matrices', () => {
  it('keep white white (rows add up to 1)', () => {
    Object.values(CVD_MATRICES).forEach((m) => {
      ;[0, 3, 6].forEach((r) => expect(m[r] + m[r + 1] + m[r + 2]).toBeCloseTo(1, 2))
    })
  })
  it('become a 4×5 feColorMatrix', () => {
    expect(colorMatrixValues(CVD_MATRICES.deuteranopia).split(' ')).toHaveLength(20)
  })
})
