import { describe, expect, it } from 'vitest'
import { boxplot } from '@rawgraphs/rawgraphs-charts'
import { chart as rawChart } from '@rawgraphs/rawgraphs-core'
import { colorCategories, defaultVisualOptions } from './render'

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
