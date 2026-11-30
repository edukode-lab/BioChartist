import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_STYLE } from './globalStyle'
import {
  applyTheme,
  copiedStyle,
  copyStyle,
  deleteTheme,
  exportThemes,
  importThemes,
  loadThemes,
  saveTheme,
  themeStyle,
  uniqueName,
} from './themes'

const styled = { ...DEFAULT_STYLE, palette: 'okabe', fontFamily: 'Georgia, serif', title: 'Figure 1', labels: { a: 'b' }, panelLabel: 'A' }

beforeEach(() => window.localStorage.clear())

describe('theme contents', () => {
  it('keeps the look and leaves the content out', () => {
    const th = themeStyle({ ...styled, unknownKey: 1 })
    expect(th.palette).toBe('okabe')
    expect(th.fontFamily).toBe('Georgia, serif')
    expect(th).not.toHaveProperty('title')
    expect(th).not.toHaveProperty('labels')
    expect(th).not.toHaveProperty('panelLabel')
    expect(th).not.toHaveProperty('unknownKey')
  })
  it('applying a theme keeps the current content', () => {
    const current = { ...DEFAULT_STYLE, title: 'Mine', palette: 'npg', categoryOrder: { t: ['x'] } }
    const next = applyTheme(current, themeStyle(styled))
    expect(next.title).toBe('Mine')
    expect(next.categoryOrder).toEqual({ t: ['x'] })
    expect(next.palette).toBe('okabe')
  })
})

describe('saved themes', () => {
  it('saves, lists and deletes', () => {
    saveTheme('Tesis', styled)
    const list = saveTheme('Tesis', styled)
    expect(list.map((t) => t.name)).toEqual(['Tesis', 'Tesis (2)'])
    expect(deleteTheme(list[0].id).map((t) => t.name)).toEqual(['Tesis (2)'])
  })
  it('survives broken storage', () => {
    window.localStorage.setItem('ig-themes', '{oops')
    expect(loadThemes()).toEqual([])
    window.localStorage.setItem('ig-themes', JSON.stringify([{ name: 1 }, null, { name: 'ok', style: {} }]))
    expect(loadThemes().map((t) => t.name)).toEqual(['ok'])
  })
  it('names blank themes', () => {
    expect(uniqueName('  ', [])).toBe('Tema')
  })
})

describe('themes file', () => {
  it('round-trips through export and import', () => {
    const text = exportThemes(saveTheme('Paper', styled))
    window.localStorage.clear()
    const { list, added } = importThemes(text)
    expect(added).toBe(1)
    expect(list[0].name).toBe('Paper')
    expect(list[0].style.palette).toBe('okabe')
  })
  it('rejects other files', () => {
    expect(() => importThemes('{"a":1}')).toThrow()
    expect(() => importThemes('not json')).toThrow()
  })
})

describe('style clipboard', () => {
  it('copies only the look', () => {
    expect(copiedStyle()).toBeNull()
    copyStyle(styled)
    expect(copiedStyle().palette).toBe('okabe')
    expect(copiedStyle()).not.toHaveProperty('title')
  })
})
