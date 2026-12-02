import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { confusion, dumbbell, maplot, raincloud, roccurve } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { autoMapChart } from './autoMap'
import { profileColumns } from './columnProfile'
import { confusion as confusionStats } from '../../../rawgraphs-charts/src/confusion/stats'
import { dumbbellRows } from '../../../rawgraphs-charts/src/dumbbell/stats'
import { boxStats } from '../../../rawgraphs-charts/src/raincloud/render'
import { maPoints } from '../../../rawgraphs-charts/src/maplot/render'
import { prCurve } from '../../../rawgraphs-charts/src/roccurve/stats'

const typesOf = (rows) => Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))
const sampleOf = (chart, part) => SAMPLES.find((s) => s.chartId === chart.metadata.id && s.url.includes(part))
const table = (sample) => {
  const [head, ...lines] = fs
    .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split('\t'))
  return lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
}

function draw(chart, sample, visualOptions = {}, lang = 'en') {
  const rows = table(sample)
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(sample.map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang })
  const texts = (selector) => Array.from(node.querySelectorAll(selector)).map((t) => t.textContent)
  return { r, node, texts, rows }
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

describe('confusion matrix', () => {
  it('counts by hand: a 2 x 2 case', () => {
    const rows = [
      ...Array(8).fill({ actual: 'yes', predicted: 'yes' }),
      ...Array(2).fill({ actual: 'yes', predicted: 'no' }),
      ...Array(3).fill({ actual: 'no', predicted: 'yes' }),
      ...Array(7).fill({ actual: 'no', predicted: 'no' }),
    ]
    const r = confusionStats(rows)
    expect(r.classes).toEqual(['no', 'yes'])
    expect(r.matrix).toEqual([[7, 3], [2, 8]])
    expect(r.accuracy).toBeCloseTo(15 / 20, 12)
    const yes = r.perClass[1]
    expect(yes.precision).toBeCloseTo(8 / 11, 12)
    expect(yes.recall).toBeCloseTo(8 / 10, 12)
    // kappa: observed 0.75, expected (10 * 11 + 10 * 9) / 400 = 0.5
    expect(r.kappa).toBeCloseTo(0.5, 12)
  })

  it('takes amounts as well as records, and leaves out unusable rows', () => {
    const r = confusionStats([
      { actual: 'a', predicted: 'a', size: 5 },
      { actual: 'a', predicted: 'b', size: 1 },
      { actual: 'b', predicted: 'b', size: 'x' },
      { actual: '', predicted: 'b', size: 2 },
    ])
    expect(r.total).toBe(6)
    expect(r.matrix).toEqual([[5, 1], [0, 0]])
    expect(confusionStats([])).toBeNull()
  })

  it('is drawn from the example, with the metrics and the note, in both languages', () => {
    const sample = sampleOf(confusion, 'Species identified')
    const { r, node, texts } = draw(confusion, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-conf-cell')).toHaveLength(16)
    expect(texts('.ig-conf-predicted text')).toHaveLength(4)
    expect(node.querySelectorAll('.ig-conf-metric')).toHaveLength(16)
    expect(texts('.ig-conf-xlabel')[0]).toBe('Predicted: model_species')
    expect(texts('.ig-conf-note')[0]).toMatch(/^Accuracy 0\.\d+ · balanced accuracy/)
    const es = draw(confusion, sample, {}, 'es')
    expect(es.texts('.ig-conf-ylabel')[0]).toBe('Real: expert_species')
    expect(es.texts('.ig-conf-note')[0]).toMatch(/^Exactitud 0\.\d+ · exactitud balanceada/)
    const share = draw(confusion, sample, { normalize: 'actual' })
    expect(share.texts('.ig-conf-value').every((t) => /^\d+ %$/.test(t))).toBe(true)
  })

  it('is mapped by itself: the real and the predicted class', () => {
    const sample = sampleOf(confusion, 'Species identified')
    const rows = table(sample)
    const auto = autoMapChart(confusion, { dataset: rows, dataTypes: typesOf(rows) }, profileColumns(rows, typesOf(rows)))
    expect(auto.mapping.actual.value).toEqual(['expert_species'])
    expect(auto.mapping.predicted.value).toEqual(['model_species'])
    expect(auto.quality).toBe('good')
  })
})

describe('precision-recall curve', () => {
  const rows = [
    ['1', 0.9], ['1', 0.8], ['0', 0.7], ['1', 0.6], ['0', 0.5], ['0', 0.4], ['1', 0.3], ['0', 0.2],
  ].map(([outcome, score]) => ({ outcome, score }))

  it('average precision of a small case, worked by hand', () => {
    const r = prCurve(rows, { positive: '1' })
    // recall steps: 0.25 (precision 1), 0.5 (1), 0.75 (3/4), 1 (4/7)
    expect(r.ap).toBeCloseTo(0.25 * 1 + 0.25 * 1 + 0.25 * 0.75 + 0.25 * (4 / 7), 12)
    expect(r.prevalence).toBe(0.5)
    expect(r.points[0]).toEqual({ recall: 0, precision: 1, cut: null })
    expect(prCurve(rows.map((d) => ({ ...d, outcome: '1' })), { positive: '1' })).toBeNull()
  })

  it('is an option of the ROC chart, with its own texts', () => {
    const sample = SAMPLES.find((s) => s.chartId === 'igraphs.roccurve')
    const { r, node, texts } = draw(roccurve, sample, { curve: 'pr' })
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-pr-baseline')).toHaveLength(1)
    expect(texts('.ig-pr-ap')[0]).toMatch(/AP = 0\.\d{3}$/)
    expect(texts('.ig-pr-xlabel')[0]).toBe('Recall (sensitivity)')
    expect(node.querySelectorAll('.ig-roc-delong')).toHaveLength(0)
    expect(draw(roccurve, sample, { curve: 'pr' }, 'es').texts('.ig-pr-ylabel')[0]).toBe('Precisión')
    expect(draw(roccurve, sample, {}).node.querySelectorAll('.ig-roc-diagonal')).toHaveLength(1)
  })
})

describe('MA plot', () => {
  it('classifies the points by the change and, when there is one, the p-value', () => {
    const pts = maPoints(
      [
        { average: 100, effect: 2, p: 0.001, label: 'up' },
        { average: 100, effect: -2, p: 0.001, label: 'down' },
        { average: 100, effect: 2, p: 0.5, label: 'not significant' },
        { average: 100, effect: 0.2, p: 0.001, label: 'small' },
        { average: 100, effect: 2, p: undefined, label: 'no p' },
        { average: 0, effect: 2, p: 0.001, label: 'no logarithm' },
      ],
      { effectThreshold: 1, pThreshold: 0.05 }
    )
    expect(pts.map((d) => d.kind)).toEqual(['up', 'down', 'ns', 'ns', 'up'])
    expect(pts[0].x).toBeCloseTo(2, 12) // log10 of 100
  })

  it('is drawn from the measurements of two groups', () => {
    const sample = sampleOf(maplot, 'Protein intensities')
    const { r, node, texts } = draw(maplot, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-ma-point').length).toBeGreaterThan(100)
    expect(node.querySelectorAll('.ig-ma-up').length + node.querySelectorAll('.ig-ma-down').length).toBeGreaterThan(5)
    expect(texts('.ig-ma-xlabel')[0]).toBe('A: average log2')
    expect(texts('.ig-ma-ylabel')[0]).toMatch(/^M: log2 \(/)
    expect(texts('.ig-volcano-note-1')[0]).toBe('Welch t test · Benjamini-Hochberg (FDR)')
    expect(draw(maplot, sample, { showTrend: true }).node.querySelectorAll('.ig-ma-trend')).toHaveLength(1)
    expect(draw(maplot, sample, {}, 'es').texts('.ig-volcano-note-1')[0]).toBe('Prueba t de Welch · Benjamini-Hochberg (FDR)')
  })

  it('is drawn from results already computed', () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({ gene: `g${i}`, base: 10 + i * 40, lfc: ((i % 7) - 3) * 0.8, padj: i % 3 ? 0.2 : 0.001 }))
    const node = document.createElement('div')
    document.body.appendChild(node)
    const dataTypes = typesOf(rows)
    const mapping = {
      average: { value: ['base'], mappedType: 'number' },
      effect: { value: ['lfc'], mappedType: 'number' },
      pvalue: { value: ['padj'], mappedType: 'number' },
      label: { value: ['gene'], mappedType: 'string' },
    }
    const r = renderChart(node, { chart: maplot, data: { dataset: rows, dataTypes }, mapping, visualOptions: {}, lang: 'en' })
    expect(r.error).toBeNull()
    expect(node.querySelector('.ig-ma-xlabel').textContent).toBe('A: log10 (base)')
    expect(node.querySelectorAll('.ig-ma-point')).toHaveLength(30)
  })
})

describe('raincloud plot', () => {
  it('quartiles and whiskers like numpy and Tukey', () => {
    const s = boxStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 100])
    expect(s.median).toBe(5.5)
    expect(s.q1).toBe(3.25)
    expect(s.q3).toBe(7.75)
    expect(s.upper).toBe(9) // 100 is beyond 1.5 IQR
    expect(s.lower).toBe(1)
    expect(boxStats([])).toBeNull()
  })

  it('draws one cloud, box and rain per group', () => {
    const sample = sampleOf(raincloud, 'Seed mass')
    const { r, node, texts } = draw(raincloud, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-rain-cloud')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-rain-box')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-rain-point')).toHaveLength(90)
    expect(texts('.ig-rain-name')[0]).toMatch(/\(n = \d+\)$/)
    const bare = draw(raincloud, sample, { showBox: false, showRain: false, showN: false })
    expect(bare.node.querySelectorAll('.ig-rain-box')).toHaveLength(0)
    expect(bare.node.querySelectorAll('.ig-rain-point')).toHaveLength(0)
    expect(bare.texts('.ig-rain-name')[0]).not.toMatch(/n =/)
  })

  it('is repeatable: the dots fall where they fell', () => {
    const sample = sampleOf(raincloud, 'Seed mass')
    const y = (d) => Array.from(d.node.querySelectorAll('.ig-rain-point')).map((c) => c.getAttribute('cy'))
    expect(y(draw(raincloud, sample))).toEqual(y(draw(raincloud, sample)))
  })
})

describe('lollipop and dumbbell chart', () => {
  it('takes the mean of a repeated category and sorts', () => {
    const rows = [
      { category: 'a', series: 'before', value: 2 },
      { category: 'a', series: 'before', value: 4 },
      { category: 'a', series: 'after', value: 9 },
      { category: 'b', series: 'before', value: 7 },
      { category: 'b', series: 'after', value: 8 },
    ]
    const out = dumbbellRows(rows, { order: 'difference', first: 'before', second: 'after' })
    expect(out.map((d) => d.name)).toEqual(['a', 'b'])
    expect(out[0]).toMatchObject({ first: 3, second: 9, change: 6 })
    expect(dumbbellRows(rows, { order: 'value', first: 'before', second: 'after' }).map((d) => d.name)).toEqual(['a', 'b'])
    const lollipop = dumbbellRows(rows.filter((d) => d.series === 'before'), { first: 'before' })
    expect(lollipop.map((d) => d.second)).toEqual([null, null])
  })

  it('is a dumbbell with two values and a lollipop with one', () => {
    const sample = sampleOf(dumbbell, 'Species richness')
    const { r, node, texts } = draw(dumbbell, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-dumbbell-row')).toHaveLength(14)
    expect(node.querySelectorAll('.ig-dumbbell-dot')).toHaveLength(28)
    expect(texts('.ig-dumbbell-names text')).toHaveLength(14)
    const one = draw(dumbbell, { ...sample, map: { category: sample.map.category, value: sample.map.value } })
    expect(one.node.querySelectorAll('.ig-dumbbell-dot')).toHaveLength(14)
    const change = draw(dumbbell, sample, { showChange: true })
    expect(change.texts('.ig-dumbbell-value')[0]).toMatch(/^[+-]?\d/)
  })

  it('is mapped by itself: the category, then the first and the second value', () => {
    const sample = sampleOf(dumbbell, 'Species richness')
    const rows = table(sample)
    const auto = autoMapChart(dumbbell, { dataset: rows, dataTypes: typesOf(rows) }, profileColumns(rows, typesOf(rows)))
    expect(auto.mapping.category.value).toEqual(['site'])
    expect(auto.mapping.value2.value).toEqual(['after'])
    expect(auto.ready).toBe(true)
  })
})
