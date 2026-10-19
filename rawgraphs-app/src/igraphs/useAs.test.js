import { describe, expect, it } from 'vitest'
import { assign, aggsOf, columnsOf, missingDims, moveIn, relation, setAggregation, unassign, usesOf } from './useAs'

const x = { id: 'x', validTypes: ['number', 'date'], required: true }
const size = { id: 'size', validTypes: ['number'], required: false, aggregation: true, aggregationDefault: { number: 'sum', string: 'count' } }
const label = { id: 'label', validTypes: ['number', 'date', 'string'], required: false, multiple: true }
const steps = { id: 'steps', validTypes: ['string'], required: true, multiple: true, minValues: 2 }
const chart = { dimensions: [x, size, label, steps] }
const types = { a: 'number', b: 'number', name: 'string', day: 'date' }

describe('use as…', () => {
  it('assigns a column to a single variable and replaces the previous one', () => {
    let m = assign({}, x, 'a', types)
    expect(columnsOf(m, x)).toEqual(['a'])
    expect(relation(m, x, 'b', types)).toBe('replace')
    m = assign(m, x, 'b', types)
    expect(columnsOf(m, x)).toEqual(['b'])
  })

  it('refuses nothing by itself but reports the types that do not fit', () => {
    expect(relation({}, x, 'name', types)).toBe('no')
    expect(relation({}, x, 'day', types)).toBe('free')
    expect(relation(assign({}, x, 'a', types), x, 'a', types)).toBe('here')
  })

  it('keeps the same column usable in several variables', () => {
    let m = assign({}, size, 'a', types)
    m = assign(m, x, 'a', types)
    expect(usesOf(chart, m, 'a').map((u) => u.dim.id)).toEqual(['x', 'size'])
  })

  it('adds, orders and removes columns in a variable with several', () => {
    let m = assign({}, label, 'name', types)
    expect(relation(m, label, 'a', types)).toBe('add')
    m = assign(m, label, 'a', types)
    expect(columnsOf(m, label)).toEqual(['name', 'a'])
    m = moveIn(m, label, 'a', -1, types)
    expect(columnsOf(m, label)).toEqual(['a', 'name'])
    expect(moveIn(m, label, 'a', -1, types)).toBe(m)
    m = unassign(m, label, 'a', types)
    expect(columnsOf(m, label)).toEqual(['name'])
    m = unassign(m, label, 'name', types)
    expect(m.label).toBeUndefined()
  })

  it('knows which required variables are still missing (minValues counts)', () => {
    expect(missingDims(chart, {}).map((d) => d.id)).toEqual(['x', 'steps'])
    let m = assign({}, x, 'a', types)
    m = assign(m, steps, 'name', types)
    expect(missingDims(chart, m).map((d) => d.id)).toEqual(['steps'])
  })

  it('changes how rows are combined without touching the other columns', () => {
    let m = assign({}, size, 'a', types)
    expect(aggsOf(m, size)).toEqual(['sum'])
    m = setAggregation(m, size, 'a', 'mean', types)
    expect(aggsOf(m, size)).toEqual(['mean'])
  })
})
