import { beforeEach, describe, expect, it } from 'vitest'
import { hexToHsv, hsvToHex, loadRecent, normalizeHex, pushRecent } from './color'

describe('normalizeHex', () => {
  it('accepts short and long forms, with or without #', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc')
    expect(normalizeHex('56B4E9')).toBe('#56b4e9')
    expect(normalizeHex(' #009e73 ')).toBe('#009e73')
  })
  it('rejects anything else', () => {
    expect(normalizeHex('red')).toBeNull()
    expect(normalizeHex('#12345')).toBeNull()
    expect(normalizeHex('')).toBeNull()
    expect(normalizeHex(null)).toBeNull()
  })
})

describe('hex <-> hsv', () => {
  it('round-trips palette colours', () => {
    ;['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00', '#cc79a7', '#999999', '#000000', '#ffffff'].forEach((c) => {
      expect(hsvToHex(hexToHsv(c))).toBe(c)
    })
  })
  it('knows the primaries', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 })
    expect(hsvToHex({ h: 120, s: 1, v: 1 })).toBe('#00ff00')
    expect(hsvToHex({ h: 240, s: 1, v: 1 })).toBe('#0000ff')
  })
  it('clamps out-of-range values', () => {
    expect(hsvToHex({ h: 360, s: 2, v: -1 })).toBe('#000000')
    expect(hsvToHex({ h: -120, s: 1, v: 1 })).toBe('#0000ff')
  })
})

describe('recent colours', () => {
  beforeEach(() => window.localStorage.clear())
  it('keeps the newest first, without duplicates, at most 8', () => {
    ;['#111111', '#222222', '#111111'].forEach(pushRecent)
    expect(loadRecent()).toEqual(['#111111', '#222222'])
    for (let i = 0; i < 10; i++) pushRecent('#00000' + i)
    expect(loadRecent()).toHaveLength(8)
    expect(loadRecent()[0]).toBe('#000009')
  })
  it('ignores invalid colours and broken storage', () => {
    pushRecent('nope')
    expect(loadRecent()).toEqual([])
    window.localStorage.setItem('ig-recent-colors', '{bad')
    expect(loadRecent()).toEqual([])
  })
})
