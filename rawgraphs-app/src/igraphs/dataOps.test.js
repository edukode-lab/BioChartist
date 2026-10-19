import { describe, expect, it } from 'vitest'
import { addRow, duplicateRows, findMatches, insertColumn, replaceInText } from './dataOps'

const rows = [
  { id: 1, group: 'Control', note: 'ok' },
  { id: 2, group: 'control ', note: 'a.b' },
  { id: 3, group: 'N', note: 'CONTROL run' },
]
const types = { id: 'number', group: 'string', note: 'string' }

describe('insertColumn', () => {
  it('puts the new column where asked, keeping the order of the others', () => {
    const a = insertColumn(rows, types, 'x', 1)
    expect(Object.keys(a.types)).toEqual(['id', 'x', 'group', 'note'])
    expect(Object.keys(a.rows[0])).toEqual(['id', 'x', 'group', 'note'])
    expect(a.rows[0].x).toBe('')
    expect(a.types.x).toBe('string')
    expect(Object.keys(insertColumn(rows, types, 'x', 99).types).pop()).toBe('x')
    expect(Object.keys(insertColumn(rows, types, 'x', 0).types)[0]).toBe('x')
  })
  it('does not reuse a name', () => {
    expect(insertColumn(rows, types, 'group', 0).name).toBe('group 2')
  })
})

describe('rows', () => {
  it('inserts a row at a position', () => {
    const next = addRow(rows, ['id', 'group', 'note'], 1)
    expect(next).toHaveLength(4)
    expect(next[1]).toEqual({ id: '', group: '', note: '' })
    expect(next[2]).toBe(rows[1])
  })
  it('duplicates rows right below, as copies', () => {
    const next = duplicateRows(rows, [0, 2])
    expect(next.map((r) => r.id)).toEqual([1, 1, 2, 3, 3])
    expect(next[1]).not.toBe(next[0])
    expect(next[1]).toEqual(next[0])
  })
})

describe('find and replace', () => {
  const cols = ['id', 'group', 'note']
  it('finds ignoring case by default, in reading order', () => {
    expect(findMatches(rows, cols, 'control')).toEqual([
      { r: 0, col: 'group' },
      { r: 1, col: 'group' },
      { r: 2, col: 'note' },
    ])
  })
  it('match case and whole cell narrow it down', () => {
    expect(findMatches(rows, cols, 'control', { matchCase: true })).toEqual([{ r: 1, col: 'group' }])
    expect(findMatches(rows, cols, 'control', { wholeCell: true })).toEqual([{ r: 0, col: 'group' }])
  })
  it('searches only the given columns and numbers as text', () => {
    expect(findMatches(rows, ['id'], '2')).toEqual([{ r: 1, col: 'id' }])
    expect(findMatches(rows, ['group'], 'run')).toEqual([])
    expect(findMatches(rows, cols, '')).toEqual([])
  })
  it('replaces every occurrence, treating the text literally', () => {
    expect(replaceInText('a.b a.b', 'a.b', 'x')).toBe('x x')
    expect(replaceInText('axb', 'a.b', 'y')).toBe('axb')
    expect(replaceInText('CONTROL run', 'control', 'ctl')).toBe('ctl run')
    expect(replaceInText('CONTROL run', 'control', 'ctl', { matchCase: true })).toBe('CONTROL run')
    expect(replaceInText('Control', 'control', 'Ctl', { wholeCell: true })).toBe('Ctl')
    expect(replaceInText('Control 2', 'control', 'Ctl', { wholeCell: true })).toBe('Control 2')
    expect(replaceInText('a $& b', '$&', '$1')).toBe('a $1 b')
  })
})
