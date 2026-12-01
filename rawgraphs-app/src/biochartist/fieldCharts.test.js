import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { correlation, scattermatrix, diversity, activity, rose, climograph } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { DEFAULT_STYLE } from './globalStyle'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart } from './autoMap'
import { correlate, correlationMatrix, benjaminiHochberg, ranks } from '../../../rawgraphs-charts/src/correlation/stats'
import { hillNumber, profiles } from '../../../rawgraphs-charts/src/diversity/stats'
import { parseHour, circularStats } from '../../../rawgraphs-charts/src/circular'
import { besselScaled, bandwidth, overlap } from '../../../rawgraphs-charts/src/activity/stats'
import { parseDegrees, parseMonth, classLimits, countSectors } from '../../../rawgraphs-charts/src/rose/stats'
import { monthlyClimate, toTemperatureScale, fromTemperatureScale } from '../../../rawgraphs-charts/src/climograph/stats'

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

describe('correlations', () => {
  it('ranks ties and correlates the rows both columns have', () => {
    expect(ranks([10, 30, 10, 20])).toEqual([1.5, 4, 1.5, 3])
    const c = correlate([1, 2, 3, 4, NaN], [2, 4, 6, 8, 100])
    expect(c.r).toBeCloseTo(1, 12)
    expect(c.n).toBe(4)
    expect(c.p).toBe(0)
    expect(correlate([1, 2, 3], [5, 5, 5]).r).toBeNaN()
    // monotone but curved: only the ranks give 1
    expect(correlate([1, 2, 3, 4], [1, 4, 9, 100], 'spearman').r).toBeCloseTo(1, 12)
  })

  it('adjusts the p-values over the distinct pairs', () => {
    const adjusted = benjaminiHochberg([0.01, 0.04, 0.03, 0.005])
    ;[0.02, 0.04, 0.04, 0.02].forEach((v, i) => expect(adjusted[i]).toBeCloseTo(v, 12))
    const m = correlationMatrix([[1, 2, 3, 4, 6], [2, 1, 4, 3, 5], [5, 3, 4, 1, 2]], { adjust: 'holm' })
    expect(m[0][1].adjusted).toBeGreaterThanOrEqual(m[0][1].p)
    expect(m[1][0].r).toBe(m[0][1].r)
  })

  const rows = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ a: i, b: 2 * i + (i % 2), c: 10 - i, species: i > 4 ? 'x' : 'y' }))

  it('draws the matrix with its note, in both languages', () => {
    const { r, all, texts } = draw(correlation, rows, { variables: ['a', 'b', 'c'] })
    expect(r.error).toBeNull()
    expect(all('.ig-corr-cell')).toHaveLength(9)
    expect(all('.ig-corr-stars').length).toBeGreaterThan(0)
    expect(texts('.ig-corr-note')[0]).toContain('Pearson · n = 8')
    const lower = draw(correlation, rows, { variables: ['a', 'b', 'c'] }, { part: 'lower', method: 'spearman', adjust: 'bh', shape: 'circle', reorder: true }, { lang: 'es' })
    expect(lower.r.error).toBeNull()
    expect(lower.all('.ig-corr-cell')).toHaveLength(6)
    expect(lower.texts('.ig-corr-note')[0]).toContain('corrección FDR')
  })

  it('draws the scatter plot matrix', () => {
    const { r, all, texts } = draw(scattermatrix, rows, { variables: ['a', 'b', 'c'], group: ['species'] }, { showTrend: true })
    expect(r.error).toBeNull()
    expect(all('.ig-pairs-cell')).toHaveLength(9)
    // three scatter plots below the diagonal
    expect(all('.ig-pairs-point')).toHaveLength(3 * 8)
    expect(all('.ig-pairs-trend').length).toBeGreaterThan(0)
    expect(texts('.ig-pairs-r')).toHaveLength(3)
    expect(texts('.ig-pairs-name')).toEqual(['a', 'b', 'c'])
    const full = draw(scattermatrix, rows, { variables: ['a', 'b', 'c'] }, { upper: 'points', diagonal: 'density' })
    expect(full.all('.ig-pairs-point')).toHaveLength(6 * 8)
    expect(full.all('.ig-pairs-density')).toHaveLength(3)
  })
})

describe('diversity profiles', () => {
  it('gives the Hill numbers', () => {
    expect(hillNumber([5, 5, 5, 5], 0)).toBe(4)
    expect(hillNumber([5, 5, 5, 5], 1)).toBeCloseTo(4, 12)
    expect(hillNumber([5, 5, 5, 5], 3)).toBeCloseTo(4, 12)
    expect(hillNumber([9, 1, 0], 0)).toBe(2)
    expect(hillNumber([9, 1], 2)).toBeCloseTo(1 / 0.82, 12)
    expect(hillNumber([9, 1], 1)).toBeCloseTo(Math.exp(-(0.9 * Math.log(0.9) + 0.1 * Math.log(0.1))), 12)
  })

  const rows = [
    { site: 'A', sp: 'a', n: 10 },
    { site: 'A', sp: 'b', n: 10 },
    { site: 'A', sp: 'a', n: 0 },
    { site: 'B', sp: 'a', n: 18 },
    { site: 'B', sp: 'c', n: 1 },
    { site: 'B', sp: 'd', n: '' },
  ]

  it('draws one decreasing curve per site', () => {
    const p = profiles(rows.map((d) => ({ species: d.sp, group: d.site, count: d.n })))
    expect(p.map((s) => s.richness)).toEqual([2, 2])
    p.forEach((s) => s.points.slice(1).forEach((q, i) => expect(q.d).toBeLessThanOrEqual(s.points[i].d + 1e-9)))
    const { r, all, texts } = draw(diversity, rows, { species: ['sp'], group: ['site'], count: ['n'] }, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-diversity-curve')).toHaveLength(2)
    expect(all('.ig-diversity-point')).toHaveLength(6)
    expect(texts('.ig-diversity-xlabel')).toEqual(['Orden q'])
  })
})

describe('activity patterns', () => {
  it('reads clock times', () => {
    expect(['21:30', '2025-03-04 06:15:00', '9:00 p.m.', '12:00 a. m.', '21h45', '18', 7.5].map(parseHour)).toEqual([
      21.5, 6.25, 21, 0, 21.75, 18, 7.5,
    ])
    ;['', 'night', '25:00', '10:75', '2025-03-04', -1].forEach((v) => expect(parseHour(v)).toBeNaN())
  })

  it('has the Bessel function on both sides of its two formulas', () => {
    // exp(-x) I0(x) from tables
    expect(besselScaled(0, 1)).toBeCloseTo(0.4657596075936404, 12)
    expect(besselScaled(0, 50)).toBeCloseTo(0.056561627, 8)
    expect(besselScaled(2, 30.001) / besselScaled(2, 29.999)).toBeCloseTo(1, 3)
  })

  const times = (center, n) => Array.from({ length: n }, (_, i) => ((center + ((i % 11) - 5) * 0.3 + 24) % 24) * (Math.PI / 12))

  it('measures the overlap from none to complete', () => {
    expect(bandwidth(times(6, 40))).toBeGreaterThan(1)
    const same = overlap(times(6, 90), times(6, 90), 20)
    expect(same.estimator).toBe(4)
    expect(same.value).toBeCloseTo(1, 6)
    const apart = overlap(times(3, 40), times(15, 40), 20)
    expect(apart.estimator).toBe(1)
    expect(apart.value).toBeLessThan(0.05)
    expect(overlap([1, 2], times(6, 40))).toBeNull()
  })

  it('draws the curves, the shared area and the overlap', () => {
    const rows = []
    for (let i = 0; i < 30; i++) {
      rows.push({ sp: 'a', time: `0${5 + (i % 3)}:${10 + (i % 40)}` })
      rows.push({ sp: 'b', time: `${19 + (i % 4)}:${10 + (i % 40)}` })
    }
    const { r, all, texts } = draw(activity, rows, { time: ['time'], group: ['sp'] }, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-activity-curve')).toHaveLength(2)
    expect(all('.ig-activity-shared')).toHaveLength(1)
    expect(all('.ig-activity-night')).toHaveLength(2)
    expect(texts('.ig-activity-overlap')[0]).toMatch(/^Solapamiento a – b: Δ1 = 0\.\d\d \(IC 95%/)
    expect(draw(activity, [{ time: 'x' }], { time: ['time'] }).all('.ig-activity-message')).toHaveLength(1)
  })
})

describe('rose diagram', () => {
  it('reads directions and months in both languages', () => {
    expect(['N', 'so', 'ONO', 'Noreste', 'east', '370', -90].map(parseDegrees)).toEqual([0, 225, 292.5, 45, 90, 10, 270])
    expect(parseDegrees('arriba')).toBeNaN()
    expect(['enero', 'Aug', '3', 'sept'].map((v) => parseMonth(v).month)).toEqual([1, 8, 3, 9])
    expect(parseMonth('2024-11-30')).toEqual({ month: 11, year: 2024 })
    expect(parseMonth('13')).toBeNull()
  })

  it('counts in sectors, finds the mean and the class limits', () => {
    const counts = countSectors([{ degrees: 355 }, { degrees: 5 }, { degrees: 90 }], { sectors: 4 })
    expect(counts.map((c) => c[0])).toEqual([2, 1, 0, 0])
    expect(countSectors([{ degrees: 10 }], { sectors: 4, axial: true }).map((c) => c[0])).toEqual([0.5, 0, 0.5, 0])
    const s = circularStats([350, 10].map((d) => (d * Math.PI) / 180))
    expect(Math.cos(s.mean)).toBeCloseTo(1, 12)
    expect(s.r).toBeCloseTo(Math.cos((10 * Math.PI) / 180), 12)
    // orientations: 10 and 190 degrees are the same one
    const axial = circularStats([10, 190].map((d) => (d * Math.PI) / 180), true)
    expect(axial.r).toBeCloseTo(1, 12)
    expect((axial.mean * 180) / Math.PI).toBeCloseTo(10, 10)
    expect(classLimits([0, 10], '', 4)).toEqual([2.5, 5, 7.5])
    expect(classLimits([0, 10], '8, 2; 5')).toEqual([2, 5, 8])
  })

  const rows = [10, 20, 30, 40, 50, 60, 200, 45].map((d, i) => ({ dir: d, speed: i + 1, site: i % 2 ? 'a' : 'b' }))

  it('draws sectors, classes, panels and the test', () => {
    const { r, all, texts } = draw(rose, rows, { direction: ['dir'], magnitude: ['speed'], group: ['site'] }, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-rose-panel')).toHaveLength(2)
    expect(all('.ig-rose-mean')).toHaveLength(2)
    expect(all('.ig-rose-swatch').length).toBeGreaterThan(1)
    expect(texts('.ig-rose-name')).toContain('SO')
    expect(texts('.ig-rose-stats')[0]).toMatch(/^n = 4 · media \d+° · r = 0\.\d\d · Rayleigh p/)
    const months = draw(rose, [{ m: 'enero' }, { m: 'febrero' }], { direction: ['m'] }, { unit: 'months' }, { lang: 'es' })
    expect(months.texts('.ig-rose-name')[0]).toBe('ene')
    expect(months.texts('.ig-rose-stats')[0]).toContain('media feb')
  })
})

describe('climate diagram', () => {
  it('adds up days by month and year, and averages the years', () => {
    const rows = []
    ;[2023, 2024].forEach((year, y) => {
      ;['01', '02'].forEach((day) => rows.push({ month: `${year}-01-${day}`, temperature: 10 + y * 2, precipitation: 5 + y }))
    })
    const c = monthlyClimate(rows)
    expect(c.years).toBe(2)
    expect(c.months[0]).toEqual({ month: 1, temperature: 11, precipitation: 11 })
    expect(c.complete).toBe(false)
    expect(toTemperatureScale(60)).toBe(30)
    expect(toTemperatureScale(300)).toBe(60)
    expect(fromTemperatureScale(60)).toBe(300)
  })

  const rows = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, t: 20, p: i < 6 ? 150 : 10 }))
  const map = { month: ['m'], temperature: ['t'], precipitation: ['p'] }

  it('draws wet, dry and very wet seasons, or bars', () => {
    const { r, all, texts } = draw(climograph, rows, map, {}, { lang: 'es' })
    expect(r.error).toBeNull()
    expect(all('.ig-climate-wet').length).toBeGreaterThan(0)
    expect(all('.ig-climate-dry').length).toBeGreaterThan(0)
    expect(all('.ig-climate-flood')).toHaveLength(1)
    expect(texts('.ig-climate-month')[0]).toBe('E')
    expect(texts('.ig-climate-summary')).toEqual(['Media anual 20.0 °C · 960 mm al año'])
    const bars = draw(climograph, rows, map, { kind: 'bars', startMonth: 7 })
    expect(bars.all('.ig-climate-bar')).toHaveLength(12)
    expect(bars.texts('.ig-climate-month')[0]).toBe('J')
  })
})

describe('examples and templates of the six charts', () => {
  const charts = [correlation, scattermatrix, diversity, activity, rose, climograph]
  it.each(charts.map((c) => [c.metadata.id, c]))('%s', (id, chart) => {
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

    for (const lang of ['es', 'en']) {
      const template = templateTable(id, lang)
      const own = draw(chart, template.rows, template.map, {}, { lang })
      expect(own.r.error).toBeNull()
      expect(own.node.innerHTML).not.toContain('NaN')
      // loading the table alone picks the required variables
      const auto = autoMapChart(chart, { dataset: template.rows, dataTypes: typesOf(template.rows) })
      expect(auto.ready).toBe(true)
      Object.entries(template.map)
        .filter(([dim]) => chart.dimensions.find((d) => d.id === dim).required)
        .forEach(([dim, cols]) => expect(auto.mapping[dim].value).toEqual(cols))
    }
  })
})

describe('colors of their own', () => {
  it('are not counted as a gradient or as places of the palette', () => {
    const rows = Array.from({ length: 30 }, (_, i) =>
      Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map((k, j) => [k, (i * (j + 3)) % (11 + j)]))
    )
    const node = document.createElement('div')
    document.body.appendChild(node)
    const dataTypes = typesOf(rows)
    const mapping = { variables: { value: Object.keys(rows[0]), mappedType: 'number' } }
    const r = renderChart(node, { chart: correlation, data: { dataset: rows, dataTypes }, mapping, style: { ...DEFAULT_STYLE } })
    expect(r.error).toBeNull()
    expect(r.palette && r.palette.status).not.toBe('continuous')
    expect(r.palette && r.palette.status).not.toBe('extended')
  })
})
