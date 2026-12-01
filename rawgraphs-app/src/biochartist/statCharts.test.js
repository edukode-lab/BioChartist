import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { volcano, blandaltman, qqplot, roccurve } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { applyGlobalStyle, DEFAULT_STYLE } from './globalStyle'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart } from './autoMap'
import { normQuantile } from '../../../rawgraphs-charts/src/normal'
import { volcanoPoints, topPoints } from '../../../rawgraphs-charts/src/volcano/stats'
import { blandAltman } from '../../../rawgraphs-charts/src/blandaltman/stats'
import { shapiroWilk, qqPoints, referenceLine } from '../../../rawgraphs-charts/src/qqplot/stats'
import { positiveClass, rocCurve } from '../../../rawgraphs-charts/src/roccurve/stats'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(chart, rows, map, visualOptions = {}, { lang = 'en' } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }])
  )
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

describe('normal quantile', () => {
  it('matches scipy.stats.norm.ppf', () => {
    expect(normQuantile(0.975)).toBeCloseTo(1.959963984540054, 8)
    expect(normQuantile(0.001)).toBeCloseTo(-3.090232306167813, 8)
    expect(normQuantile(0.5)).toBeCloseTo(0, 12)
    expect(normQuantile(0)).toBe(-Infinity)
  })
})

describe('volcano plot', () => {
  const rows = [
    { gene: 'g1', fc: 2.5, p: 0.0001 },
    { gene: 'g2', fc: -1.8, p: 0.003 },
    { gene: 'g3', fc: 0.4, p: 0.00001 },
    { gene: 'g4', fc: 3.1, p: 0.4 },
    { gene: 'g5', fc: 1.2, p: 0 },
  ]
  const map = { effect: ['fc'], pvalue: ['p'], label: ['gene'] }

  it('classes each point by both thresholds', () => {
    const points = volcanoPoints(rows.map((d) => ({ effect: d.fc, p: d.p, label: d.gene })))
    expect(points.map((d) => d.kind)).toEqual(['up', 'down', 'ns', 'ns', 'up'])
    expect(points[0].y).toBeCloseTo(4, 12)
    // a p of 0 is drawn above the smallest positive p
    expect(points[4].y).toBeCloseTo(6, 12)
    expect(topPoints(points, 2).map((d) => d.label)).toEqual(['g5', 'g1'])
  })

  it('leaves out rows without a usable p', () => {
    expect(volcanoPoints([{ effect: 1, p: '' }, { effect: 1, p: 2 }, { effect: '', p: 0.1 }])).toEqual([])
    expect(volcanoPoints([{ effect: 2, p: 3 }], { logged: true })[0].kind).toBe('up')
  })

  it('draws the points, the thresholds, the counts and the names', () => {
    const { r, all, texts } = draw(volcano, rows, map)
    expect(r.error).toBeNull()
    expect(all('.ig-volcano-point')).toHaveLength(5)
    expect(all('.ig-volcano-up')).toHaveLength(2)
    expect(all('.ig-volcano-thresholds line')).toHaveLength(3)
    expect(texts('.ig-volcano-count')).toEqual(['↓ 1', '↑ 2'])
    expect(texts('.ig-volcano-label').sort()).toEqual(['g1', 'g2', 'g5'])
  })

  // jsdom does not compute SVG attributes into styles, so the figure is built with inline styles
  it('keeps its meaningful colors under a palette', () => {
    const NS = 'http://www.w3.org/2000/svg'
    const container = document.createElement('div')
    const svg = document.createElementNS(NS, 'svg')
    const fixed = document.createElementNS(NS, 'g')
    fixed.setAttribute('class', 'ig-fixed-color')
    const own = document.createElementNS(NS, 'circle')
    own.setAttribute('style', 'fill: rgb(228, 105, 75)')
    const other = document.createElementNS(NS, 'circle')
    other.setAttribute('style', 'fill: rgb(10, 200, 40)')
    fixed.appendChild(own)
    svg.append(fixed, other)
    container.appendChild(svg)
    document.body.appendChild(container)
    applyGlobalStyle(container, { ...DEFAULT_STYLE, fillOpacity: 50 })
    expect(['rgb(228, 105, 75)', '#e4694b']).toContain(own.style.fill)
    expect(own.style.fillOpacity).toBe('0.5')
    expect(other.style.fill).not.toBe('rgb(10, 200, 40)')
  })
})

describe('Bland-Altman plot', () => {
  const a = [10.2, 11.5, 9.8, 12.1, 13.0, 10.9, 11.1, 12.6]
  const b = [10.6, 11.4, 10.5, 12.8, 13.1, 11.8, 11.2, 13.4]
  const rows = a.map((v, i) => ({ caliper: v, photo: b[i], id: `s${i}` }))
  const map = { methodA: ['caliper'], methodB: ['photo'] }

  it('gives the bias, the limits and their intervals (NumPy)', () => {
    const r = blandAltman(a.map((v, i) => ({ a: v, b: b[i] })))
    expect(r.bias).toBeCloseTo(-0.45, 10)
    expect(r.sd).toBeCloseTo(0.3779644730092274, 10)
    expect(r.upper).toBeCloseTo(-0.45 + 1.96 * 0.3779644730092274, 10)
    expect(r.ciBias).toBeCloseTo(0.315986, 4)
    expect(r.ciLimit).toBeCloseTo(0.564829, 4)
    expect(blandAltman([{ a: 12, b: 8 }], { percent: true }).bias).toBeCloseTo(40, 10)
  })

  it('draws a point per pair, three lines and their values', () => {
    const { r, all, texts } = draw(blandaltman, rows, map)
    expect(r.error).toBeNull()
    expect(all('.ig-ba-point')).toHaveLength(8)
    expect(all('.ig-ba-line')).toHaveLength(3)
    expect(all('.ig-ba-interval')).toHaveLength(3)
    expect(texts('.ig-ba-name')).toEqual(['+1.96 SD', 'Mean', '−1.96 SD'])
    expect(texts('.ig-ba-value')[1]).toBe('-0.450')
    expect(texts('.ig-ba-xlabel')).toEqual(['Mean of caliper and photo'])
  })

  it('writes its labels in Spanish', () => {
    const { texts } = draw(blandaltman, rows, map, { differenceKind: 'percent' }, { lang: 'es' })
    expect(texts('.ig-ba-name')).toEqual(['+1.96 DE', 'Media', '−1.96 DE'])
    expect(texts('.ig-ba-ylabel')).toEqual(['Diferencia (caliper − photo), % de la media'])
  })

  it('adds the trend of the differences', () => {
    const { all } = draw(blandaltman, rows, map, { trendLine: true })
    expect(all('.ig-trend-line')).toHaveLength(1)
  })
})

describe('Q-Q plot', () => {
  const x = [148, 154, 158, 160, 161, 162, 166, 170, 182, 195, 236]

  it('matches SciPy: Shapiro-Wilk, quantiles and least squares line', () => {
    const test = shapiroWilk(x)
    expect(test.w).toBeCloseTo(0.7888146948353875, 8)
    expect(test.p).toBeCloseTo(0.006703814056502984, 8)
    expect(qqPoints(x)[0].z).toBeCloseTo(-1.54586084, 7)
    expect(referenceLine(x, 'fit').slope).toBeCloseTo(23.706757688839577, 8)
    expect(referenceLine(x, 'fit').intercept).toBeCloseTo(172, 8)
  })

  it('gives no test or line without spread', () => {
    expect(shapiroWilk([1, 1, 1])).toBeNull()
    expect(shapiroWilk([1, 2])).toBeNull()
    expect(referenceLine([2, 2, 2])).toBeNull()
  })

  const rows = x.flatMap((v) => [
    { site: 'North', v },
    { site: 'South', v: v / 2 + 3 },
  ])

  it('draws one set of points, line, band and test per group', () => {
    const { r, all, texts } = draw(qqplot, rows, { value: ['v'], group: ['site'], color: ['site'] })
    expect(r.error).toBeNull()
    expect(all('.ig-qq-point')).toHaveLength(22)
    expect(all('.ig-qq-line')).toHaveLength(2)
    expect(all('.ig-qq-band')).toHaveLength(2)
    expect(texts('.ig-qq-test')[0]).toBe('North: Shapiro–Wilk W = 0.789, p = 0.007, n = 11')
  })

  it('can drop the line', () => {
    const { all } = draw(qqplot, rows, { value: ['v'] }, { lineKind: 'none' })
    expect(all('.ig-qq-line')).toHaveLength(0)
    expect(all('.ig-qq-point')).toHaveLength(22)
  })
})

describe('ROC curve', () => {
  const pos = [0.9, 0.8, 0.7, 0.6, 0.55, 0.4]
  const neg = [0.7, 0.5, 0.4, 0.3, 0.2, 0.2, 0.1]
  const rows = [
    ...pos.map((s) => ({ ill: 'yes', a: s, b: 1 - s })),
    ...neg.map((s) => ({ ill: 'no', a: s, b: 1 - s })),
  ]
  const records = rows.map((d) => ({ outcome: d.ill, score: d.a }))

  it('gives the area and its DeLong error (NumPy)', () => {
    const r = rocCurve(records, { positive: 'yes' })
    expect(r.auc).toBeCloseTo(0.8809523809523809, 12)
    expect(r.se).toBeCloseTo(0.09754158754129227, 12)
    expect(r.points[0]).toEqual({ fpr: 0, tpr: 0, cut: null })
    expect(r.points[r.points.length - 1]).toMatchObject({ fpr: 1, tpr: 1 })
    expect(r.upper).toBe(1)
  })

  it('turns around for scores where low is positive', () => {
    const r = rocCurve(rows.map((d) => ({ outcome: d.ill, score: d.b })), { positive: 'yes', lowerIsPositive: true })
    expect(r.auc).toBeCloseTo(0.8809523809523809, 12)
    expect(r.best.cut).toBeCloseTo(1 - rocCurve(records, { positive: 'yes' }).best.cut, 12)
  })

  it('finds the positive class', () => {
    expect(positiveClass(['sano', 'enfermo'])).toBe('enfermo')
    expect(positiveClass([0, 1, 0])).toBe('1')
    expect(positiveClass(['b', 'a'])).toBe('b')
    expect(positiveClass(['No', 'Yes'], 'no')).toBe('No')
    expect(rocCurve([{ outcome: 'a', score: 1 }], { positive: 'a' })).toBeNull()
  })

  it('draws a curve per score with its area and best cut', () => {
    const { r, all, texts } = draw(roccurve, rows, { outcome: ['ill'], score: ['a', 'b'] })
    expect(r.error).toBeNull()
    expect(all('.ig-roc-curve')).toHaveLength(2)
    expect(all('.ig-roc-best')).toHaveLength(2)
    expect(texts('.ig-roc-auc')[0]).toBe('a: AUC = 0.881 (95% CI 0.690–1.000)')
    expect(texts('.ig-roc-note')).toEqual(['Positive class: yes (6); others: 7'])
  })

  it('draws a curve per group, in Spanish', () => {
    const grouped = [...rows.map((d) => ({ ...d, site: 'N' })), ...rows.map((d) => ({ ...d, site: 'S' }))]
    const { all, texts } = draw(roccurve, grouped, { outcome: ['ill'], score: ['a'], group: ['site'] }, {}, { lang: 'es' })
    expect(all('.ig-roc-curve')).toHaveLength(2)
    expect(texts('.ig-roc-auc')[1]).toMatch(/^S: AUC = 0\.881 \(IC 95 % /)
    expect(texts('.ig-roc-ylabel')).toEqual(['Sensibilidad'])
  })

  it('says why there is no curve', () => {
    const { r, all } = draw(roccurve, rows.map((d) => ({ ...d, ill: 'yes' })), { outcome: ['ill'], score: ['a'] })
    expect(r.error).toBeNull()
    expect(all('.ig-roc-message')).toHaveLength(1)
  })
})

describe('examples of the statistical charts', () => {
  const charts = [volcano, blandaltman, qqplot, roccurve]

  it.each(charts.map((c) => [c.metadata.id, c]))('%s: the example file and the template draw', (id, chart) => {
    const sample = SAMPLES.find((s) => s.chartId === id)
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const rows = lines.map((l) =>
      Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]]))
    )
    expect(draw(chart, rows, sample.map).r.error).toBeNull()

    for (const lang of ['es', 'en']) {
      const table = templateTable(id, lang)
      expect(draw(chart, table.rows, table.map, {}, { lang }).r.error).toBeNull()
      // loading the table alone picks the same variables
      const auto = autoMapChart(chart, { dataset: table.rows, dataTypes: typesOf(table.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(table.map)
        .filter(([dim]) => chart.dimensions.find((d) => d.id === dim).required)
        .forEach(([dim, columns]) => expect([dim, auto.mapping[dim] && auto.mapping[dim].value]).toEqual([dim, columns]))
    }
  })
})
