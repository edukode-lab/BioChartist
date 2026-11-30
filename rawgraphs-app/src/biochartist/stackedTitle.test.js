import { beforeAll, describe, expect, it } from 'vitest'
import { barchartstacked } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

const dataset = [
  { place: 'A', birds: 12, plants: 40 },
  { place: 'B', birds: 20, plants: 25 },
  { place: 'C', birds: 7, plants: 31 },
]
const dataTypes = { place: 'string', birds: 'number', plants: 'number' }
const mapping = (measures) => ({
  stacks: { value: ['place'], mappedType: 'string' },
  bars: { value: measures, mappedType: 'number', config: { aggregation: measures.map(() => 'sum') } },
})

function draw(measures, visualOptions = {}) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: barchartstacked, data: { dataset, dataTypes }, mapping: mapping(measures), visualOptions, lang: 'es' })
  return { node, r }
}
// the title is the text of an axis group that is not a tick
const title = (node, axis) => {
  const g = node.querySelector('#' + axis)
  return Array.from(g.querySelectorAll('text')).filter((t) => !t.closest('.tick')).map((t) => t.textContent)
}

describe('stacked bars: title of the value axis', () => {
  // jsdom cannot measure SVG text: about 6 px per character is enough for the legend and the labels
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('names the measures above the vertical axis', () => {
    const { node, r } = draw(['birds', 'plants'])
    expect(r.error).toBeNull()
    expect(title(node, 'yAxis')).toEqual(['birds + plants [sum]'])
    // the names of the stacks keep their own title under the axis
    expect(title(node, 'xAxis')).toEqual(['place'])
  })

  it('puts it under the ticks of the horizontal bars, and the stacks title beside them', () => {
    const { node } = draw(['birds'], { barsOrientation: 'horizontal' })
    expect(title(node, 'xAxis')).toEqual(['birds [sum]'])
    expect(title(node, 'yAxis')).toEqual(['place'])
  })

  it('cuts a title that would not fit the plot', () => {
    const { node } = draw(['birds', 'plants'], { width: 120 })
    const [t] = title(node, 'yAxis')
    expect(t.endsWith('…')).toBe(true)
  })
})
