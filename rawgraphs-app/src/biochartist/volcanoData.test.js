import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { volcano } from '@rawgraphs/rawgraphs-charts'
import baseCharts from '../charts'
import { renderChart } from './render'
import { SAMPLES, samplesFor } from './samples'
import { templateTable } from './templates'
import { autoMapChart, dimensionsOf, missingDimensions } from './autoMap'
import { diagnoseFit } from './fit'
import { missingDims } from './useAs'
import { profileColumns } from './columnProfile'
import { compareConditions, conditionOrder } from '../../../rawgraphs-charts/src/volcano/stats'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(rows, map, visualOptions = {}, { lang = 'en' } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart: volcano, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang })
  const all = (selector) => Array.from(node.querySelectorAll(selector))
  const texts = (selector) => all(selector).map((t) => t.textContent)
  return { node, r, all, texts }
}

const readSample = (sample) => {
  const [head, ...lines] = fs
    .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split('\t'))
  return lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

// "up" is four times higher when treated, "same" does not change
const values = { up: [[10, 11, 9], [40, 44, 36]], same: [[5, 6, 7], [6, 5, 7]], down: [[80, 90, 100], [20, 21, 25]] }
const rows = Object.entries(values).flatMap(([gene, [a, b]]) => [
  ...b.map((v) => ({ gene, group: 'treated', value: v })),
  ...a.map((v) => ({ gene, group: 'control', value: v })),
])
const map = { feature: ['gene'], condition: ['group'], measurement: ['value'] }
const input = rows.map((d) => ({ feature: d.gene, condition: d.group, measurement: d.value }))

describe('comparing two conditions', () => {
  it('takes the control as the reference unless another is written', () => {
    expect(conditionOrder(['treated', 'Control'])).toEqual(['Control', 'treated'])
    expect(conditionOrder(['b', 'a'])).toEqual(['b', 'a'])
    expect(conditionOrder(['control', 'treated'], ' Treated ')).toEqual(['treated', 'control'])
  })

  it('gives the log2 ratio of geometric means and adjusts the p-values', () => {
    const r = compareConditions(input)
    expect(r.groups).toEqual(['control', 'treated'])
    const [up, same, down] = r.points
    expect(up.effect).toBeCloseTo(2, 12)
    expect(same.effect).toBeCloseTo(0, 12)
    expect(down.effect).toBeLessThan(-1.5)
    expect(up.n).toEqual([3, 3])
    expect(up.p).toBeLessThan(0.01)
    r.points.forEach((d) => expect(d.adjusted).toBeGreaterThanOrEqual(d.p))
    expect(compareConditions(input, { adjust: 'none' }).points[0].adjusted).toBe(up.p)
    expect(compareConditions(input, { reference: 'treated' }).points[0].effect).toBeCloseTo(-2, 12)
  })

  it('leaves out what cannot be compared', () => {
    const extra = [
      { feature: 'one', condition: 'control', measurement: 4 },
      { feature: 'one', condition: 'treated', measurement: 8 },
      { feature: 'zero', condition: 'control', measurement: 0 },
      { feature: 'zero', condition: 'control', measurement: 0 },
      { feature: 'zero', condition: 'treated', measurement: 3 },
      { feature: 'zero', condition: 'treated', measurement: 5 },
    ]
    const r = compareConditions(input.concat(extra))
    expect(r.points).toHaveLength(3)
    // 'one' has a single value per group, 'zero' none usable in the control
    expect(r.left).toBe(2)
    expect(r.unusable).toBe(2)
    // with a pseudocount the zeros have a logarithm
    const added = compareConditions(input.concat(extra), { pseudocount: 1 })
    expect(added.unusable).toBe(0)
    expect(added.left).toBe(1)
    expect(added.points.map((d) => d.label)).toContain('zero')
    expect(compareConditions(input.concat([{ feature: 'up', condition: 'third', measurement: 1 }])).points).toEqual([])
  })
})

describe('volcano plot from measurements', () => {
  it('draws the comparison with its note in both languages', () => {
    const { r, all, texts } = draw(rows, map, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-volcano-point')).toHaveLength(3)
    expect(texts('.ig-volcano-count')).toEqual(['↓ 1', '↑ 1'])
    expect(texts('.ig-volcano-label').sort()).toEqual(['down', 'up'])
    expect(texts('.ig-volcano-ylabel')).toEqual(['−log10(p ajustado)'])
    expect(texts('.ig-volcano-note')).toEqual([
      'Prueba t de Welch · Benjamini-Hochberg (FDR)',
      'treated (n = 3) frente a control (n = 3) · 3 variables',
    ])
    expect(all('.ig-volcano-point title')[0].textContent).toContain('adjusted p')
  })

  it('says what is missing', () => {
    expect(draw(rows, { feature: ['gene'] }).all('.ig-volcano-message')).toHaveLength(1)
    const three = rows.concat({ gene: 'up', group: 'other', value: 3 })
    expect(draw(three, map, {}, { lang: 'es' }).texts('.ig-volcano-message')).toEqual([
      'La condición necesita exactamente dos grupos: tiene 3',
    ])
  })

  it('asks for the variables of the way it is being fed', () => {
    const ids = (list) => list.map((d) => d.id)
    expect(ids(missingDimensions(volcano, {}))).toEqual(['feature', 'condition', 'measurement'])
    expect(ids(missingDimensions(volcano, { effect: { value: ['fc'] } }))).toEqual(['pvalue'])
    expect(ids(missingDims(volcano, { effect: { value: ['fc'] }, pvalue: { value: ['p'] } }))).toEqual([])
    expect(dimensionsOf(volcano, {}).filter((d) => d.required)).toHaveLength(3)
  })

  it('maps each kind of table by itself, example files and template', () => {
    const [raw, computed] = samplesFor('igraphs.volcano')
    for (const sample of [raw, computed]) {
      const table = readSample(sample)
      const drawn = draw(table, sample.map)
      expect(drawn.r.error).toBeNull()
      expect(drawn.all('.ig-volcano-message')).toHaveLength(0)
      expect(drawn.all('.ig-volcano-up').length).toBeGreaterThan(0)
      const data = { dataset: table, dataTypes: typesOf(table) }
      const auto = autoMapChart(volcano, data)
      expect(auto.ready).toBe(true)
      Object.entries(sample.map)
        .filter(([dim]) => dim !== 'label')
        .forEach(([dim, cols]) => expect([dim, auto.mapping[dim] && auto.mapping[dim].value]).toEqual([dim, cols]))
      expect(diagnoseFit(volcano, data, profileColumns(table, data.dataTypes)).status).toBe('ok')
    }
    for (const lang of ['es', 'en']) {
      const template = templateTable('igraphs.volcano', lang)
      expect(draw(template.rows, template.map, {}, { lang }).all('.ig-volcano-point')).toHaveLength(40)
      const auto = autoMapChart(volcano, { dataset: template.rows, dataTypes: typesOf(template.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(template.map).forEach(([dim, cols]) => expect(auto.mapping[dim].value).toEqual(cols))
    }
  })
})

describe('Manhattan plot switched off', () => {
  it('is not offered, nor its example', () => {
    const ids = baseCharts.map((c) => c.metadata.id)
    expect(ids).toContain('igraphs.volcano')
    expect(ids).not.toContain('igraphs.manhattan')
    expect(SAMPLES.filter((s) => ids.includes(s.chartId) && s.chartId === 'igraphs.manhattan')).toEqual([])
  })
})
