import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { ordination } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { autoMapChart, dimensionsOf } from './autoMap'
import { profileColumns } from './columnProfile'
import { abundanceTable, distanceMatrix, nmds, ordinate, pcoa, permanova } from '../../../rawgraphs-charts/src/ordination/community'

const typesOf = (rows) => Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

const sample = () => SAMPLES.find((s) => s.url.includes('Insect abundances'))
const load = () => {
  const [head, ...lines] = fs
    .readFileSync(path.join(__dirname, '../../public', sample().url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split('\t'))
  return lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
}

function draw(map, visualOptions = {}, lang = 'en') {
  const rows = load()
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart: ordination, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang })
  const texts = (selector) => Array.from(node.querySelectorAll(selector)).map((t) => t.textContent)
  return { r, node, texts }
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

describe('distances and the ordinations', () => {
  const table = [
    [4, 0, 2],
    [3, 1, 2],
    [0, 5, 1],
    [1, 4, 0],
    [2, 2, 2],
  ]

  it('Bray-Curtis and Jaccard of a small case, worked by hand', () => {
    const d = distanceMatrix(table, 'bray')
    expect(d[0][1]).toBeCloseTo(2 / 12, 12) // |4-3| + |0-1| = 2 over (4+3) + (0+1) + (2+2) = 12
    expect(d[0][0]).toBe(0)
    expect(d[0][1]).toBe(d[1][0])
    expect(distanceMatrix(table, 'jaccard')[0][1]).toBeCloseTo(1 - 2 / 3, 12) // shares 2 of 3 species
  })

  it('two empty samples are at distance 0 and an empty one is far from the rest', () => {
    const d = distanceMatrix([[0, 0], [0, 0], [3, 1]], 'bray')
    expect(d[0][1]).toBe(0)
    expect(d[0][2]).toBe(1)
  })

  it('abundances that are empty or negative count as 0', () => {
    expect(abundanceTable([[1, '', -2, 'x', '3,5']])).toEqual([[1, 0, 0, 0, 3.5]])
  })

  it('PCoA gives back the distances when they are Euclidean', () => {
    const d = distanceMatrix(table, 'euclidean')
    const r = pcoa(d, 3)
    const back = (i, j) => Math.hypot(...r.coords[i].map((v, k) => v - r.coords[j][k]))
    expect(back(0, 2)).toBeCloseTo(d[0][2], 8)
    expect(r.proportion.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8)
  })

  it('NMDS and PERMANOVA are repeatable and separate groups that are apart', () => {
    const rows = load()
    const species = Object.keys(rows[0]).filter((k) => k.startsWith('sp'))
    const d = distanceMatrix(abundanceTable(rows.map((r) => species.map((k) => r[k]))), 'bray')
    const a = nmds(d)
    const b = nmds(d)
    expect(a.stress).toBe(b.stress)
    expect(a.stress).toBeLessThan(0.2)
    const test = permanova(d, rows.map((r) => r.habitat), 499, 5)
    expect(test.p).toBeLessThan(0.01)
    expect(test.R2).toBeGreaterThan(0.2)
    expect(test.dfBetween).toBe(2)
    expect(test.dfWithin).toBe(33)
    expect(permanova(d, rows.map(() => 'one'))).toBeNull()
  })

  it('asks for enough samples and columns', () => {
    expect(ordinate([{ abund: [1, 2] }], {}).problem.kind).toBe('few')
    expect(ordinate(Array.from({ length: 5 }, () => ({ abund: [1] })), {}).problem.kind).toBe('columns')
    expect(ordinate(Array.from({ length: 301 }, () => ({ abund: [1, 2] })), {}).problem.kind).toBe('many')
  })
})

describe('the ordination chart from a table of abundances', () => {
  const species = Array.from({ length: 20 }, (_, i) => `sp${String(i + 1).padStart(2, '0')}`)
  const map = { abundances: species, group: ['habitat'], color: ['habitat'], label: ['sample'] }

  it('is what the example and the auto-mapping give', () => {
    expect(sample().map.abundances).toEqual(species)
    const rows = load()
    const auto = autoMapChart(ordination, { dataset: rows, dataTypes: typesOf(rows) }, profileColumns(rows, typesOf(rows)))
    expect(auto.mapping.abundances.value).toEqual(species)
    expect(auto.mapping.group.value).toEqual(['habitat'])
    expect(auto.ready).toBe(true)
    expect(auto.quality).toBe('good')
    const required = dimensionsOf(ordination, auto.mapping).filter((d) => d.required).map((d) => d.id)
    expect(required).toEqual(['abundances'])
  })

  it('draws a PCoA with its axes, the note and the test', () => {
    const { r, node, texts } = draw(map)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-ord-point')).toHaveLength(36)
    expect(node.querySelectorAll('.ig-ord-ellipse')).toHaveLength(3)
    expect(texts('#x\\ axis text').pop()).toMatch(/^PCoA 1 \(\d+\.\d %\)$/)
    expect(texts('#y\\ axis text').pop()).toMatch(/^PCoA 2 \(\d+\.\d %\)$/)
    expect(texts('.ig-ord-note-1')[0]).toBe('PCoA · Bray-Curtis · 36 samples · 20 species')
    expect(texts('.ig-ord-note-2')[0]).toMatch(/^PERMANOVA: pseudo-F = [\d.]+, R² = [\d.]+, p = 0\.00\d+ \(999 permutations\)$/)
  })

  it('draws an NMDS with its stress, other axes and no test without groups', () => {
    const nm = draw(map, { method: 'nmds', transform: 'sqrt', distance: 'hellinger' })
    expect(nm.texts('.ig-ord-note-1')[0]).toMatch(/^NMDS · Hellinger, square root · 36 samples · 20 species · stress = 0\.\d+$/)
    expect(nm.texts('#x\\ axis text').pop()).toBe('NMDS 1')
    const other = draw(map, { axisPair: '1-3' })
    expect(other.texts('#y\\ axis text').pop()).toMatch(/^PCoA 3/)
    const ungrouped = draw({ abundances: species })
    expect(ungrouped.node.querySelectorAll('.ig-ord-note-2')).toHaveLength(0)
  })

  it('says it in Spanish', () => {
    const { node } = draw(map, {}, 'es')
    expect(node.querySelector('.ig-ord-note-1').textContent).toBe('PCoA · Bray-Curtis · 36 muestras · 20 especies')
    expect(node.querySelector('.ig-ord-note-2').textContent).toMatch(/permutaciones\)$/)
  })

  it('asks for two columns at least', () => {
    const { r } = draw({ abundances: species.slice(0, 1), group: ['habitat'] })
    expect(r.error).toMatch(/at least 2/)
  })
})
