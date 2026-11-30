import { describe, expect, it } from 'vitest'
import { fontFaceCss, usesFont } from './embedFonts'

const NS = 'http://www.w3.org/2000/svg'

function svgWith(family, how = 'attr') {
  const svg = document.createElementNS(NS, 'svg')
  const t = document.createElementNS(NS, 'text')
  if (how === 'attr') t.setAttribute('font-family', family)
  else t.style.fontFamily = family
  svg.appendChild(t)
  return svg
}

describe('usesFont', () => {
  it('finds the family in attributes and styles', () => {
    expect(usesFont(svgWith('Inter, sans-serif'), 'Inter')).toBe(true)
    expect(usesFont(svgWith('"Inter", sans-serif', 'style'), 'Inter')).toBe(true)
  })
  it('does not mistake other families for it', () => {
    expect(usesFont(svgWith('Arial, sans-serif'), 'Inter')).toBe(false)
    expect(usesFont(svgWith('Interstate'), 'Inter')).toBe(false)
  })
})

describe('fontFaceCss', () => {
  it('writes one inlined face per weight', () => {
    const css = fontFaceCss('Inter', [[400, 'AAA'], [700, 'BBB']])
    expect(css.match(/@font-face/g)).toHaveLength(2)
    expect(css).toContain("font-weight:700;src:url(data:font/woff2;base64,BBB) format('woff2')")
  })
})
