import { describe, expect, it } from 'vitest'
import { candidateRows, columnStats, countBy, defaultLabelColumns, groupColumn, labelText, mappedColumns, rowsOfPoints, showValue } from './pointRows'

const rows = [
  { id: 'S-001', species: 'A', length: 10.5, mass: 8.1 },
  { id: 'S-002', species: 'A', length: 11.2, mass: 8.9 },
  { id: 'S-003', species: 'B', length: 12.9, mass: 11 },
  { id: 'S-004', species: 'B', length: 12.9, mass: 11 }, // the same measures as the one before
]
const types = { id: 'string', species: 'string', length: 'number', mass: 'number' }
const mapping = { x: { value: ['length'] }, y: { value: ['mass'] }, color: { value: ['species'] } }

describe('which row a point is', () => {
  it('lists the columns of the chart variables that take one column', () => {
    expect(mappedColumns(mapping)).toEqual([
      { dim: 'x', column: 'length' },
      { dim: 'y', column: 'mass' },
      { dim: 'color', column: 'species' },
    ])
    expect(mappedColumns({ x: { value: ['a', 'b'] }, y: { value: [] }, z: null })).toEqual([])
  })

  it('finds the row whose values the point carries', () => {
    expect(candidateRows({ x: 11.2, y: 8.9, color: 'A' }, rows, mapping)).toEqual([1])
    expect(candidateRows({ x: 99, y: 8.9, color: 'A' }, rows, mapping)).toEqual([])
  })

  it('holds numbers and texts alike, and only compares what the point carries', () => {
    expect(candidateRows({ x: '10.5', y: 8.1 }, rows, mapping)).toEqual([0])
    expect(candidateRows({ color: 'B' }, rows, mapping)).toEqual([2, 3])
    // a point that is a mean or a count has no value to compare
    expect(candidateRows({ size: 3 }, rows, mapping)).toEqual([])
    expect(candidateRows(null, rows, mapping)).toEqual([])
  })

  it('gives identical points a row each, in order, and says it could be another', () => {
    const points = [
      { x: 12.9, y: 11, color: 'B' },
      { x: 12.9, y: 11, color: 'B' },
      { x: 10.5, y: 8.1, color: 'A' },
      { x: 1, y: 1, color: 'A' },
    ]
    expect(rowsOfPoints(points, rows, mapping)).toEqual([
      { index: 2, ambiguous: true },
      { index: 3, ambiguous: true },
      { index: 0, ambiguous: false },
      null,
    ])
  })

  it('compares dates by their time', () => {
    const dated = [{ when: new Date('2024-03-12') }, { when: new Date('2024-03-13') }]
    expect(candidateRows({ x: new Date('2024-03-13') }, dated, { x: { value: ['when'] } })).toEqual([1])
  })
})

describe('summary of several points', () => {
  it('counts, averages and ranges a numeric column over the chosen rows', () => {
    expect(columnStats(rows, [0, 1, 2], 'length')).toEqual({ n: 3, mean: (10.5 + 11.2 + 12.9) / 3, min: 10.5, max: 12.9 })
    expect(columnStats(rows, [0, 1], 'species')).toBeNull()
  })

  it('counts the rows of each group, the biggest first', () => {
    expect(countBy(rows, [0, 1, 2, 3, 3], 'species')).toEqual([['B', 3], ['A', 2]])
  })

  it('splits the points by the colour, else the group, never by a number', () => {
    expect(groupColumn(mapping, types)).toBe('species')
    expect(groupColumn({ x: { value: ['length'] }, y: { value: ['mass'] } }, types)).toBeNull()
    expect(groupColumn({ x: { value: ['length'] }, group: { value: ['id'] } }, types)).toBe('id')
  })
})

describe('writing a value or a label', () => {
  it('shows values for people', () => {
    expect(showValue(15.123456789)).toBe(15.1235 + '')
    expect(showValue(3)).toBe('3')
    expect(showValue(new Date('2024-03-12T00:00:00Z'))).toBe('2024-03-12')
    expect(showValue('')).toBe('–')
    expect(showValue(null)).toBe('–')
  })

  it('joins the chosen columns of a row', () => {
    expect(labelText(rows[0], ['id', 'length', 'mass'])).toBe('S-001 · 10.5 · 8.1')
  })

  it('suggests the label column of the chart, else the first text column', () => {
    expect(defaultLabelColumns({ label: { value: ['species'] } }, types)).toEqual(['species'])
    expect(defaultLabelColumns({}, types)).toEqual(['id'])
    expect(defaultLabelColumns({}, { n: 'number' })).toEqual(['n'])
    expect(defaultLabelColumns({}, {})).toEqual([])
  })
})
