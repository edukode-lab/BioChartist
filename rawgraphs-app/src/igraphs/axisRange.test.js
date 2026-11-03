import { describe, expect, it } from 'vitest'
import { barchart, histogram, linechart } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { currentRange, fillTurnedOnRanges } from './axisRange'
import { itemKeys } from './labelDrag'

const rows = [
  { g: 'a', v: 10 },
  { g: 'b', v: 30 },
  { g: 'c', v: 50 },
]
const types = { g: 'string', v: 'number' }

function ticks(chart, mapping, visualOptions, dataset = rows, dataTypes = types) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data: { dataset, dataTypes }, mapping, visualOptions })
  expect(r.error).toBeNull()
  return Array.from(node.querySelectorAll('.tick text')).map((t) => t.textContent)
}

describe('axis range typed by hand', () => {
  it('cuts the value axis of the bars at the given maximum', () => {
    const mapping = { bars: { value: ['g'], mappedType: 'string' }, size: { value: ['v'], mappedType: 'number' } }
    const auto = ticks(barchart, mapping, {}).map(Number).filter(Number.isFinite)
    const manual = ticks(barchart, mapping, { valueManual: true, valueMin: 0, valueMax: 200 }).map(Number).filter(Number.isFinite)
    expect(Math.max(...auto)).toBeLessThan(100)
    expect(Math.max(...manual)).toBe(200)
  })

  it('sets the vertical range of the histogram', () => {
    const data = Array.from({ length: 40 }, (_, i) => ({ v: 10 + (i % 8) }))
    const mapping = { value: { value: ['v'], mappedType: 'number' } }
    const t = ticks(histogram, mapping, { yManual: true, yMin: 0, yMax: 80 }, data, { v: 'number' }).map(Number).filter(Number.isFinite)
    expect(t.some((x) => x === 80)).toBe(true)
  })

  it('ignores a range of equal ends', () => {
    const mapping = { bars: { value: ['g'], mappedType: 'string' }, size: { value: ['v'], mappedType: 'number' } }
    expect(() => ticks(barchart, mapping, { valueManual: true, valueMin: 5, valueMax: 5 })).not.toThrow()
  })

  it('the line chart is exported', () => {
    expect(linechart).toBeTruthy()
  })

  it('proposes the range the figure has now when the range is turned on', () => {
    const mapping = { bars: { value: ['g'], mappedType: 'string' }, size: { value: ['v'], mappedType: 'number' } }
    const node = document.createElement('div')
    renderChart(node, { chart: barchart, data: { dataset: rows, dataTypes: types }, mapping, visualOptions: {} })
    const svg = node.querySelector('svg')
    const [lo, hi] = currentRange(svg, 'value')
    expect(lo).toBe(0)
    expect(hi).toBeGreaterThanOrEqual(50)
    const next = fillTurnedOnRanges({ valueManual: false }, { valueManual: true, valueMin: 0, valueMax: 100 }, svg)
    expect(next.valueMax).toBe(hi)
    // already on: the numbers typed are left alone
    expect(fillTurnedOnRanges({ valueManual: true }, { valueManual: true, valueMin: 3, valueMax: 9 }, svg).valueMax).toBe(9)
  })

  it('keeps the keys of the parts when the theme changes what is drawn around them', () => {
    const mapping = { bars: { value: ['g'], mappedType: 'string' }, size: { value: ['v'], mappedType: 'number' } }
    const keysOfBars = (style) => {
      const node = document.createElement('div')
      renderChart(node, { chart: barchart, data: { dataset: rows, dataTypes: types }, mapping, visualOptions: {}, style })
      const svg = node.querySelector('svg')
      const keys = itemKeys(svg)
      return Array.from(svg.querySelectorAll('.ig-bar-mark, .ig-bar')).map((b) => keys.get(b))
    }
    const plain = keysOfBars({})
    // rounded ends turn the bars into paths, a grid adds lines, a frame adds a rectangle
    const themed = keysOfBars({ barRadius: 6, barCorners: 'end', axisGrid: 'both', borderShow: true, title: 'A title' })
    expect(plain).toHaveLength(3)
    expect(themed).toEqual(plain)
  })
})
