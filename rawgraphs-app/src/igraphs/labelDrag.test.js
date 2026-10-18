import { describe, expect, it } from 'vitest'
import { applyOffsets, textKeys } from './labelDrag'

const NS = 'http://www.w3.org/2000/svg'
function figure() {
  const svg = document.createElementNS(NS, 'svg')
  ;['A', 'A', 'B'].forEach((w, i) => {
    const t = document.createElementNS(NS, 'text')
    t.textContent = w
    if (i === 2) t.setAttribute('transform', 'rotate(-90)')
    svg.appendChild(t)
  })
  return svg
}

describe('labelDrag', () => {
  it('tells identical texts apart', () => {
    expect(Array.from(textKeys(figure()).values())).toEqual(['A#1', 'A#2', 'B#1'])
  })
  it('puts a saved offset before the text own transform', () => {
    const svg = figure()
    applyOffsets(svg, { 'A#2': { dx: 5, dy: -3 }, 'B#1': { dx: 1, dy: 2 } })
    const t = svg.querySelectorAll('text')
    expect(t[0].getAttribute('transform')).toBeNull()
    expect(t[1].getAttribute('transform')).toBe('translate(5,-3)')
    expect(t[2].getAttribute('transform')).toBe('translate(1,2) rotate(-90)')
  })
})
