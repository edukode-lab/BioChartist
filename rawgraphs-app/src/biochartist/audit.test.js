// Regression tests for the problems found in the December 2026 audit (docs/AUDIT-2026-12.md)
import { describe, expect, it } from 'vitest'
import { inferTypes, parseDataset } from '@rawgraphs/rawgraphs-core'
import charts from '../charts'
import { renderChart } from './render'
import { buildDimensionMapping } from './autoMap'
import { permanova, seeded, speciesVectors } from '../../../rawgraphs-charts/src/ordination/community'
import { fitArrow } from '../../../rawgraphs-charts/src/ordination/stats'
import { parseAndCheckData, normalizeJsonArray } from '../hooks/useDataLoaderUtils/parser'
import { matrixToObjects } from '../../../rawgraphs-core/src/importExport/utils'
import { rarefaction } from '../../../rawgraphs-charts/src/rarefaction/stats'
import { geometryId } from '../../../rawgraphs-charts/src/charts-utils'
import { jacobiEigen } from '../../../rawgraphs-charts/src/linalg'
import { lowessFit } from '../../../rawgraphs-charts/src/curves'
import { lowess } from '../../../rawgraphs-charts/src/regdiag/stats'
import { leafOrder } from '../../../rawgraphs-charts/src/clustermap/cluster'
import { mapData as sankeyMap } from '../../../rawgraphs-charts/src/sankeydiagram/mapping'
import { mapData as matrixMap } from '../../../rawgraphs-charts/src/matrixplot/mapping'
import { mapData as boxMap } from '../../../rawgraphs-charts/src/boxplot/mapping'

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

describe('gantt lines', () => {
  it('tasks with the same start, or identical ones, go on different lines (one hid the other)', () => {
    const rows = [
      { g: 'A', s: '1', e: '5' },
      { g: 'A', s: '1', e: '8' },
      { g: 'A', s: '1', e: '5' },
      { g: 'A', s: '8', e: '9' },
    ]
    const { r, svg } = draw('rawgraphs.ganttchart', rows, { startDate: ['s'], endDate: ['e'], group: ['g'] })
    expect(r.error).toBeFalsy()
    const bars = Array.from(svg.querySelectorAll('g[id="A"] > rect'))
    expect(bars).toHaveLength(4)
    // three lines for the three tasks that start at 1; the one from 8 to 9 shares the first line
    const lines = bars.map((b) => b.getAttribute('y'))
    expect(new Set(lines).size).toBe(3)
    const late = bars.find((b) => b.getAttribute('x') === bars.reduce((m, c) => (+c.getAttribute('x') > +m.getAttribute('x') ? c : m)).getAttribute('x'))
    expect(lines.filter((y) => y === late.getAttribute('y'))).toHaveLength(2)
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

describe('heavy algorithms', () => {
  it('Jacobi stops once converged and still reconstructs a 120 x 120 matrix', () => {
    const n = 120
    let seed = 7
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const b = Array.from({ length: n }, () => Array.from({ length: n }, () => r() - 0.5))
    const a = b.map((row, i) => row.map((_, j) => b.reduce((s, rr) => s + rr[i] * rr[j], 0)))
    const t = performance.now()
    const { values, vectors } = jacobiEigen(a)
    const ms = performance.now() - t
    let worst = 0
    for (let i = 0; i < n; i += 7) {
      for (let j = 0; j < n; j += 5) {
        const back = values.reduce((s, v, k) => s + v * vectors[k][i] * vectors[k][j], 0)
        worst = Math.max(worst, Math.abs(back - a[i][j]))
      }
    }
    expect(worst).toBeLessThan(1e-9 * Math.max(...values))
    // all 100 sweeps took seconds here; converged it is a few
    expect(ms).toBeLessThan(3000)
  })

  // statsmodels 0.15 lowess(y, x, frac=0.5, it=3, delta=2.0)
  const X = [0.0, 0.75, 1.5, 2.1, 2.85, 3.6, 4.2, 4.95, 5.7, 6.3, 7.05, 7.8, 8.4, 9.15, 9.9, 10.5, 11.25, 12.0, 12.6, 13.35, 14.1, 14.7, 15.45, 16.2, 16.8, 17.55, 18.3, 18.9, 19.65, 20.4]
  const Y = [-0.25, 0.197404, 0.629426, 0.444218, 0.813416, 1.132039, 0.83545, 1.046865, 1.1963, 0.763209, 0.811473, 0.265501, 0.284988, 0.241465, -0.357746, -0.350783, -0.371561, -0.906802, -0.821576, -0.715773, -1.099923, -0.882453, -1.155767, -0.822764, -0.481267, -0.619764, -0.182163, 0.216814, 0.11366, 0.544113]
  const REF = [0.2365862486, 0.3409975985, 0.4454089483, 0.5166692205, 0.6057445607, 0.6821677048, 0.74330622, 0.7523593385, 0.761412457, 0.6759478431, 0.5691170756, 0.3973368015, 0.2599125823, 0.0616179746, -0.1366766331, -0.2754990744, -0.449027126, -0.5831843478, -0.6905101252, -0.7444774749, -0.7984448245, -0.7678573123, -0.7296229219, -0.5819500097, -0.4638116799, -0.3062952551, -0.1487788303, -0.0136873394, 0.1551770243, 0.3324890739]
  it('LOWESS with delta interpolates as statsmodels (both smoothers)', () => {
    const pts = X.map((x, i) => ({ x, y: Y[i] }))
    lowessFit(pts, 0.5, 3, 2).ys.forEach((v, i) => expect(v).toBeCloseTo(REF[i], 6))
    lowess(pts, 0.5, 3, 2).forEach((p, i) => expect(p.y).toBeCloseTo(REF[i], 6))
  })

  it('the leaf order of a long single-linkage chain needs no deep recursion', () => {
    const n = 20000
    const Z = Array.from({ length: n - 1 }, (_, i) => [i === 0 ? 0 : n + i - 1, i + 1, i + 1, i + 2])
    const order = leafOrder(Z)
    expect(order).toHaveLength(n)
    expect(order[0]).toBe(0)
    expect(order[n - 1]).toBe(n - 1)
  })

  it('the boxplot colours a group once, not once per row (20 000 rows took minutes)', () => {
    const rows = Array.from({ length: 20000 }, (_, i) => ({ g: 'a', v: i % 97, c: 'x' + (i % 3) }))
    const mapping = { group: { value: 'g' }, value: { value: 'v' }, color: { value: 'c' } }
    const t = performance.now()
    const out = boxMap(rows, mapping, { g: 'string', v: 'number', c: 'string' }, chartOf('rawgraphs.boxplot').dimensions)
    expect(performance.now() - t).toBeLessThan(2000)
    expect(out).toHaveLength(20000)
    expect(new Set(out.map((d) => d.color)).size).toBe(1)
  })
})

describe('low-severity fixes', () => {
  it('B1: a column called __proto__ or constructor is renamed on import, not lost', () => {
    const [, rows] = parseAndCheckData(['__proto__,constructor,v', 'a,b,1', 'c,d,2'].join('\n'), {})
    expect(rows.columns).toEqual(['__proto___', 'constructor_', 'v'])
    expect(rows[0]).toEqual({ __proto___: 'a', constructor_: 'b', v: '1' })
    expect(Object.getPrototypeOf(rows[0])).toBe(Object.prototype)
    const json = normalizeJsonArray(JSON.parse('[{"__proto__":"x","toString":"y","v":1}]'))
    expect(json[0]).toEqual({ __proto___: 'x', toString_: 'y', v: 1 })
  })
  it('B1: a renamed column does not clash with one that already has that name', () => {
    const [, rows] = parseAndCheckData(['constructor,constructor_', '1,2'].join('\n'), {})
    expect(rows.columns).toEqual(['constructor__', 'constructor_'])
  })
  it('B2: opening a project keeps a __proto__ column as data', () => {
    const [row] = matrixToObjects([[{ polluted: true }, 2]], ['__proto__', 'v'])
    expect(Object.keys(row)).toEqual(['__proto__', 'v'])
    expect(Object.getPrototypeOf(row)).toBe(Object.prototype)
    expect(row.polluted).toBeUndefined()
  })
  it('B4: empty cells and zero sizes leave no NaN or undefined in the SVG', () => {
    const holes = [
      { a: 'x', b: 'p', v: '3', w: '2', u: '1' },
      { a: '', b: 'q', v: '', w: '', u: '' },
      { a: 'y', b: '', v: '4', w: '5', u: '2' },
      { a: 'z', b: 'p', v: '2', w: '1', u: '3' },
    ]
    const cases = [
      ['rawgraphs.bubblechart', holes, { x: ['v'], y: ['w'], label: ['a'] }],
      ['rawgraphs.matrixplot', holes, { x: ['a'], y: ['b'], size: ['v'] }],
      ['rawgraphs.radarchart', holes, { axes: ['v', 'w', 'u'], series: ['a'] }],
    ]
    for (const [id, rows, map] of cases) {
      const { r, svg } = draw(id, rows, map)
      expect(r.error, id).toBeFalsy()
      expect(svg.outerHTML, id).not.toMatch(/NaN|undefined/)
    }
    const zeros = ['a', 'b'].map((k) => ({ k, v: '0' }))
    expect(draw('rawgraphs.circlepacking', zeros, { hierarchy: ['k'], size: ['v'] }).r.error).toMatch(/above zero/)
  })
  it('B5: an ordination with no rows says so instead of drawing NaN axes', () => {
    const chart = chartOf('igraphs.ordination')
    const dataTypes = { x: 'number', y: 'number' }
    const mapping = {
      x: buildDimensionMapping(chart.dimensions.find((d) => d.id === 'x'), ['x'], dataTypes),
      y: buildDimensionMapping(chart.dimensions.find((d) => d.id === 'y'), ['y'], dataTypes),
    }
    const node = document.createElement('div')
    const r = renderChart(node, { chart, data: { dataset: [], dataTypes, errors: [] }, mapping, visualOptions: {} })
    expect(r.error).toBeFalsy()
    const svg = node.querySelector('svg')
    expect(svg.outerHTML).not.toMatch(/NaN/)
    expect(svg.querySelector('.ig-ord-message')).toBeTruthy()
  })
  it('B8: species arrows give the same p-values as before, to the last bit', () => {
    // the code before the fix: fitArrow on every permutation
    const before = (coords, table, permutations, seed) => {
      const rand = seeded(seed)
      const n = coords.length
      return table[0].flatMap((_, j) => {
        const v = table.map((r) => r[j])
        const fit = fitArrow(coords.map((c, i) => ({ x: c[0], y: c[1], v: v[i] })))
        if (!fit) return []
        let over = 0
        const order = v.slice()
        for (let k = 0; k < permutations; k++) {
          for (let i = n - 1; i > 0; i--) {
            const r = Math.floor(rand() * (i + 1))
            ;[order[i], order[r]] = [order[r], order[i]]
          }
          const f = fitArrow(coords.map((c, i) => ({ x: c[0], y: c[1], v: order[i] })))
          if (f && f.r2 >= fit.r2 - 1e-12) over++
        }
        return [{ index: j, x: fit.x, y: fit.y, r2: fit.r2, p: (over + 1) / (permutations + 1) }]
      })
    }
    const rand = seeded(11)
    const coords = Array.from({ length: 40 }, () => [rand() - 0.5, rand() - 0.5])
    const table = coords.map(([x, y]) => [x * 3 + rand(), rand(), 0, y - x + rand() * 0.1, Math.round(rand() * 4)])
    expect(speciesVectors(coords, table, 199, 3)).toEqual(before(coords, table, 199, 3))
  })
})

describe('single-file build', () => {
  it('B11: "<!--" in the inlined code is escaped and the code still means the same', async () => {
    const { safeScript } = await import('../../vite.single.js')
    const code = 'globalThis.__b11 = ["<!--<script>", /<!--/u.test("<!--"), `</script>`]'
    const safe = safeScript(code)
    expect(safe).not.toMatch(/<!--|<\/script/i)
    new Function(safe)()
    expect(globalThis.__b11).toEqual(['<!--<script>', true, '</script>'])
  })
})
