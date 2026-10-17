import { describe, expect, it } from 'vitest'
import { boxplot, barchart, linechart, sankeydiagram, piechart, bubblechart } from '@rawgraphs/rawgraphs-charts'
import { getOptionsConfig, getDefaultOptionsValues } from '@rawgraphs/rawgraphs-core'
import {
  CATEGORIES,
  changedCategories,
  optionCategory,
  optionsByCategory,
  visibleCategories,
} from './inspectorCategories'
import { DEFAULT_STYLE } from './globalStyle'

describe('optionCategory', () => {
  it('routes shared ids before groups', () => {
    expect(optionCategory('marginTop', { group: 'artboard' })).toBe('size')
    expect(optionCategory('width', { group: 'artboard' })).toBe('size')
    expect(optionCategory('showLegend', { group: 'artboard' })).toBe('legend')
    expect(optionCategory('yOrigin', { group: 'chart' })).toBe('axes')
  })
  it('routes by group and type', () => {
    expect(optionCategory('colorScale', { type: 'colorScale', group: 'chart' })).toBe('colors')
    expect(optionCategory('xTicksAmount', { group: 'axes' })).toBe('axes')
    expect(optionCategory('showValues', { group: 'Labels' })).toBe('text')
    expect(optionCategory('dotsDiameter', { group: 'chart' })).toBe('marks')
  })
  it('sends unknown options to the chart page', () => {
    expect(optionCategory('somethingNew', { group: 'whatever' })).toBe('chart')
    expect(optionCategory('somethingNew')).toBe('chart')
  })
})

describe('real charts', () => {
  const charts = { boxplot, barchart, linechart, sankeydiagram, piechart, bubblechart }
  it.each(Object.keys(charts))('%s: every option lands in a known category', (name) => {
    const byCat = optionsByCategory(charts[name])
    const all = Object.values(byCat).flat()
    expect(all.sort()).toEqual(Object.keys(getOptionsConfig(charts[name].visualOptions)).sort())
    Object.keys(byCat).forEach((c) => expect(CATEGORIES).toContain(c))
    expect(byCat.size).toEqual(expect.arrayContaining(['width', 'height', 'marginTop']))
  })
  it('box plot shows the legend and axes pages', () => {
    const cats = visibleCategories(optionsByCategory(boxplot))
    expect(cats).toEqual(expect.arrayContaining(['legend', 'axes', 'marks']))
    expect(cats[0]).toBe('themes')
    expect(cats[cats.length - 1]).toBe('export')
  })
})

describe('changedCategories', () => {
  const chart = boxplot
  const config = getOptionsConfig(chart.visualOptions)
  const defaults = getDefaultOptionsValues(config, {})
  const byCategory = optionsByCategory(chart)
  const run = (style, visualOptions) =>
    changedCategories({ style: { ...DEFAULT_STYLE, ...style }, visualOptions, defaults, byCategory, config })

  it('nothing changed by default', () => {
    expect([...run({}, { ...defaults })]).toEqual([])
  })
  it('flags style and option changes in their page', () => {
    const c = run({ palette: 'okabe', title: 'T' }, { ...defaults, marginTop: 99, showLegend: !defaults.showLegend })
    expect([...c].sort()).toEqual(['colors', 'legend', 'size', 'text'])
  })
  it('ignores colour scales, which follow the data', () => {
    expect([...run({}, { ...defaults, colorScale: { scaleType: 'ordinal', interpolator: 'x' } })]).toEqual([])
  })
})
