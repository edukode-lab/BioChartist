import { describe, expect, it } from 'vitest'
import { columnValues, usedColumns } from './NamesSection'

describe('usedColumns', () => {
  it('lists mapped columns once, in mapping order', () => {
    const mapping = { value: { value: ['y'] }, group: { value: ['t'] }, color: { value: ['t'] }, size: {} }
    expect(usedColumns(mapping)).toEqual(['y', 't'])
    expect(usedColumns(null)).toEqual([])
  })
})

describe('columnValues', () => {
  const rows = [{ t: 'P' }, { t: 'Control' }, { t: 'N' }, { t: '' }, { t: null }, { t: 'Control' }]
  it('gives distinct values as they appear', () => {
    expect(columnValues(rows, 't')).toEqual(['P', 'Control', 'N'])
  })
  it('puts a chosen order first and drops values no longer in the data', () => {
    expect(columnValues(rows, 't', ['N', 'Gone', 'Control'])).toEqual(['N', 'Control', 'P'])
  })
})
