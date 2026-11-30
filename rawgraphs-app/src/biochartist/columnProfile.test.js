import { describe, expect, it } from 'vitest'
import { profileColumns } from './columnProfile'

const rows = (name, values) => values.map((v) => ({ [name]: v }))
const profile = (name, values) => profileColumns(rows(name, values), { [name]: { type: 'number' } })[name]

describe('small whole numbers', () => {
  const small = [1, 2, 3, 1, 2, 3, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  it('are codes when the column name says nothing', () => {
    expect(profile('group', small).codeLike).toBe(true)
  })
  it('are measurements when the name counts something', () => {
    expect(profile('Seasons', small).codeLike).toBe(false)
    expect(profile('Episodes', small).codeLike).toBe(false)
    expect(profile('Número de hijos', small).codeLike).toBe(false)
  })
  it('names that only contain those letters do not count', () => {
    expect(profile('percentage class', small).codeLike).toBe(true)
  })
})
