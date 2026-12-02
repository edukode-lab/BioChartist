import { describe, it, expect } from 'vitest'
import { fitPlan, fitToCanvas } from './fitCanvas'

describe('fitPlan', () => {
  it('leaves content that fits (within the tolerance) alone', () => {
    expect(fitPlan({ left: 0, top: 0, right: 800, bottom: 600 }, 800, 600)).toBeNull()
    expect(fitPlan({ left: -1.5, top: -1, right: 801, bottom: 601 }, 800, 600)).toBeNull()
  })

  it('only moves content that sticks out on one side and still fits', () => {
    const p = fitPlan({ left: -30, top: 10, right: 700, bottom: 500 }, 800, 600)
    expect(p.scale).toBe(1)
    expect(p.dx).toBe(34) // brought back to the margin
    expect(p.dy).toBe(0)
  })

  it('reduces content larger than the canvas and puts it inside', () => {
    const p = fitPlan({ left: -100, top: -200, right: 900, bottom: 800 }, 800, 600)
    expect(p.scale).toBeCloseTo(592 / 1000, 6) // height is the tight side
    const [l, r, t, b] = [-100 * p.scale + p.dx, 900 * p.scale + p.dx, -200 * p.scale + p.dy, 800 * p.scale + p.dy]
    expect(l).toBeGreaterThanOrEqual(3.99)
    expect(r).toBeLessThanOrEqual(796.01)
    expect(t).toBeGreaterThanOrEqual(3.99)
    expect(b).toBeLessThanOrEqual(596.01)
  })

  it('does nothing for boxes it cannot use', () => {
    expect(fitPlan(null, 800, 600)).toBeNull()
    expect(fitPlan({ left: NaN, top: 0, right: 1, bottom: 1 }, 800, 600)).toBeNull()
    expect(fitPlan({ left: -5, top: 0, right: -5, bottom: 1 }, 800, 600)).toBeNull()
  })
})

describe('fitToCanvas', () => {
  const NS = 'http://www.w3.org/2000/svg'
  // jsdom does no layout: every shape reports the box written in data-box
  const build = (box) => {
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('width', '800')
    svg.setAttribute('height', '600')
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 })
    const bg = document.createElementNS(NS, 'rect')
    bg.id = 'background'
    const g = document.createElementNS(NS, 'g')
    const p = document.createElementNS(NS, 'path')
    const [l, t, r, b] = box
    p.getBoundingClientRect = () => ({ left: l, top: t, right: r, bottom: b, width: r - l, height: b - t })
    bg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 })
    g.appendChild(p)
    svg.append(bg, g)
    return svg
  }

  it('wraps the content, but not the background, when it sticks out', () => {
    const svg = build([-50, -80, 700, 650])
    const plan = fitToCanvas(svg)
    expect(plan).not.toBeNull()
    const wrapper = svg.querySelector('g.ig-fit')
    expect(wrapper).not.toBeNull()
    expect(wrapper.getAttribute('transform')).toMatch(/translate\(.+\) scale\(.+\)/)
    expect(wrapper.querySelector('path')).not.toBeNull()
    expect(svg.querySelector('#background').parentNode).toBe(svg)
  })

  it('fits the group that holds the chart when it is given as the root', () => {
    const svg = build([-50, -80, 700, 650])
    const inner = svg.querySelector('g')
    inner.getBoundingClientRect = svg.getBoundingClientRect // jsdom does no layout: the group shows the same area
    const plan = fitToCanvas(svg, { root: inner, width: 800, height: 600 })
    expect(plan).not.toBeNull()
    expect(inner.querySelector('g.ig-fit')).not.toBeNull()
    expect(svg.querySelector(':scope > g.ig-fit')).toBeNull()
  })

  it('does not touch a chart that fits', () => {
    const svg = build([10, 10, 700, 500])
    expect(fitToCanvas(svg)).toBeNull()
    expect(svg.querySelector('g.ig-fit')).toBeNull()
  })

  it('does nothing when the svg has no layout (hidden or detached)', () => {
    const svg = build([-50, -80, 700, 650])
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 })
    expect(fitToCanvas(svg)).toBeNull()
  })
})
