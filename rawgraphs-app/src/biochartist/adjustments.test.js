import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { barchart, bubblechart, linechart, ordination, regression, roccurve } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { assessMapping, autoMapChart } from './autoMap'
import { profileColumns } from './columnProfile'
import { polynomialFit, polynomialText, lowessFit, fitCurve } from '../../../rawgraphs-charts/src/curves'
import { delongTest } from '../../../rawgraphs-charts/src/roccurve/stats'
import { fitArrow } from '../../../rawgraphs-charts/src/ordination/stats'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(chart, rows, map, visualOptions = {}, { lang = 'en', aggregation } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  if (aggregation) mapping.size.config = { aggregation: [aggregation] }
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

const Y = [2.1, 3.9, 7.2, 9.8, 11.9, 12.8, 12.1, 11.2, 8.9, 6.1]
const humped = Y.map((y, i) => ({ x: i + 1, y }))
const rows = humped.map((d) => ({ dose: d.x, yield: d.y, site: 'A' }))

describe('curved trends', () => {
  it('fits a polynomial as statsmodels', () => {
    const f = polynomialFit(humped, 2)
    ;[-3.70166667, 5.10295455, -0.4094697].forEach((c, j) => expect(f.coefficients[j]).toBeCloseTo(c, 6))
    expect(f.r2).toBeCloseTo(0.9711188102036648, 10)
    const at = f.at(5)
    expect(at.y - at.ci).toBeCloseTo(10.78316484, 3)
    expect(at.y + at.ci).toBeCloseTo(12.36956244, 3)
    expect(polynomialText([-3, 2, -0.5], 'y', 'x')).toBe('y = −0.5·x² + 2·x − 3')
    expect(polynomialFit(humped.slice(0, 3), 2)).toBeNull()
  })

  it('fits LOWESS as statsmodels, outlier included', () => {
    const f = lowessFit(
      humped.map((d, i) => (i === 4 ? { x: d.x, y: 25 } : d)),
      0.6
    )
    ;[1.81892218, 4.42689609, 7.04793497, 9.31076545, 10.767637, 11.74485426, 11.95176771, 10.49746347, 8.56547542, 6.55071979].forEach(
      (v, i) => expect(f.ys[i]).toBeCloseTo(v, 7)
    )
    expect(f.at(1.5).y).toBeCloseTo((f.ys[0] + f.ys[1]) / 2, 10)
    expect(lowessFit([{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }])).toBeNull()
    expect(fitCurve(humped, 'linear').slope).toBeDefined()
  })

  it('draws them in the regression chart, without a band for LOWESS', () => {
    const map = { x: ['dose'], y: ['yield'] }
    const poly = draw(regression, rows, map, { fitKind: 'poly2' })
    expect(poly.r.error).toBeNull()
    expect(poly.all('.ig-reg-band')).toHaveLength(1)
    expect(poly.texts('.ig-reg-stats')[0]).toMatch(/^yield = −0\.409·dose² \+ 5\.1·dose − 3\.7; {2}R² = 0\.971;/)
    // the curve turns down: more than the two ends of a straight line
    expect(poly.all('.ig-reg-line')[0].getAttribute('d').split('L').length).toBeGreaterThan(40)
    const local = draw(regression, rows, map, { fitKind: 'lowess' })
    expect(local.r.error).toBeNull()
    expect(local.all('.ig-reg-band')).toHaveLength(0)
    expect(local.texts('.ig-reg-stats')[0]).toBe('LOWESS 0.66;  n = 10')
  })

  it('draws them over bubbles and lines', () => {
    const bubbles = draw(bubblechart, rows, { x: ['dose'], y: ['yield'] }, { trendLine: true, trendShape: 'poly3', trendStats: true })
    expect(bubbles.r.error).toBeNull()
    expect(bubbles.texts('.ig-trend-stats')[0]).toContain('dose³')
    const lines = draw(linechart, rows, { x: ['dose'], y: ['yield'], lines: ['site'] }, { trendKind: 'lowess', trendBand: 'confidence' })
    expect(lines.r.error).toBeNull()
    expect(lines.all('.ig-trend-line')).toHaveLength(1)
    expect(lines.all('.ig-trend-band')).toHaveLength(0)
  })
})

describe('error bars of a median', () => {
  const values = [
    ...[1, 2, 3, 4, 20].map((v) => ({ group: 'A', value: v })),
    ...[5, 6, 7, 8, 9].map((v) => ({ group: 'B', value: v })),
  ]
  const map = { bars: ['group'], size: ['value'] }

  it('draws the interquartile range when the bars show a median', () => {
    const { r, all, node } = draw(barchart, values, map, { errorKind: 'iqr' }, { aggregation: 'median' })
    expect(r.error).toBeNull()
    expect(all('.ig-errorbar')).toHaveLength(2)
    // vertical line first: from the first quartile to the third, which are not centred on the median here
    const [, y1, y2] = all('.ig-errorbar')[0].getAttribute('d').match(/M[\d.]+,([\d.]+)V([\d.]+)/).map(Number)
    expect(Math.abs(y1 - y2)).toBeGreaterThan(0)
    expect(node.textContent).toContain('Error bars: interquartile range')
  })

  it('asks for a median, in Spanish', () => {
    const { all, node } = draw(barchart, values, map, { errorKind: 'iqr' }, { aggregation: 'mean', lang: 'es' })
    expect(all('.ig-errorbar')).toHaveLength(0)
    expect(node.textContent).toContain('la agregación del tamaño debe ser mediana')
  })
})

const pos = [
  [0.9, 0.6],
  [0.8, 0.9],
  [0.7, 0.5],
  [0.6, 0.4],
  [0.55, 0.7],
  [0.4, 0.3],
]
const neg = [
  [0.7, 0.5],
  [0.5, 0.6],
  [0.4, 0.4],
  [0.3, 0.2],
  [0.2, 0.3],
  [0.2, 0.1],
  [0.1, 0.2],
]
const records = [...pos.map(([a, b]) => ({ ill: 'yes', a, b })), ...neg.map(([a, b]) => ({ ill: 'no', a, b }))]
const curve = (k) => records.map((d, row) => ({ outcome: d.ill, score: d[k], row }))

describe('DeLong comparison of two ROC curves', () => {
  it('matches the reference, paired and independent', () => {
    const paired = delongTest(curve('a'), curve('b'), { positive: 'yes', paired: true })
    expect(paired.z).toBeCloseTo(0.8252020273099298, 10)
    expect(paired.p).toBeCloseTo(0.409256902660848, 8)
    const alone = delongTest(curve('a'), curve('b'), { positive: 'yes' })
    expect(alone.z).toBeCloseTo(0.45740707480382153, 10)
    expect(alone.p).toBeCloseTo(0.6473784801513597, 8)
  })

  it('uses only the records with both scores, and says nothing for equal curves', () => {
    const gap = curve('b').map((d, i) => (i === 0 ? { ...d, score: '' } : d))
    expect(delongTest(curve('a'), gap, { positive: 'yes', paired: true })).not.toBeNull()
    expect(delongTest(curve('a'), curve('a'), { positive: 'yes', paired: true })).toBeNull()
  })

  it('writes the comparison on the chart', () => {
    const map = { outcome: ['ill'], score: ['a', 'b'] }
    expect(draw(roccurve, records, map).texts('.ig-roc-delong')).toEqual(['a vs b: DeLong z = 0.83, p = 0.41 (paired)'])
    expect(draw(roccurve, records, map, {}, { lang: 'es' }).texts('.ig-roc-delong')[0]).toContain('(pareada)')
    expect(draw(roccurve, records, map, { showDelong: false }).all('.ig-roc-delong')).toHaveLength(0)
    const groups = [...records.map((d) => ({ ...d, site: 'N' })), ...records.map((d) => ({ ...d, a: d.b, site: 'S' }))]
    expect(draw(roccurve, groups, { outcome: ['ill'], score: ['a'], group: ['site'] }).texts('.ig-roc-delong')[0]).toContain('(independent)')
  })
})

describe('arrows of variables on an ordination', () => {
  const points = [
    [-2, -1],
    [-1, 1],
    [0, 0],
    [1, -1],
    [2, 1],
  ]
  const samples = points.map(([x, y]) => ({ ax1: x, ax2: y, east: 2 * x + 10, north: 5 - 3 * y, flat: 4 }))

  it('points where the variable grows, as long as it follows the axes', () => {
    const a = fitArrow(points.map(([x, y]) => ({ x, y, v: 2 * x + 10 })))
    expect(a.x).toBeCloseTo(1, 10)
    expect(a.y).toBeCloseTo(0, 10)
    expect(a.r2).toBeCloseTo(1, 10)
    expect(fitArrow(points.map(([x, y]) => ({ x, y, v: 4 })))).toBeNull()
  })

  it('draws one arrow per variable that varies', () => {
    const { r, all, texts } = draw(ordination, samples, { x: ['ax1'], y: ['ax2'], arrows: ['east', 'north', 'flat'] })
    expect(r.error).toBeNull()
    expect(all('.ig-ord-arrow')).toHaveLength(2)
    expect(texts('.ig-ord-variable').sort()).toEqual(['east', 'north'])
    expect(draw(ordination, samples, { x: ['ax1'], y: ['ax2'] }).all('.ig-ord-arrow')).toHaveLength(0)
  })

  it('shows them in the example', () => {
    const sample = SAMPLES.find((s) => s.url.includes('Insect communities'))
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const table = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    const { r, all } = draw(ordination, table, sample.map)
    expect(r.error).toBeNull()
    expect(all('.ig-ord-arrow')).toHaveLength(3)
  })
})

describe('the ordination example', () => {
  it('opens without a warning about its columns', () => {
    const sample = SAMPLES.find((s) => s.url.includes('Insect communities'))
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const table = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    const mapping = Object.fromEntries(Object.entries(sample.map).map(([k, v]) => [k, { value: v }]))
    expect(assessMapping(ordination, mapping, profileColumns(table, typesOf(table)))).toBe('good')
    // the arrows are optional: leaving them out is not a doubt about the table
    const auto = autoMapChart(ordination, { dataset: table, dataTypes: typesOf(table) })
    expect([auto.mapping.x.value, auto.mapping.y.value, auto.quality]).toEqual([['PCoA1'], ['PCoA2'], 'good'])
  })
})
