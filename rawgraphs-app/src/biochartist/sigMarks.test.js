import { beforeAll, describe, expect, it } from 'vitest'
import { boxplot, meanerror, violinplot } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'

// three groups far apart, so every pair is significant under any of the tests
const spread = (centre) => Array.from({ length: 8 }, (_, i) => centre + ((i * 7) % 5) - 2 + i * 0.1)
const dataset = [
  ...spread(10).map((y) => ({ g: 'A', y })),
  ...spread(20).map((y) => ({ g: 'B', y })),
  ...spread(30).map((y) => ({ g: 'C', y })),
]
const dataTypes = { g: 'string', y: 'number' }
const mapping = {
  value: { value: ['y'], mappedType: 'number' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}

function draw(chart, visualOptions = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}
const brackets = (node) => node.querySelectorAll('.ig-bracket')
const marks = (node) => Array.from(brackets(node)).map((b) => b.querySelector('text').textContent)
const note = (node, cls = '.ig-sig-note') => (node.querySelector(cls) || {}).textContent

describe('significance marks', () => {
  // jsdom cannot measure SVG text: about 6 px per character is enough for the legend and the labels
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  for (const [name, chart] of [
    ['box plot', boxplot],
    ['violin', violinplot],
  ]) {
    describe(name, () => {
      it('draws nothing without a test', () => {
        const { node, r } = draw(chart)
        expect(r.error).toBeNull()
        expect(brackets(node)).toHaveLength(0)
        expect(note(node)).toBeUndefined()
      })

      it('marks the pairs and names the test under the figure', () => {
        const { node, r } = draw(chart, { sigTest: 'auto' })
        expect(r.error).toBeNull()
        expect(marks(node)).toEqual(['***', '***', '***'])
        expect(note(node)).toBe('ANOVA + Tukey: * p < 0.05, ** p < 0.01, *** p < 0.001')
      })

      it('compares with rank tests when asked', () => {
        const { node } = draw(chart, { sigTest: 'rank', sigLabel: 'p' })
        expect(brackets(node)).toHaveLength(3)
        expect(marks(node).every((m) => m.startsWith('p'))).toBe(true)
        expect(note(node)).toBe('Kruskal–Wallis + Dunn (Holm)')
      })

      it('can leave the note out, and shows the pairs with no difference only when asked', () => {
        const same = dataset.map((d) => ({ ...d, y: d.y - { A: 0, B: 10, C: 20 }[d.g] }))
        expect(brackets(draw(chart, { sigTest: 'auto' }, same).node)).toHaveLength(0)
        expect(brackets(draw(chart, { sigTest: 'auto', sigShowNs: true }, same).node)).toHaveLength(3)
        expect(note(draw(chart, { sigTest: 'auto', sigNote: false }).node)).toBeUndefined()
      })

      it('keeps the brackets inside the figure', () => {
        const { node } = draw(chart, { sigTest: 'auto', height: 400 })
        const viz = node.querySelector('#viz')
        // the brackets sit above the plot area, in the room made at the top
        Array.from(brackets(node)).forEach((b) => {
          const y = +/V([-\d.]+)H/.exec(b.querySelector('path').getAttribute('d'))[1]
          expect(y).toBeGreaterThan(-60)
        })
        expect(viz).not.toBeNull()
      })
    })
  }

  it('mean ± error still marks its pairs after the refactor', () => {
    const { node, r } = draw(meanerror, { sigTest: 'control' })
    expect(r.error).toBeNull()
    expect(marks(node)).toEqual(['***', '***'])
    expect(note(node, '.ig-note')).toContain('ANOVA + Dunnett')
  })
})
