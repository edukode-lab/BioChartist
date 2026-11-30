import { describe, expect, it } from 'vitest'
import { boxplot, meanerror } from '@rawgraphs/rawgraphs-charts'
import { chart as rawChart } from '@rawgraphs/rawgraphs-core'
import { colorCategories, defaultVisualOptions, orderRows, renderChart } from './render'

const dataset = [
  { t: 'Control', y: 21 },
  { t: 'Control', y: 24 },
  { t: 'N', y: 31 },
  { t: 'N', y: 35 },
  { t: 'P', y: 28 },
  { t: 'P', y: 33 },
]
const dataTypes = { t: 'string', y: 'number' }

function viz(mapping) {
  const v = rawChart(boxplot, { data: dataset, mapping, dataTypes, visualOptions: defaultVisualOptions(boxplot, mapping) })
  return { v, mapped: v._getVizData() }
}

describe('colorCategories', () => {
  it('reads the categories and colours of a category scale', () => {
    const mapping = {
      value: { value: ['y'], mappedType: 'number' },
      group: { value: ['t'], mappedType: 'string' },
      color: { value: ['t'], mappedType: 'string' },
    }
    const { v, mapped } = viz(mapping)
    const info = colorCategories(v, mapped, mapping)
    expect(info.field).toBe('t')
    expect(info.items.map((i) => i.name).sort()).toEqual(['Control', 'N', 'P'])
    info.items.forEach((i) => expect(i.color).toMatch(/^(#[0-9a-f]{6}|rgb\()/i))
    expect(new Set(info.items.map((i) => i.color)).size).toBe(3)
  })

  it('without a colour column, one colour for every shape', () => {
    const mapping = {
      value: { value: ['y'], mappedType: 'number' },
      group: { value: ['t'], mappedType: 'string' },
    }
    const { v, mapped } = viz(mapping)
    const info = colorCategories(v, mapped, mapping)
    expect(info.field).toBeNull()
    expect(info.items).toHaveLength(1)
  })
})

describe('orderRows', () => {
  const rows = [{ t: 'P' }, { t: 'Control' }, { t: 'N' }, { t: 'Control' }, { t: 'X' }]
  it('puts the chosen order first and keeps the rest in place', () => {
    const out = orderRows(rows, { t: ['Control', 'N', 'P'] })
    expect(out.map((r) => r.t)).toEqual(['Control', 'Control', 'N', 'P', 'X'])
    expect(out[0]).toBe(rows[1]) // same row objects, stable
    expect(rows[0].t).toBe('P') // original untouched
  })
  it('does nothing without an order', () => {
    expect(orderRows(rows, null)).toBe(rows)
    expect(orderRows(rows, { t: [] })).toBe(rows)
  })
  it('compares as text (numbers read from Excel)', () => {
    expect(orderRows([{ g: 2 }, { g: 1 }], { g: ['1', '2'] }).map((r) => r.g)).toEqual([1, 2])
  })
})

describe('mean ± error chart', () => {
  const mapping = {
    value: { value: ['y'], mappedType: 'number' },
    group: { value: ['t'], mappedType: 'string' },
    color: { value: ['t'], mappedType: 'string' },
  }
  const draw = (visualOptions = {}, lang = 'es') => {
    const node = document.createElement('div')
    const r = renderChart(node, { chart: meanerror, data: { dataset, dataTypes }, mapping, visualOptions, lang })
    return { node, r }
  }

  it('draws one bar and one error bar per group, with the note translated', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('#means rect')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-error')).toHaveLength(3)
    expect(node.querySelector('.ig-note').textContent).toBe('Media ± DE (n = 2)')
  })

  it('error bars span mean ± SD on the Y scale', () => {
    // margins big enough for the titles and the note, so the plot is 400 - 20 - 60 = 320 px high
    const { node } = draw({ height: 400, marginTop: 20, marginBottom: 60, yManual: true, yMin: 0, yMax: 40 })
    // Control: mean 22.5, SD 2.1213; 320 px for 40 units = 8 px per unit
    const line = node.querySelector('.ig-error line')
    expect(Number(line.getAttribute('y1'))).toBeCloseTo(320 - (22.5 + 2.12132) * 8, 1)
    expect(Number(line.getAttribute('y2'))).toBeCloseTo(320 - (22.5 - 2.12132) * 8, 1)
  })

  it('points, no error bars, English note', () => {
    const { node } = draw({ markType: 'points', errorType: 'none', showPoints: true }, 'en')
    expect(node.querySelectorAll('#means rect')).toHaveLength(0)
    expect(node.querySelectorAll('.ig-mean')).toHaveLength(3)
    expect(node.querySelectorAll('.ig-points circle')).toHaveLength(6)
    expect(node.querySelectorAll('.ig-error')).toHaveLength(0)
    expect(node.querySelector('.ig-note').textContent).toBe('Mean (n = 2)')
  })
})

describe('significance marks', () => {
  const rows = [
    ...[21, 22, 23, 21.5].map((y) => ({ t: 'Control', y })),
    ...[31, 33, 32, 34].map((y) => ({ t: 'N', y })),
    ...[22, 23, 21, 22.5].map((y) => ({ t: 'P', y })),
  ]
  const mapping = {
    value: { value: ['y'], mappedType: 'number' },
    group: { value: ['t'], mappedType: 'string' },
  }
  const draw = (visualOptions) => {
    const node = document.createElement('div')
    const r = renderChart(node, { chart: meanerror, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'es' })
    expect(r.error).toBeNull()
    return node
  }
  it('brackets only over significant pairs, all inside the plot', () => {
    const node = draw({ sigTest: 'auto' })
    const marks = [...node.querySelectorAll('.ig-bracket text')].map((t) => t.textContent)
    expect(marks).toEqual(['***', '***']) // Control–N and N–P; Control–P is not significant
    node.querySelectorAll('.ig-bracket path').forEach((p) => {
      const y = Number(p.getAttribute('d').match(/V([-\d.]+)/)[1])
      expect(y).toBeGreaterThanOrEqual(0)
    })
    expect(node.querySelector('.ig-note').textContent).toBe(
      'Media ± DE (n = 4) · ANOVA + Tukey: * p < 0,05; ** p < 0,01; *** p < 0,001'
    )
  })
  it('ns pairs on request, p values instead of stars, Dunnett against the first group', () => {
    const node = draw({ sigTest: 'control', sigShowNs: true, sigLabel: 'p' })
    const marks = [...node.querySelectorAll('.ig-bracket text')].map((t) => t.textContent)
    expect(marks).toHaveLength(2)
    expect(marks.some((m) => m === 'p < 0.001')).toBe(true)
    expect(node.querySelector('.ig-note').textContent).toBe('Media ± DE (n = 4) · ANOVA + Dunnett')
  })
})
