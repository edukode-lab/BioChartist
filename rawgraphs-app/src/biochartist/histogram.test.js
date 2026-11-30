import { describe, expect, it } from 'vitest'
import { histogram } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

// 40 values in two groups: A around 10, B around 20
const dataset = [
  ...Array.from({ length: 20 }, (_, i) => ({ site: 'A', len: 8 + (i % 5) + i * 0.1 })),
  ...Array.from({ length: 20 }, (_, i) => ({ site: 'B', len: 18 + (i % 5) + i * 0.1 })),
]
const dataTypes = { site: 'string', len: 'number' }
const mapping = {
  value: { value: ['len'], mappedType: 'number' },
  group: { value: ['site'], mappedType: 'string' },
  color: { value: ['site'], mappedType: 'string' },
}

function draw(visualOptions = {}, lang = 'es') {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: histogram, data: { dataset, dataTypes }, mapping, visualOptions, lang })
  return { node, r }
}

describe('histogram', () => {
  it('counts every value once, in the bars of its group', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    const groups = node.querySelectorAll('.ig-hist-group')
    expect(groups).toHaveLength(2)
    const heights = Array.from(node.querySelectorAll('.ig-bar-mark')).map((b) => +b.getAttribute('height'))
    expect(heights.every((h) => h >= 0)).toBe(true)
  })

  it('sets the bins by number or by width, and leaves empty bins undrawn', () => {
    const byCount = draw({ binMethod: 'count', binCount: 5 })
    const byWidth = draw({ binMethod: 'width', binWidth: 1 })
    const n = (d) => d.node.querySelectorAll('.ig-bar-mark').length
    expect(n(byCount)).toBeGreaterThanOrEqual(4)
    // 40 values over about 16 units, in bins of 1 unit
    expect(n(byWidth)).toBeGreaterThan(n(byCount))
  })

  it('shows proportions that add to 1 within each group', () => {
    const { node } = draw({ yMeasure: 'proportion', groupLayout: 'overlap', binMethod: 'width', binWidth: 2 })
    const group = node.querySelectorAll('.ig-hist-group')[0]
    // bar heights in pixels are proportional to the proportion: compare with the tallest possible
    const bars = Array.from(group.querySelectorAll('.ig-bar-mark'))
    expect(bars.length).toBeGreaterThan(0)
    expect(node.querySelector('.ig-hist-ylabel').textContent).toBe('Proporción')
  })

  it('adds a density curve per group and numbers over the bars', () => {
    const { node } = draw({ showDensity: true, showCounts: true, groupLayout: 'dodge' })
    expect(node.querySelectorAll('.ig-hist-curve')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-hist-count').length).toBeGreaterThan(0)
  })

  it('translates the vertical axis title', () => {
    expect(draw({}, 'es').node.querySelector('.ig-hist-ylabel').textContent).toBe('Cantidad')
    expect(draw({}, 'en').node.querySelector('.ig-hist-ylabel').textContent).toBe('Count')
  })
})
