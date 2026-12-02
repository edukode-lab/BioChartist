// The ternary diagram, the mosaic with chi-squared, the regression diagnostics, the waterfall and
// swimmer plots and the species arrows of the ordination. Reference values: SciPy 1.18 and statsmodels.
import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { mosaic, ordination, regdiag, swimmer, ternary, waterfall } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { autoMapChart } from './autoMap'
import { profileColumns } from './columnProfile'
import { contingency, fisherExact } from '../../../rawgraphs-charts/src/mosaic/stats'
import { diagnose, lowess } from '../../../rawgraphs-charts/src/regdiag/stats'
import { closeRows, centre } from '../../../rawgraphs-charts/src/ternary/stats'
import { perSubject, category } from '../../../rawgraphs-charts/src/waterfall/stats'
import { swimmers, isYes } from '../../../rawgraphs-charts/src/swimmer/stats'
import { abundanceTable, speciesVectors } from '../../../rawgraphs-charts/src/ordination/community'
import { fitArrow } from '../../../rawgraphs-charts/src/ordination/stats'

const typesOf = (rows) => Object.fromEntries(Object.keys(rows[0]).map((k) => [k, rows.some((r) => typeof r[k] === 'number') ? 'number' : 'string']))
const sampleOf = (chart) => SAMPLES.find((s) => s.chartId === chart.metadata.id)
const table = (sample) => {
  const [head, ...lines] = fs
    .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.split('\t'))
  return lines.map((l) => Object.fromEntries(head.map((k, i) => [k, l[i] !== '' && Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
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

describe('every new chart', () => {
  it.each([ternary, mosaic, regdiag, waterfall, swimmer].map((c) => [c.metadata.id, c]))('%s is mapped by itself from its example', (id, chart) => {
    const sample = sampleOf(chart)
    const rows = table(sample)
    const auto = autoMapChart(chart, { dataset: rows, dataTypes: typesOf(rows) }, profileColumns(rows, typesOf(rows)))
    expect(auto.quality).not.toBe('bad')
    const required = chart.dimensions.filter((d) => d.required)
    required.forEach((d) => expect(auto.mapping[d.id]).toBeDefined())
  })
})

describe('mosaic plot', () => {
  it('chi-squared, Cramér V and residuals like SciPy', () => {
    const rows = table(sampleOf(mosaic)).map((r) => ({ column: r.habitat, row: r.nest_site, size: r.nests }))
    const r = contingency(rows)
    expect(r.columns).toEqual(['Forest', 'Grassland', 'Wetland'])
    expect(r.df).toBe(6)
    expect(r.chi2).toBeCloseTo(81.88379260570747, 9)
    expect(r.p / 1.4577172626196858e-15).toBeCloseTo(1, 4)
    expect(r.cramerV).toBeCloseTo(0.4547276702102225, 10)
    expect(r.residuals[0][0]).toBeCloseTo(3.9816918147350684, 10)
    expect(r.yates).toBe(false)
    expect(r.fisher).toBeNull()
  })

  it('a 2 x 2 table: Yates, without it, and Fisher exact', () => {
    const rows = [
      { column: 'a', row: 'x', size: 12 },
      { column: 'a', row: 'y', size: 5 },
      { column: 'b', row: 'x', size: 3 },
      { column: 'b', row: 'y', size: 10 },
    ]
    const r = contingency(rows)
    expect(r.chi2).toBeCloseTo(4.886877828054299, 10)
    expect(r.p).toBeCloseTo(0.027061581911647092, 8)
    const raw = contingency(rows, { yates: false })
    expect(raw.chi2).toBeCloseTo(6.651583710407239, 10)
    expect(raw.p).toBeCloseTo(0.00990677301136375, 8)
    expect(r.fisher.p).toBeCloseTo(0.02532768703367614, 10)
    expect(r.fisher.oddsRatio).toBe(8)
    expect(fisherExact([[0, 5], [5, 0]]).p).toBeCloseTo(0.007936507936507936, 10)
  })

  it('is drawn with its test, key and cells, in both languages', () => {
    const sample = sampleOf(mosaic)
    const { r, node, texts } = draw(mosaic, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-mos-cell')).toHaveLength(12)
    expect(texts('.ig-mos-chi2')[0]).toBe("χ² = 81.9, df = 6, p < 0.001 · Cramér's V = 0.455 · n = 198")
    expect(texts('.ig-mos-key-title')[0]).toBe('Pearson residual')
    const es = draw(mosaic, sample, { cellText: 'column' }, 'es')
    expect(es.texts('.ig-mos-chi2')[0]).toBe('χ² = 81.9, gl = 6, p < 0.001 · V de Cramér = 0.455 · n = 198')
    expect(es.texts('.ig-mos-key-step')).toContain('2 a 4')
    expect(es.texts('.ig-mos-value').every((t) => /^\d+ %$/.test(t))).toBe(true)
  })
})

describe('regression diagnostics', () => {
  const sample = sampleOf(regdiag)
  const rows = () => table(sample).map((r, row) => ({ y: r.biomass_kg, xs: [r.dbh_cm, r.height_m], label: r.tree, row }))

  it('fit, leverage, Cook and the tests like statsmodels', () => {
    const r = diagnose(rows())
    expect(r.r2).toBeCloseTo(0.9581132225748441, 10)
    expect(r.adjR2).toBeCloseTo(0.9559086553419411, 10)
    expect(r.sigma).toBeCloseTo(35.4033102814826, 8)
    expect(r.intercept).toBeCloseTo(-109.78592165522213, 7)
    expect(r.coefficients[0]).toBeCloseTo(6.6821581585484005, 8)
    expect(r.coefficients[1]).toBeCloseTo(10.064536945562516, 8)
    const last = r.points[r.points.length - 1]
    expect(last.lever).toBeCloseTo(0.5738608508758223, 10)
    expect(last.std).toBeCloseTo(-3.0592219779656835, 9)
    expect(last.cook).toBeCloseTo(4.201031037382441, 8)
    expect(r.bp.lm).toBeCloseTo(7.420564655188503, 8)
    expect(r.bp.p).toBeCloseTo(0.02447061356684022, 8)
  })

  it('LOWESS of the residuals against the fitted values follows statsmodels', () => {
    const r = diagnose(rows())
    const curve = lowess(r.points.map((p) => ({ x: p.fitted, y: p.residual })))
    expect(curve[0].x).toBeCloseTo(31.86799108922188, 8)
    expect(curve[0].y).toBeCloseTo(-13.370740098725456, 1)
    expect(curve[20].y).toBeCloseTo(7.431592007622256, 1)
    expect(curve[curve.length - 1].y).toBeCloseTo(-19.152847947302256, 1)
  })

  it('needs more rows than predictors', () => {
    expect(diagnose([{ y: 1, xs: [1], row: 0 }, { y: 2, xs: [2], row: 1 }])).toBeNull()
  })

  it('draws the four panels, names the odd tree and writes the tests', () => {
    const { r, node, texts } = draw(regdiag, sample)
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-rd-panel')).toHaveLength(4)
    expect(node.querySelectorAll('.ig-rd-smooth')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-rd-cook').length).toBeGreaterThan(0)
    expect(texts('.ig-rd-leverage .ig-rd-name')[0]).toBe('T41')
    expect(texts('.ig-rd-note-1')[0]).toBe('n = 41 · 2 predictors · R² = 0.958 · adjusted R² = 0.956 · residual SE = 35.4')
    expect(texts('.ig-rd-note-2')[0]).toBe("Shapiro-Wilk of the residuals: W = 0.932, p = 0.017 · Breusch-Pagan: LM = 7.42, df = 2, p = 0.025 · Cook's distance > 4/n: 4")
    const es = draw(regdiag, sample, { panels: 'qq' }, 'es')
    expect(es.node.querySelectorAll('.ig-rd-panel')).toHaveLength(1)
    expect(es.texts('.ig-rd-title')).toEqual(['Q-Q normal'])
    expect(es.texts('.ig-rd-note-1')[0]).toMatch(/^n = 41 · 2 predictores · R² = 0.958 · R² ajustado/)
  })
})

describe('ternary diagram', () => {
  it('closes each row and leaves out the unusable ones', () => {
    const { kept, dropped } = closeRows([
      { a: 2, b: 1, c: 1 },
      { a: 0, b: 0, c: 0 },
      { a: -1, b: 2, c: 3 },
      { a: NaN, b: 1, c: 1 },
    ])
    expect(dropped).toBe(3)
    expect([kept[0].a, kept[0].b, kept[0].c]).toEqual([0.5, 0.25, 0.25])
  })

  it('the closed geometric mean, worked by hand', () => {
    const m = centre([{ a: 0.5, b: 0.25, c: 0.25 }, { a: 0.125, b: 0.5, c: 0.375 }], 'geometric')
    const g = [Math.sqrt(0.5 * 0.125), Math.sqrt(0.25 * 0.5), Math.sqrt(0.25 * 0.375)]
    const s = g[0] + g[1] + g[2]
    expect(m.a).toBeCloseTo(g[0] / s, 12)
    expect(m.c).toBeCloseTo(g[2] / s, 12)
    expect(centre([{ a: 0, b: 0.5, c: 0.5 }], 'geometric')).toBeNull()
  })

  it('draws every soil sample, the centres and the note', () => {
    const sample = sampleOf(ternary)
    const { r, node, texts } = draw(ternary, sample, { centre: 'geometric' })
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-tern-point')).toHaveLength(36)
    expect(node.querySelectorAll('.ig-tern-centre')).toHaveLength(3)
    expect(texts('.ig-tern-title-a')[0]).toBe('clay_pct (%)')
    expect(texts('.ig-tern-note')[0]).toBe('36 compositions, each closed to 100 % · centres: closed geometric mean')
    expect(draw(ternary, sample, {}, 'es').texts('.ig-tern-note')[0]).toBe('36 composiciones, cada una llevada a 100 %')
  })
})

describe('waterfall plot', () => {
  it('one value per subject and its category', () => {
    const s = perSubject([
      { subject: 'a', value: 10 },
      { subject: 'a', value: -40 },
      { subject: 'b', value: 5 },
      { subject: '', value: 1 },
    ])
    expect(s.map((x) => [x.subject, x.value])).toEqual([['a', -40], ['b', 5]])
    expect(perSubject([{ subject: 'a', value: 10 }, { subject: 'a', value: -40 }], 'last')[0].value).toBe(-40)
    expect(perSubject([{ subject: 'a', value: 10 }, { subject: 'a', value: -40 }], 'mean')[0].value).toBe(-15)
    expect([-100, -30, -29.9, 19.9, 20].map((v) => category(v))).toEqual(['CR', 'PR', 'SD', 'SD', 'PD'])
  })

  it('draws a sorted bar per subject, the lines, the key and the note', () => {
    const sample = sampleOf(waterfall)
    const { r, node, texts, rows } = draw(waterfall, sample)
    expect(r.error).toBeNull()
    const bars = node.querySelectorAll('.ig-wf-bar')
    expect(bars).toHaveLength(32)
    expect(node.querySelectorAll('.ig-wf-threshold')).toHaveLength(2)
    const values = rows.map((x) => x.best_change_pct)
    const responded = values.filter((v) => v <= -30).length
    expect(texts('.ig-wf-note')[0]).toBe(
      `32 subjects · response (≤ -30 %): ${responded} (${Math.round((100 * responded) / 32)} %) · progression (≥ +20 %): ${values.filter((v) => v >= 20).length} (${Math.round((100 * values.filter((v) => v >= 20).length) / 32)} %)`
    )
    expect(bars[0].getAttribute('data-category')).toBe('PD')
    expect(bars[bars.length - 1].getAttribute('data-category')).toBe('CR')
    expect(draw(waterfall, sample, {}, 'es').texts('.ig-wf-key-item')).toContain('Respuesta completa')
  })
})

describe('swimmer plot', () => {
  it('one bar per subject from its rows, with its events', () => {
    const bars = swimmers([
      { subject: 'a', start: 0, end: 5, eventTime: 2, event: 'R', ongoing: 'no' },
      { subject: 'a', start: 0, end: 5, eventTime: 5, event: 'P', ongoing: 'no' },
      { subject: 'b', start: 1, end: 9, eventTime: NaN, ongoing: 'sí' },
      { subject: 'c', start: 0, end: NaN, eventTime: NaN },
    ])
    expect(bars.map((b) => b.subject)).toEqual(['b', 'a'])
    expect(bars[0].ongoing).toBe(true)
    expect(bars[1].events.map((e) => e.kind)).toEqual(['R', 'P'])
    expect([true, 1, 'yes', 'Sí', 'TRUE', 0, 'no', '', null].map(isYes)).toEqual([true, true, true, true, true, false, false, false, false])
  })

  it('draws the bars, the events with their key, the arrows and the note', () => {
    const sample = sampleOf(swimmer)
    const { r, node, texts, rows } = draw(swimmer, sample)
    expect(r.error).toBeNull()
    const subjects = new Set(rows.map((x) => x.subject))
    expect(node.querySelectorAll('.ig-sw-bar')).toHaveLength(subjects.size)
    expect(node.querySelectorAll('.ig-sw-event')).toHaveLength(rows.filter((x) => x.event_month !== '').length)
    const ongoing = new Set(rows.filter((x) => x.ongoing === 'yes').map((x) => x.subject)).size
    expect(node.querySelectorAll('.ig-sw-ongoing')).toHaveLength(ongoing)
    expect(texts('.ig-sw-key-item')).toEqual(expect.arrayContaining(['Response']))
    expect(texts('.ig-sw-note')[0]).toMatch(new RegExp(`^${subjects.size} subjects · median time [\\d.]+ · range [\\d.]+ – [\\d.]+ · ${ongoing} ongoing$`))
    expect(draw(swimmer, sample, {}, 'es').texts('.ig-sw-note')[0]).toMatch(/^\d+ sujetos · mediana del tiempo/)
  })
})

describe('species arrows on the ordination', () => {
  const sample = SAMPLES.find((s) => s.chartId === 'igraphs.ordination' && s.map.abundances)

  it('fits each species as envfit and tests it by permutation', () => {
    const coords = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]
    const abund = [[0, 5], [2, 4], [0, 9], [3, 2], [6, 1], [2, 7]]
    const v = speciesVectors(coords, abundanceTable(abund), 199)
    const direct = fitArrow(coords.map((c, i) => ({ x: c[0], y: c[1], v: abund[i][0] })))
    expect(v[0].r2).toBeCloseTo(direct.r2, 12)
    expect(v[0].x).toBeCloseTo(direct.x, 12)
    expect(v[0].p).toBeGreaterThan(0)
    expect(v[0].p).toBeLessThanOrEqual(1)
  })

  it('draws the best fitted species, at most as many as asked', () => {
    const none = draw(ordination, sample)
    expect(none.node.querySelectorAll('.ig-ord-sp-arrow')).toHaveLength(0)
    const top = draw(ordination, sample, { speciesArrows: 'top', speciesCount: 3 })
    const arrows = top.node.querySelectorAll('.ig-ord-sp-arrow')
    expect(arrows).toHaveLength(3)
    const r2 = Array.from(arrows).map((a) => Number(a.getAttribute('data-r2')))
    expect(r2).toEqual([...r2].sort((a, b) => b - a))
    const species = [].concat(sample.map.abundances)
    top.texts('.ig-ord-sp-variable').forEach((name) => expect(species).toContain(name))
  })
})
