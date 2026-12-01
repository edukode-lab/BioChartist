import { describe, expect, it } from 'vitest'
import { applyGlobalStyle, DEFAULT_STYLE, PALETTES, STYLE_PRESETS } from './globalStyle'
import { translate } from './i18n'
import { isActiveTheme, themeResult } from '../components/Inspector/ThemeCards'

const NS = 'http://www.w3.org/2000/svg'

function chart() {
  const container = document.createElement('div')
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', 300)
  svg.setAttribute('height', 200)
  ;['rgb(200, 30, 30)', 'rgb(30, 30, 200)'].forEach((c) => {
    const r = document.createElementNS(NS, 'rect')
    r.setAttribute('style', `fill: ${c}`)
    svg.appendChild(r)
  })
  const grey = document.createElementNS(NS, 'rect')
  grey.setAttribute('style', 'fill: rgb(120, 120, 120)')
  svg.appendChild(grey)
  container.appendChild(svg)
  document.body.appendChild(container)
  return { container, svg }
}

describe('themes', () => {
  it.each(STYLE_PRESETS.map((p) => p.id))('%s uses a known palette and has names in both languages', (id) => {
    const p = STYLE_PRESETS.find((x) => x.id === id)
    expect(PALETTES.some((x) => x.id === p.style.palette)).toBe(true)
    Object.keys(p.style).forEach((k) => expect(k in DEFAULT_STYLE).toBe(true))
    ;['es', 'en'].forEach((lang) => {
      ;['preset.' + id, 'preset.' + id + '.d', 'paln.' + p.style.palette].forEach((key) => expect(translate(lang, key)).not.toBe(key))
    })
  })

  it('applying a theme keeps the user content and is then recognised as active', () => {
    const prev = { ...DEFAULT_STYLE, title: 'Mi figura', labelOffsets: { 'A#1': { dx: 1, dy: 2 } } }
    const modern = STYLE_PRESETS.find((p) => p.id === 'modern')
    const next = themeResult(prev, modern)
    expect(next.title).toBe('Mi figura')
    expect(next.labelOffsets).toEqual(prev.labelOffsets)
    expect(isActiveTheme(next, modern)).toBe(true)
    expect(isActiveTheme(next, STYLE_PRESETS.find((p) => p.id === 'midnight'))).toBe(false)
  })

  it('a dark background and rounded corners reach the drawing', () => {
    const { container, svg } = chart()
    applyGlobalStyle(container, { ...DEFAULT_STYLE, palette: '', background: '#0f172a', barRadius: 6 })
    const rects = Array.from(svg.querySelectorAll('rect'))
    expect(rects.filter((r) => r.getAttribute('rx') === '6')).toHaveLength(2) // coloured only, not the grey one
    const bg = rects.find((r) => r.parentNode === svg) // drawn first, under the chart
    expect(bg.getAttribute('fill')).toBe('#0f172a')
    expect(bg.getAttribute('rx')).toBeNull()
  })
})
