import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { pyramid, funnel, histogram } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart, missingDimensions } from './autoMap'
import { ageClasses, sideOrder, countPyramid } from '../../../rawgraphs-charts/src/pyramid/stats'
import { studies, egger } from '../../../rawgraphs-charts/src/funnel/stats'
import { pool } from '../../../rawgraphs-charts/src/forestplot/meta'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(chart, rows, map, visualOptions = {}, { lang = 'en' } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang })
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

describe('pyramid classes', () => {
  it('groups numbers into round classes', () => {
    const ages = ageClasses([0, 3, 12, 47, 89])
    expect(ages.width).toBe(5)
    expect(ages.labels[0]).toBe('0–4')
    expect(ages.labels[ages.labels.length - 1]).toBe('85–89')
    expect([0, 4, 5, 89, '', 'x'].map(ages.classOf)).toEqual([0, 0, 1, 17, -1, -1])
    expect(ageClasses([1, 2, 3]).labels).toEqual(['1', '2', '3'])
    expect(ageClasses([10.5, 12, 29.9], 10).labels).toEqual(['10–20', '20–30'])
  })

  it('orders classes written as text by their first number', () => {
    const c = ageClasses(['10-14', '5-9', '80+', '<5', '5-9'])
    expect(c.labels).toEqual(['<5', '5-9', '10-14', '80+'])
    expect(c.classOf('80+')).toBe(3)
    expect(ageClasses(['young', 'adult', 'old']).labels).toEqual(['young', 'adult', 'old'])
  })

  it('puts males on the left in either language', () => {
    expect(sideOrder(['Female', 'Male'])).toEqual(['Male', 'Female'])
    expect(sideOrder(['mujer', 'hombre'])).toEqual(['hombre', 'mujer'])
    expect(sideOrder(['M', 'H'])).toEqual(['H', 'M'])
    expect(sideOrder(['F', 'M'])).toEqual(['M', 'F'])
    expect(sideOrder(['hembra', 'macho'], 'Hembra')).toEqual(['hembra', 'macho'])
  })

  it('counts individuals or adds up counts', () => {
    const classes = ageClasses([1, 2])
    const one = countPyramid([{ age: 1, sex: 'a' }, { age: 2, sex: 'b' }, { age: 2, sex: 'b' }], classes, ['a', 'b'])
    expect(one.counts).toEqual([[1, 0], [0, 2]])
    const many = countPyramid([{ age: 1, sex: 'a', count: 7 }, { age: 2, sex: 'a', count: '' }], classes, ['a', 'b'])
    expect(many.totals).toEqual([7, 0])
  })
})

describe('population pyramid', () => {
  const rows = [
    ['M', 1, 'x'], ['M', 8, 'x'], ['F', 2, 'x'], ['F', 22, 'x'], ['F', 3, 'y'], ['M', 4, 'y'],
  ].map(([sex, age, site]) => ({ sex, age, site }))

  it('draws both sides, the classes and the panels', () => {
    const { r, all, texts } = draw(pyramid, rows, { age: ['age'], sex: ['sex'], panel: ['site'] }, { measure: 'percent', showValues: true }, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-pyramid-panel')).toHaveLength(2)
    expect(all('.ig-pyramid-left rect').length).toBeGreaterThan(0)
    expect(texts('.ig-pyramid-side-name').slice(0, 2)).toEqual(['M (n = 2)', 'F (n = 2)'])
    expect(texts('.ig-pyramid-xlabel')).toEqual(['Porcentaje del total', 'Porcentaje del total'])
    expect(texts('.ig-pyramid-value')).toContain('25.0%')
  })

  it('asks for exactly two groups', () => {
    const three = rows.concat({ sex: 'U', age: 3, site: 'x' })
    expect(draw(pyramid, three, { age: ['age'], sex: ['sex'] }, {}, { lang: 'es' }).texts('.ig-pyramid-message')).toEqual([
      'La pirámide necesita exactamente dos grupos: esta columna tiene 3',
    ])
  })
})

describe('frequency polygon', () => {
  const rows = [1, 2, 2, 3, 3, 3, 4, 5, 2, 3, 4, 4].map((v, i) => ({ v, g: i < 8 ? 'a' : 'b' }))
  const map = { value: ['v'], group: ['g'] }
  const options = { binMethod: 'width', binWidth: 1 }

  it('draws one line per group, with or without bars', () => {
    const bars = draw(histogram, rows, map, options)
    expect(bars.all('.ig-hist-polygon')).toHaveLength(0)
    const only = draw(histogram, rows, map, { ...options, shape: 'polygon', showCounts: true })
    expect(only.r.error).toBeNull()
    expect(only.all('.ig-hist-polygon')).toHaveLength(2)
    expect(only.all('.ig-bar-mark')).toHaveLength(0)
    // a vertex per bin plus the two ends at zero
    const d = only.all('.ig-hist-polygon')[0].getAttribute('d')
    const bins = only.all('.ig-hist-group').length && d.split('L').length - 2
    expect(bins).toBeGreaterThanOrEqual(4)
    expect(only.node.innerHTML).not.toContain('NaN')
    const both = draw(histogram, rows, map, { ...options, shape: 'both' })
    expect(both.all('.ig-bar-mark').length).toBeGreaterThan(0)
    expect(both.all('.ig-hist-polygon')).toHaveLength(2)
  })
})

describe('funnel plot', () => {
  const rows = [
    [0.1, 0.1], [0.2, 0.15], [0.45, 0.25], [0.5, 0.3], [0.9, 0.4],
  ].map(([est, se], i) => ({ study: `s${i}`, est, se, low: est - 1.959964 * se, high: est + 1.959964 * se }))

  it('takes the error as given or from the interval', () => {
    const given = studies(rows.map((d) => ({ estimate: d.est, stderr: d.se })), { hasError: true })
    const read = studies(rows.map((d) => ({ estimate: d.est, lower: d.low, upper: d.high })))
    read.forEach((d, i) => expect(d.se).toBeCloseTo(given[i].se, 10))
    expect(studies([{ estimate: 2, lower: 1, upper: 4 }], { log: true })[0].y).toBeCloseTo(Math.log(2), 12)
    expect(studies([{ estimate: -1, stderr: 0.2 }], { log: true, hasError: true })).toEqual([])
    expect(studies([{ estimate: 1, stderr: 0 }], { hasError: true })).toEqual([])
    // pooling with standard errors equals pooling with the intervals
    const a = pool(given.map((d) => ({ estimate: d.y, se: d.se })))
    const b = pool(rows.map((d) => ({ estimate: d.est, lower: d.low, upper: d.high })))
    expect(a.random.estimate).toBeCloseTo(b.random.estimate, 10)
  })

  it('finds the asymmetry', () => {
    const test = egger(studies(rows.map((d) => ({ estimate: d.est, stderr: d.se })), { hasError: true }))
    expect(test.k).toBe(5)
    expect(test.intercept).toBeGreaterThan(1)
    expect(test.p).toBeLessThan(0.05)
    expect(egger([{ y: 1, se: 0.2 }, { y: 2, se: 0.2 }, { y: 3, se: 0.2 }])).toBeNull()
  })

  it('draws the studies, the limits and the notes in Spanish', () => {
    const { r, all, texts } = draw(funnel, rows, { estimate: ['est'], stderr: ['se'], label: ['study'] }, { showContours: true, showLabels: true }, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-funnel-point')).toHaveLength(5)
    expect(all('.ig-funnel-limit')).toHaveLength(2)
    expect(all('.ig-funnel-contour')).toHaveLength(3)
    expect(all('.ig-funnel-label')).toHaveLength(5)
    expect(texts('.ig-funnel-pooled')[0]).toMatch(/^Efecto fijo: 0\.\d\d \[.*\] · k = 5$/)
    expect(texts('.ig-funnel-egger')[0]).toMatch(/^Prueba de Egger: intercepto = /)
    expect(texts('.ig-funnel-few')).toHaveLength(1)
    expect(texts('.ig-funnel-ylabel')).toEqual(['Error estándar'])
  })

  it('accepts ratios with their interval, and says what is missing', () => {
    const ratios = rows.map((d) => ({ study: d.study, est: Math.exp(d.est), low: Math.exp(d.low), high: Math.exp(d.high) }))
    const map = { estimate: ['est'], lower: ['low'], upper: ['high'] }
    const drawn = draw(funnel, ratios, map, { isRatio: true, summary: 'random' })
    expect(drawn.r.error).toBeNull()
    expect(drawn.node.innerHTML).not.toContain('NaN')
    expect(drawn.texts('.ig-funnel-pooled')[0]).toContain('Random effects')
    expect(draw(funnel, ratios, { estimate: ['est'] }).all('.ig-funnel-message')).toHaveLength(1)
    expect(missingDimensions(funnel, {}).map((d) => d.id)).toEqual(['estimate', 'lower', 'upper'])
    expect(missingDimensions(funnel, { stderr: { value: ['se'] } }).map((d) => d.id)).toEqual(['estimate'])
  })
})

describe('examples and templates', () => {
  it.each([pyramid, funnel].map((c) => [c.metadata.id, c]))('%s', (id, chart) => {
    const sample = SAMPLES.find((s) => s.chartId === id)
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const table = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    Object.values(sample.map).forEach((cols) => cols.forEach((c) => expect(head).toContain(c)))
    const drawn = draw(chart, table, sample.map)
    expect(drawn.r.error).toBeNull()
    expect(drawn.node.innerHTML).not.toContain('NaN')
    expect(drawn.all(`.ig-${id.split('.')[1]}-message`)).toHaveLength(0)

    for (const lang of ['es', 'en']) {
      const template = templateTable(id, lang)
      const own = draw(chart, template.rows, template.map, {}, { lang })
      expect(own.r.error).toBeNull()
      expect(own.node.innerHTML).not.toContain('NaN')
      // loading the table alone picks the variables
      const auto = autoMapChart(chart, { dataset: template.rows, dataTypes: typesOf(template.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(template.map)
        .filter(([dim]) => dim !== 'label')
        .forEach(([dim, cols]) => expect([dim, auto.mapping[dim] && auto.mapping[dim].value]).toEqual([dim, cols]))
    }
    const auto = autoMapChart(chart, { dataset: table, dataTypes: typesOf(table) })
    expect(auto.ready).toBe(true)
    Object.entries(sample.map)
      .filter(([dim]) => dim !== 'label' && dim !== 'panel')
      .forEach(([dim, cols]) => expect([dim, auto.mapping[dim] && auto.mapping[dim].value]).toEqual([dim, cols]))
  })
})
