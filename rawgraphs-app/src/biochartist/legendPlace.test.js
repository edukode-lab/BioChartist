import { describe, expect, it } from 'vitest'
import { boxplot } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { DEFAULT_STYLE } from './globalStyle'

// jsdom does not lay out SVG text; the legend code measures it
window.SVGElement.prototype.getComputedTextLength = function () {
  return (this.textContent || '').length * 6
}
window.SVGElement.prototype.getBBox = function () {
  return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
}

const dataset = ['Control', 'Control', 'N', 'N', 'P', 'P'].map((t, i) => ({ t, y: 20 + i }))
const data = { dataset, dataTypes: { t: 'string', y: 'number' } }
const mapping = {
  value: { value: ['y'], mappedType: 'number' },
  group: { value: ['t'], mappedType: 'string' },
  color: { value: ['t'], mappedType: 'string' },
}
const options = { width: 600, height: 400, showLegend: true, legendWidth: 200 }

function draw(legendPosition, extra = {}) {
  const node = document.createElement('div')
  renderChart(node, { chart: boxplot, data, mapping, visualOptions: { ...options, ...extra }, style: { ...DEFAULT_STYLE, legendPosition } })
  const svg = node.querySelector('svg')
  const legend = svg.querySelector('#legend')
  return { svg, legend, transform: legend && legend.getAttribute('transform') }
}

describe('legend position', () => {
  it('right: as the chart draws it', () => {
    const { svg, transform } = draw('right')
    expect(svg.getAttribute('width')).toBe('800')
    expect(transform).toMatch(/^translate\(600,/)
  })
  it('bottom: below the plot, cells in a row, no extra width', () => {
    const { svg, legend, transform } = draw('bottom')
    expect(svg.getAttribute('width')).toBe('600')
    expect(Number(svg.getAttribute('height'))).toBeGreaterThan(400)
    expect(transform).toMatch(/translate\(50,40\d/)
    const ys = [...legend.querySelectorAll('.cell')].map((c) => c.getAttribute('transform').match(/,(\d+)/)[1])
    expect(new Set(ys).size).toBe(1)
  })
  it('top: the plot moves down', () => {
    const { svg } = draw('top')
    const viz = svg.querySelector('#viz')
    expect(viz.closest('g[transform^="translate(0,"]')).not.toBeNull()
    expect(svg.getAttribute('width')).toBe('600')
  })
  it('inside: over the plot with a backing', () => {
    const { svg, legend, transform } = draw('inside')
    expect(svg.getAttribute('width')).toBe('600')
    expect(transform).toMatch(/^translate\(390,/)
    expect(legend.querySelector('.ig-legend-back')).not.toBeNull()
  })
  it('does nothing when the legend is hidden', () => {
    const { svg, legend } = draw('bottom', { showLegend: false })
    expect(legend).toBeNull()
    expect(svg.getAttribute('width')).toBe('600')
  })
})
