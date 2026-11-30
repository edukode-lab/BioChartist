import { describe, expect, it } from 'vitest'
import { hideOverlappingTexts } from './labelFit'

const NS = 'http://www.w3.org/2000/svg'
// jsdom has no layout: give each text the box we want
function text(svg, priority, box) {
  const t = document.createElementNS(NS, 'text')
  if (priority !== undefined) t.setAttribute('data-priority', priority)
  t.getBoundingClientRect = () => ({ left: box[0], top: box[1], right: box[0] + box[2], bottom: box[1] + box[3], width: box[2], height: box[3] })
  svg.appendChild(t)
  return t
}

describe('hideOverlappingTexts', () => {
  it('keeps the text with the highest priority and hides the one it covers', () => {
    const svg = document.createElementNS(NS, 'svg')
    const low = text(svg, 1, [0, 0, 50, 10])
    const high = text(svg, 9, [20, 2, 50, 10])
    const apart = text(svg, 0, [200, 0, 50, 10])
    expect(hideOverlappingTexts(svg)).toBe(1)
    expect(low.getAttribute('display')).toBe('none')
    expect(high.getAttribute('display')).toBeNull()
    expect(apart.getAttribute('display')).toBeNull()
  })
  it('gives way to axis labels and ignores texts without a priority', () => {
    const svg = document.createElementNS(NS, 'svg')
    const tick = document.createElementNS(NS, 'g')
    tick.setAttribute('class', 'tick')
    svg.appendChild(tick)
    const axis = document.createElementNS(NS, 'text')
    axis.getBoundingClientRect = () => ({ left: 0, top: 0, right: 30, bottom: 10, width: 30, height: 10 })
    tick.appendChild(axis)
    const over = text(svg, 5, [10, 0, 30, 10])
    const plain = text(svg, undefined, [10, 0, 30, 10])
    hideOverlappingTexts(svg)
    expect(over.getAttribute('display')).toBe('none')
    expect(plain.getAttribute('display')).toBeNull()
  })
})
