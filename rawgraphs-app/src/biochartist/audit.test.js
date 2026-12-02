// Regression tests for the problems found in the December 2026 audit (docs/AUDIT-2026-12.md)
import { describe, expect, it } from 'vitest'
import { inferTypes, parseDataset } from '@rawgraphs/rawgraphs-core'
import charts from '../charts'
import { renderChart } from './render'
import { buildDimensionMapping } from './autoMap'
import { permanova } from '../../../rawgraphs-charts/src/ordination/community'
import { rarefaction } from '../../../rawgraphs-charts/src/rarefaction/stats'
import { geometryId } from '../../../rawgraphs-charts/src/charts-utils'
import { mapData as sankeyMap } from '../../../rawgraphs-charts/src/sankeydiagram/mapping'
import { mapData as matrixMap } from '../../../rawgraphs-charts/src/matrixplot/mapping'

HTMLCanvasElement.prototype.getContext = function () {
  return { font: '', measureText: (s) => ({ width: String(s).length * 6 }) }
}
window.SVGElement.prototype.getComputedTextLength = function () {
  return (this.textContent || '').length * 6
}
window.SVGElement.prototype.getBBox = function () {
  return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
}

const chartOf = (id) => charts.find((c) => c.metadata.id === id)
function draw(id, rows, map, visualOptions = {}) {
  const chart = chartOf(id)
  const opts = { locale: 'en-US', decimal: '.', group: '' }
  const data = parseDataset(rows, inferTypes(rows, opts), opts)
  const mapping = {}
  Object.entries(map).forEach(([k, cols]) => {
    mapping[k] = buildDimensionMapping(chart.dimensions.find((d) => d.id === k), cols, data.dataTypes)
  })
  const node = document.createElement('div')
  const r = renderChart(node, { chart, data, mapping, visualOptions })
  return { r, svg: node.querySelector('svg') }
}

describe('prototype pollution from the data', () => {
  it('an arc diagram node called __proto__ leaves Object.prototype alone', () => {
    const rows = [
      { s: '__proto__', t: 'alpha', w: '3' },
      { s: 'alpha', t: 'beta', w: '2' },
      { s: 'beta', t: '__proto__', w: '1' },
      { s: 'constructor', t: 'beta', w: '4' },
    ]
    const { r } = draw('rawgraphs.arcdiagram', rows, { source: ['s'], target: ['t'], size: ['w'] }, { orderNodesBy: 'Minimize overlaps' })
    expect(r.error).toBeFalsy()
    expect(Object.keys(Object.prototype)).toEqual([])
    expect({}.alpha).toBeUndefined()
    expect({}.beta).toBeUndefined()
  })
})

describe('links are keyed by the pair, not by the joined names', () => {
  it('sankey keeps A→BC apart from AB→C, and 1→2 apart from 2→1', () => {
    const mapping = { source: { value: 's' }, target: { value: 't' }, size: { value: undefined } }
    const links = sankeyMap(
      [
        { s: 'A', t: 'BC' },
        { s: 'AB', t: 'C' },
        { s: 1, t: 2 },
        { s: 2, t: 1 },
      ],
      mapping,
      { s: 'string', t: 'string' },
      chartOf('rawgraphs.sankeydiagram').dimensions
    )
    expect(links).toHaveLength(4)
  })
  it('the matrix plot keeps a_b × c apart from a × b_c', () => {
    const mapping = { x: { value: 'x' }, y: { value: 'y' }, size: { value: undefined }, color: { value: undefined }, label: { value: undefined } }
    const cells = matrixMap(
      [
        { x: 'a_b', y: 'c' },
        { x: 'a', y: 'b_c' },
      ],
      mapping,
      { x: 'string', y: 'string' },
      chartOf('rawgraphs.matrixplot').dimensions
    )
    expect(cells).toHaveLength(2)
  })
})

describe('statistics on degenerate data', () => {
  it('PERMANOVA has nothing to test when every distance is 0 (it reported p = 0.001)', () => {
    const zero = Array.from({ length: 6 }, () => new Array(6).fill(0))
    expect(permanova(zero, ['a', 'a', 'a', 'b', 'b', 'b'])).toBeNull()
  })
  it('the sample coverage of a single unit is not a number, not 0/0 shown as "SC=NaN%"', () => {
    const r = rarefaction([[0, 1, 2]], 3, 2, 5)
    expect(Number.isNaN(r.coverage)).toBe(true)
  })
})

describe('empty cells and degenerate sizes', () => {
  it('grouped bars take an empty grouping cell (it threw "Cannot read properties of null")', () => {
    const rows = [
      { g: '2020', b: 'x', v: '1' },
      { g: '', b: 'y', v: '2' },
      { g: '2021', b: 'x', v: '3' },
    ]
    const { r } = draw('rawgraphs.barchartmultiset', rows, { groups: ['g'], bars: ['v'], series: ['b'] })
    expect(r.error).toBeFalsy()
  })
  it('a line with an empty value leaves a gap instead of a NaN path', () => {
    const rows = [1, 2, 3, 4, 5].map((x) => ({ x: String(x), y: x === 3 ? '' : String(x * 2) }))
    const { r, svg } = draw('rawgraphs.linechart', rows, { x: ['x'], y: ['y'] })
    expect(r.error).toBeFalsy()
    expect(svg.outerHTML).not.toMatch(/d="[^"]*NaN/)
  })
  it('a Voronoi treemap of zero sizes explains itself (it said "when linking, twin is null")', () => {
    const rows = ['a', 'b', 'c'].map((k) => ({ k, v: '0' }))
    const { r } = draw('rawgraphs.voronoitreemap', rows, { hierarchy: ['k'], size: ['v'] })
    expect(r.error).toMatch(/above zero/)
  })
  it('a sankey of zero flows explains itself instead of drawing NaN boxes', () => {
    const rows = [
      { s: 'a', t: 'b', v: '0' },
      { s: 'b', t: 'c', v: '0' },
    ]
    const { r } = draw('rawgraphs.sankeydiagram', rows, { source: ['s'], target: ['t'], size: ['v'] })
    expect(r.error).toMatch(/above zero/)
  })
})

describe('stable ids', () => {
  it('geometryId depends on the geometry only', () => {
    expect(geometryId('c', 1, 2, 3)).toBe(geometryId('c', 1, 2, 3))
    expect(geometryId('c', 1, 2, 3)).not.toBe(geometryId('c', 1, 2, 4))
    expect(geometryId('c', 0.1 + 0.2)).toBe(geometryId('c', 0.3))
  })
})
