import { beforeAll, describe, expect, it } from 'vitest'
import { clustermap } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { clusterLines } from '../../../rawgraphs-charts/src/clustermap/render'

// two blocks: r1 and r3 live in c1 and c3, r2 and r4 in c2 and c4, so clustering must put them together
const TABLE = {
  r1: [9, 1, 8, 1],
  r2: [1, 8, 1, 9],
  r3: [8, 2, 9, 2],
  r4: [2, 9, 2, 8],
}
const dataset = Object.entries(TABLE).flatMap(([r, v]) => v.map((x, i) => ({ r, c: `c${i + 1}`, v: x })))
const dataTypes = { r: 'string', c: 'string', v: 'number' }
const mapping = {
  rows: { value: ['r'], mappedType: 'string' },
  columns: { value: ['c'], mappedType: 'string' },
  color: { value: ['v'], mappedType: 'number', config: { aggregation: 'sum' } },
}
function draw(visualOptions = {}, rows = dataset) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: clustermap, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}
const texts = (node, cls) => Array.from(node.querySelectorAll(cls)).map((t) => t.textContent)

describe('heat map with dendrograms', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('draws a cell per value, the names and both dendrograms', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-cm-cell')).toHaveLength(16)
    expect(texts(node, '.ig-cm-row-label')).toHaveLength(4)
    expect(texts(node, '.ig-cm-column-label')).toHaveLength(4)
    // one segment per merge: n - 1
    expect(node.querySelectorAll('.ig-cm-row-tree path')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-cm-column-tree path')).toHaveLength(3)
  })

  it('puts the similar rows and columns next to each other', () => {
    const { node } = draw()
    const rows = texts(node, '.ig-cm-row-label')
    const cols = texts(node, '.ig-cm-column-label')
    const near = (list, a, b) => Math.abs(list.indexOf(a) - list.indexOf(b)) === 1
    expect(near(rows, 'r1', 'r3')).toBe(true)
    expect(near(rows, 'r2', 'r4')).toBe(true)
    expect(near(cols, 'c1', 'c3')).toBe(true)
    expect(near(cols, 'c2', 'c4')).toBe(true)
  })

  it('keeps the order of the data and draws no tree when asked not to group', () => {
    const { node } = draw({ clusterRows: false, clusterColumns: false })
    expect(texts(node, '.ig-cm-row-label')).toEqual(['r1', 'r2', 'r3', 'r4'])
    expect(texts(node, '.ig-cm-column-label')).toEqual(['c1', 'c2', 'c3', 'c4'])
    expect(node.querySelectorAll('.ig-cm-row-tree')).toHaveLength(0)
    expect(node.querySelectorAll('.ig-cm-column-tree')).toHaveLength(0)
  })

  it('writes the values in the cells when asked', () => {
    const { node } = draw({ showValues: true, decimals: 0, cellGap: 0 })
    const values = texts(node, '.ig-cm-value')
    expect(values).toHaveLength(16)
    expect(values).toContain('9')
  })

  it('works with every distance and linkage, and standardizing', () => {
    ;['euclidean', 'cityblock', 'braycurtis', 'correlation'].forEach((metric) => {
      ;['average', 'complete', 'single', 'ward'].forEach((method) => {
        const { r } = draw({ metric, method, standardize: 'rows' })
        expect(r.error).toBeNull()
      })
    })
    expect(draw({ standardize: 'columns' }).node.querySelectorAll('.ig-cm-cell')).toHaveLength(16)
  })

  it('leaves the cells with no value empty and still groups', () => {
    const missing = dataset.filter((d) => !(d.r === 'r1' && d.c === 'c2'))
    const { node, r } = draw({}, missing)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-cm-cell')).toHaveLength(16)
  })

  it('clusters the lines with the chosen distance, and Ward falls back to average for other distances', () => {
    const lines = Object.values(TABLE)
    const a = clusterLines(lines, 'euclidean', 'ward')
    expect(a.Z).toHaveLength(3)
    expect(clusterLines(lines, 'braycurtis', 'ward').Z[0][2]).toBeCloseTo(clusterLines(lines, 'braycurtis', 'average').Z[0][2], 12)
    expect(clusterLines([[1, 2]], 'euclidean', 'average')).toEqual({ order: [0], Z: [] })
  })
})
