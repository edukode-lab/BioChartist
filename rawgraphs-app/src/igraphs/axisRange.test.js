import { describe, expect, it } from 'vitest'
import { barchart, histogram, linechart } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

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
})
