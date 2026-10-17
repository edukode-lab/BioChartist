import { describe, expect, it } from 'vitest'
import { hasRich, parseRich, plainText, setRichText } from './richText'

const simple = (s) => parseRich(s).map((p) => [p.text, p.italic ? 'i' : '', p.shift || ''].join('|'))

describe('parseRich', () => {
  it('reads italics, superscripts and subscripts', () => {
    expect(simple('Growth of *E. coli*')).toEqual(['Growth of ||', 'E. coli|i|'])
    expect(simple('Area (m^2)')).toEqual(['Area (m||', '2||sup', ')||'])
    expect(simple('Rate (s^-1)')).toEqual(['Rate (s||', '-1||sup', ')||'])
    expect(simple('10^{-3} M')).toEqual(['10||', '-3||sup', ' M||'])
    expect(simple('CO_2 and H_{2}O')).toEqual(['CO||', '2||sub', ' and H||', '2||sub', 'O||'])
  })
  it('leaves ordinary names alone', () => {
    expect(simple('dry_weight')).toEqual(['dry_weight||'])
    expect(simple('height_cm')).toEqual(['height_cm||'])
    expect(simple('5 * 3')).toEqual(['5 * 3||'])
    expect(simple('a^b')).toEqual(['a^b||'])
    expect(hasRich('Control')).toBe(false)
  })
  it('gives the plain reading', () => {
    expect(plainText('*E. coli* in CO_2 (m^2)')).toBe('E. coli in CO2 (m2)')
    expect(plainText('')).toBe('')
    expect(plainText(null)).toBe('')
  })
})

describe('setRichText', () => {
  const text = () => document.createElementNS('http://www.w3.org/2000/svg', 'text')
  it('writes plain text when there is no markup', () => {
    const t = text()
    setRichText(t, 'Control')
    expect(t.textContent).toBe('Control')
    expect(t.childElementCount).toBe(0)
  })
  it('writes tspans and restores the baseline after a superscript', () => {
    const t = text()
    setRichText(t, 'm^2 total')
    const spans = Array.from(t.children)
    expect(spans.map((s) => s.textContent)).toEqual(['m', '2', ' total'])
    expect(spans[1].getAttribute('dy')).toBe('-0.40em')
    expect(spans[1].getAttribute('font-size')).toBe('70%')
    expect(spans[2].getAttribute('dy')).toBe('0.40em')
  })
  it('marks italics', () => {
    const t = text()
    setRichText(t, '*Genus* sp.')
    expect(t.children[0].getAttribute('font-style')).toBe('italic')
    expect(t.children[1].getAttribute('font-style')).toBeNull()
  })
})
