import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { subpies } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart } from './autoMap'
import { DEFAULT_STYLE } from './globalStyle'
import { groupParts } from '../../../rawgraphs-charts/src/subpies/stats'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(rows, map, visualOptions = {}, { lang = 'en', style } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart: subpies, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang, style })
  const all = (selector) => Array.from(node.querySelectorAll(selector))
  const texts = (selector) => all(selector).map((t) => t.textContent)
  return { node, r, all, texts }
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

const rows = [
  ['A', 'a1', 6], ['A', 'a2', 3], ['A', 'a1', 1], ['B', 'b1', 4], ['B', 'b2', 4], ['C', 'c1', 2], ['C', 'c2', 0], ['C', '', 5],
].map(([group, kind, n]) => ({ group, kind, n }))
const map = { group: ['group'], subgroup: ['kind'], size: ['n'] }

describe('groups and parts', () => {
  it('adds up by group and subgroup, biggest first', () => {
    const { groups, total } = groupParts(rows.map((d) => ({ group: d.group, subgroup: d.kind, size: d.n })))
    expect(groups.map((g) => [g.group, g.total])).toEqual([['A', 10], ['B', 8], ['C', 2]])
    expect(groups[0].parts).toEqual([{ name: 'a1', value: 7 }, { name: 'a2', value: 3 }])
    expect(total).toBe(20)
    expect(groupParts([{ group: 'x', subgroup: 'y' }, { group: 'x', subgroup: 'y' }]).total).toBe(2)
    expect(groupParts(rows.map((d) => ({ group: d.group, subgroup: d.kind, size: d.n })), { sort: 'original' }).groups[0].group).toBe('A')
  })

  it('adds up the smallest parts as others', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ group: 'g', subgroup: `s${i}`, size: 10 - i }))
    const g = groupParts(many, { maxParts: 4 }).groups[0]
    expect(g.parts.map((p) => p.value)).toEqual([10, 9, 8, 7 + 6 + 5])
    expect(g.parts[3].other).toBe(3)
    expect(g.total).toBe(45)
  })
})

describe('pie with sub-pies', () => {
  it('draws the main pie, the tree and one pie per group', () => {
    const { r, all, texts } = draw(rows, map, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-subpies-slice')).toHaveLength(3)
    expect(all('.ig-subpies-group')).toHaveLength(3)
    expect(all('.ig-subpies-part')).toHaveLength(5)
    expect(texts('.ig-subpies-share')).toEqual(['50 %', '40 %', '10 %'])
    expect(texts('.ig-subpies-total')).toEqual(['n = 20'])
    expect(texts('.ig-subpies-name')[0]).toBe('A · 50 %')
    expect(texts('.ig-subpies-legend')[0]).toBe('a1 70 %')
    expect(all('.ig-subpies-tree path').length).toBeGreaterThan(1)
  })

  it('shows values, donuts, two rows and others in Spanish', () => {
    const wide = Array.from({ length: 8 }, (_, g) => Array.from({ length: 5 }, (_, k) => ({ group: `G${g}`, kind: `K${k}`, n: 5 - k + g })).flat()).flat()
    const drawn = draw(wide, map, { showValues: 'value', donut: true, maxParts: 3, sizeByTotal: false }, { lang: 'es' })
    expect(drawn.r.error).toBeNull()
    expect(drawn.all('.ig-subpies-group')).toHaveLength(8)
    expect(drawn.texts('.ig-subpies-other')[0]).toMatch(/^Otros \(3\) \d+$/)
    expect(drawn.texts('.ig-subpies-share')[0]).toMatch(/^\d+$/)
    expect(drawn.node.innerHTML).not.toContain('NaN')
    expect(draw([{ group: '', kind: '', n: 1 }], map, {}, { lang: 'es' }).texts('.ig-subpies-message')).toEqual(['Elige los grupos y los subgrupos'])
  })

  it('has its parts follow the palette with their group', () => {
    const { all } = draw(rows, map, {}, { style: { ...DEFAULT_STYLE, palette: 'okabe' } })
    const fills = all('.ig-subpies-slice').map((p) => p.style.fill || p.getAttribute('fill'))
    expect(new Set(fills).size).toBe(3)
  })

  it('maps the example and the template by itself', () => {
    const sample = SAMPLES.find((s) => s.chartId === 'igraphs.subpies')
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const table = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    expect(draw(table, sample.map).all('.ig-subpies-group')).toHaveLength(5)
    const own = autoMapChart(subpies, { dataset: table, dataTypes: typesOf(table) })
    expect(own.ready).toBe(true)
    Object.entries(sample.map).forEach(([dim, cols]) => expect([dim, own.mapping[dim] && own.mapping[dim].value]).toEqual([dim, cols]))
    for (const lang of ['es', 'en']) {
      const template = templateTable('igraphs.subpies', lang)
      expect(draw(template.rows, template.map, {}, { lang }).all('.ig-subpies-group')).toHaveLength(4)
      const auto = autoMapChart(subpies, { dataset: template.rows, dataTypes: typesOf(template.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(template.map).forEach(([dim, cols]) => expect([dim, auto.mapping[dim] && auto.mapping[dim].value]).toEqual([dim, cols]))
    }
  })
})
