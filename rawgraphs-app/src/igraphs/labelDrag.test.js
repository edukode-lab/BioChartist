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

describe('a moved part keeps the colour the theme gives it', () => {
  it('moving does not wipe the fill painted by the style', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', 200)
    svg.setAttribute('height', 100)
    svg.innerHTML = '<rect x="1" y="1" width="20" height="30"></rect>'
    const rect = svg.querySelector('rect')
    rect.style.fill = 'rgb(1, 2, 3)'
    applyOffsets(svg, { '~rect:1': { dx: 5, dy: 0, rot: 0 } })
    expect(rect.getAttribute('transform')).toContain('translate(5,0)')
    expect(rect.style.fill).toBe('rgb(1, 2, 3)')
    // an own colour does win over the theme's
    applyOffsets(svg, { '~rect:1': { dx: 5, dy: 0, rot: 0, fill: '#ff0000' } })
    expect(['#ff0000', 'rgb(255, 0, 0)']).toContain(rect.style.fill)
  })
})

