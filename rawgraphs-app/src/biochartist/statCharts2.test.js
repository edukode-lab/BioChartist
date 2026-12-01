import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { kaplanmeier, biplot, doseresponse } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart } from './autoMap'
import { eventValue, kaplanMeier, logRank, atRiskAt } from '../../../rawgraphs-charts/src/kaplanmeier/stats'
import { pca } from '../../../rawgraphs-charts/src/biplot/stats'
import { fitDoseResponse, responseAt } from '../../../rawgraphs-charts/src/doseresponse/stats'
import { invert, jacobiEigen } from '../../../rawgraphs-charts/src/linalg'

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

describe('linear algebra', () => {
  it('inverts, and refuses a singular matrix', () => {
    const m = invert([
      [4, 7],
      [2, 6],
    ])
    expect(m[0][0]).toBeCloseTo(0.6, 12)
    expect(m[1][0]).toBeCloseTo(-0.2, 12)
    expect(
      invert([
        [1, 2],
        [2, 4],
      ])
    ).toBeNull()
  })

  it('finds eigenvalues from the largest', () => {
    const e = jacobiEigen([
      [2, 1],
      [1, 2],
    ])
    expect(e.values[0]).toBeCloseTo(3, 12)
    expect(e.values[1]).toBeCloseTo(1, 12)
    expect(Math.abs(e.vectors[0][0])).toBeCloseTo(Math.SQRT1_2, 12)
  })
})

// times in weeks of two groups, with the censored ones marked 0
const A = [6, 6, 6, 7, 10, 13, 16, 22, 23, 6, 9, 10, 11, 17, 19, 20, 25, 32, 32, 34, 35]
const B = [1, 1, 2, 2, 3, 4, 4, 5, 5, 8, 8, 8, 8, 11, 11, 12, 12, 15, 17, 22, 23]
const survival = [
  ...A.map((weeks, i) => ({ arm: 'treated', weeks, relapse: i < 9 ? 1 : 0 })),
  ...B.map((weeks) => ({ arm: 'control', weeks, relapse: 1 })),
]
const asRows = (arm) => survival.filter((d) => d.arm === arm).map((d) => ({ time: d.weeks, event: !!d.relapse }))

describe('Kaplan-Meier', () => {
  it('matches lifelines: estimate, interval, median and log-rank', () => {
    const treated = kaplanMeier(asRows('treated'))
    const at = (t) => treated.steps.find((s) => s.time === t)
    expect(at(6).survival).toBeCloseTo(0.85714286, 7)
    expect(at(10).survival).toBeCloseTo(0.75294118, 7)
    expect(at(10).lower).toBeCloseTo(0.50319951, 6)
    expect(at(10).upper).toBeCloseTo(0.88936184, 6)
    expect(at(23).survival).toBeCloseTo(0.44817927, 7)
    expect(treated.median).toBe(23)
    expect(kaplanMeier(asRows('control')).median).toBe(8)
    const test = logRank([asRows('treated'), asRows('control')])
    expect(test.chi2).toBeCloseTo(16.792940989216547, 8)
    expect(test.p).toBeCloseTo(4.168809109334511e-5, 8)
    expect(test.df).toBe(1)
  })

  it('counts those still at risk and detects the event', () => {
    expect(atRiskAt(asRows('treated'), 0)).toBe(21)
    expect(atRiskAt(asRows('treated'), 23)).toBe(6)
    expect(eventValue([0, 1, 0])).toBe('1')
    expect(eventValue(['alive', 'dead'])).toBe('dead')
    expect(eventValue(['censored', 'relapsed'])).toBe('relapsed')
    expect(eventValue(['a', 'b'], 'A')).toBe('a')
    expect(logRank([asRows('treated')])).toBeNull()
  })

  const map = { duration: ['weeks'], event: ['relapse'], group: ['arm'], color: ['arm'] }

  it('draws a curve per group with its band, censored marks, median and numbers at risk', () => {
    const { r, all, texts } = draw(kaplanmeier, survival, map)
    expect(r.error).toBeNull()
    expect(all('.ig-km-curve')).toHaveLength(2)
    expect(all('.ig-km-interval')).toHaveLength(2)
    expect(all('.ig-km-median')).toHaveLength(2)
    expect(all('.ig-km-censored').length).toBeGreaterThan(5)
    expect(texts('.ig-km-summary')[0]).toBe('treated: median 23 (9 events of 21)')
    expect(texts('.ig-km-logrank')).toEqual(['Log-rank: χ² = 16.79, df = 1, p < 0.001'])
    expect(texts('.ig-km-risk-value')[0]).toBe('21')
  })

  it('writes in Spanish, accumulates the events and drops what is turned off', () => {
    const { all, texts } = draw(kaplanmeier, survival, map, { cumulative: true, showRiskTable: false }, { lang: 'es' })
    expect(texts('.ig-km-ylabel')).toEqual(['Proporción acumulada con el evento'])
    expect(texts('.ig-km-summary')[1]).toBe('control: mediana 8 (21 eventos de 21)')
    expect(all('.ig-km-risk')).toHaveLength(0)
  })

  it('works without an event column and without groups', () => {
    const { r, all, texts } = draw(kaplanmeier, survival, { duration: ['weeks'] })
    expect(r.error).toBeNull()
    expect(all('.ig-km-curve')).toHaveLength(1)
    expect(all('.ig-km-logrank')).toHaveLength(0)
    expect(texts('.ig-km-summary')[0]).toMatch(/^median \d+ \(42 events of 42\)$/)
  })
})

describe('biplot', () => {
  const table = [
    [2, 4, 1],
    [3, 5, 2],
    [5, 7, 2],
    [6, 10, 5],
    [8, 11, 4],
  ]
  const rows = table.map(([a, b, c], i) => ({ a, b, c, same: 3, site: i < 3 ? 'N' : 'S' }))

  it('matches NumPy: explained variance and loadings', () => {
    const r = pca(table.map((values) => ({ values })), ['a', 'b', 'c'])
    expect(r.explained[0]).toBeCloseTo(0.935827394, 8)
    expect(r.explained[1]).toBeCloseTo(0.063298926, 8)
    ;[0.57462834, 0.59527304, 0.56165139].forEach((w, j) => expect(r.loadings[0][j]).toBeCloseTo(w, 7))
    expect(r.scores.reduce((s, x) => s + x[0], 0)).toBeCloseTo(0, 10)
  })

  it('drops constant variables and rows with gaps', () => {
    const r = pca([...rows.map((d) => ({ values: [d.a, d.b, d.same] })), { values: [1, '', 3] }], ['a', 'b', 'same'])
    expect(r.names).toEqual(['a', 'b'])
    expect(r.dropped).toEqual(['same'])
    expect(r.rows).toHaveLength(5)
    expect(pca([{ values: [1, 2] }, { values: [2, 3] }], ['a', 'b'])).toBeNull()
  })

  it('draws the samples, an arrow per variable and the scree plot', () => {
    const { r, all, texts } = draw(biplot, rows, { variables: ['a', 'b', 'c'], group: ['site'], color: ['site'] })
    expect(r.error).toBeNull()
    expect(all('.ig-biplot-point')).toHaveLength(5)
    expect(all('.ig-biplot-arrow')).toHaveLength(3)
    expect(all('.ig-biplot-bar')).toHaveLength(3)
    expect(texts('.ig-biplot-variable').sort()).toEqual(['a', 'b', 'c'])
    expect(r.error).toBeNull()
  })

  it('adds ellipses and can hide the scree plot', () => {
    const { all } = draw(biplot, rows.concat(rows.map((d) => ({ ...d, a: d.a + 1.5, c: d.c * 2 }))), { variables: ['a', 'b', 'c'] }, { ellipseKind: 'data', showScree: false })
    expect(all('.ig-biplot-ellipse')).toHaveLength(1)
    expect(all('.ig-biplot-scree')).toHaveLength(0)
  })

  it('says why there is no biplot', () => {
    const { r, texts } = draw(biplot, rows, { variables: ['a', 'same'] }, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(texts('.ig-biplot-message')[0]).toMatch(/^Un biplot necesita/)
  })
})

const DOSES = [0.1, 0.1, 0.3, 0.3, 1, 1, 3, 3, 10, 10, 30, 30]
const RESPONSE = [5, 7, 12, 10, 30, 34, 68, 64, 88, 91, 96, 93]
const assay = DOSES.map((dose, i) => ({ dose, effect: RESPONSE[i] }))

describe('dose-response', () => {
  const measured = assay.map((d) => ({ dose: d.dose, response: d.effect }))

  it('matches scipy.optimize.curve_fit', () => {
    const f = fitDoseResponse(measured)
    expect(f.bottom).toBeCloseTo(4.63, 3)
    expect(f.top).toBeCloseTo(96.3951, 3)
    expect(f.hill).toBeCloseTo(1.43612, 4)
    expect(f.ec50).toBeCloseTo(1.823675, 4)
    expect(f.lower).toBeCloseTo(1.62412, 4)
    expect(f.upper).toBeCloseTo(2.047749, 4)
    expect(f.inside).toBe(true)
  })

  it('fits decreasing curves, fixed ends and a dose of zero', () => {
    const falling = measured.map((d) => ({ dose: d.dose, response: 100 - d.response }))
    const f = fitDoseResponse(falling)
    expect(f.hill).toBeCloseTo(-1.43612, 4)
    expect(f.ec50).toBeCloseTo(1.823675, 4)
    const held = fitDoseResponse([{ dose: 0, response: 1 }, ...measured], { bottom: 0, top: 100 })
    expect(held.bottom).toBe(0)
    expect(held.top).toBe(100)
    expect(responseAt(held, held.ec50)).toBeCloseTo(50, 10)
    expect(responseAt(held, 0)).toBe(0)
  })

  it('gives no curve without enough doses or without change', () => {
    expect(fitDoseResponse(measured.slice(0, 6))).toBeNull()
    expect(fitDoseResponse(measured.map((d) => ({ ...d, response: 5 })))).toBeNull()
  })

  const map = { dose: ['dose'], response: ['effect'] }

  it('draws the mean of each dose, the curve and its midpoint', () => {
    const { r, all, texts } = draw(doseresponse, assay, map)
    expect(r.error).toBeNull()
    expect(all('.ig-dose-point')).toHaveLength(6)
    expect(all('.ig-dose-error')).toHaveLength(6)
    expect(all('.ig-dose-curve')).toHaveLength(1)
    expect(all('.ig-dose-midpoint')).toHaveLength(1)
    expect(texts('.ig-dose-result')[0]).toBe('EC50 = 1.82 (95% CI 1.62–2.05); Hill = 1.44; R² = 0.998')
  })

  it('shows every measurement, a zero dose and Spanish text', () => {
    const rows = [{ dose: 0, effect: 4 }, ...assay]
    const { r, all, texts } = draw(doseresponse, rows, map, { pointsKind: 'values', midpointName: 'IC50' }, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-dose-point')).toHaveLength(13)
    expect(all('.ig-dose-zero')).toHaveLength(1)
    expect(texts('.ig-dose-result')[0]).toMatch(/^IC50 = 1\.\d+ \(IC 95 % /)
  })

  it('says when a group cannot be fitted', () => {
    const rows = [...assay.map((d) => ({ ...d, drug: 'a' })), { dose: 1, effect: 2, drug: 'b' }]
    const { r, all, texts } = draw(doseresponse, rows, { ...map, group: ['drug'], color: ['drug'] })
    expect(r.error).toBeNull()
    expect(all('.ig-dose-curve')).toHaveLength(1)
    expect(texts('.ig-dose-result')[1]).toMatch(/^b: the curve could not be fitted/)
  })
})

describe('examples of the second batch of statistical charts', () => {
  const charts = [kaplanmeier, biplot, doseresponse]

  it.each(charts.map((c) => [c.metadata.id, c]))('%s: the example file and the template draw', (id, chart) => {
    const sample = SAMPLES.find((s) => s.chartId === id)
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const rows = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    expect(draw(chart, rows, sample.map).r.error).toBeNull()

    for (const lang of ['es', 'en']) {
      const table = templateTable(id, lang)
      expect(draw(chart, table.rows, table.map, {}, { lang }).r.error).toBeNull()
      // loading the table alone picks the same variables
      const auto = autoMapChart(chart, { dataset: table.rows, dataTypes: typesOf(table.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(table.map)
        .filter(([dim]) => chart.dimensions.find((d) => d.id === dim).required)
        .forEach(([dim, columns]) => expect([dim, [...auto.mapping[dim].value].sort()]).toEqual([dim, [...columns].sort()]))
    }
  })
})
