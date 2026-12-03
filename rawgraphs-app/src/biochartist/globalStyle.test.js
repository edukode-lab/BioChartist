import { describe, expect, it } from 'vitest'
import { color as d3color } from 'd3'
import { applyGlobalStyle, barBaseline, darken, DEFAULT_STYLE, extendPalette, fadeColor, PALETTES, paletteColors, patternIdFor, PATTERNS, roundedEndPath, STYLE_PRESETS, strokeFor } from './globalStyle'

// the style most tests start from: the colours the chart picks itself (new figures start with the BioChartist palette)
const PLAIN = { ...DEFAULT_STYLE, palette: '' }

const NS = 'http://www.w3.org/2000/svg'

// A tiny "chart": one rect per colour, in the order given, plus a grey axis.
function chart(colors, { w = 400, h = 300 } = {}) {
  const container = document.createElement('div')
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', w)
  svg.setAttribute('height', h)
  colors.forEach((c, i) => {
    const r = document.createElementNS(NS, 'rect')
    r.setAttribute('style', `fill: ${c}`)
    r.setAttribute('data-i', i)
    svg.appendChild(r)
  })
  const axis = document.createElementNS(NS, 'line')
  axis.setAttribute('style', 'stroke: rgb(51, 51, 51)')
  svg.appendChild(axis)
  const label = document.createElementNS(NS, 'text')
  label.setAttribute('style', 'font-size: 10px')
  label.textContent = '38'
  svg.appendChild(label)
  container.appendChild(svg)
  document.body.appendChild(container)
  return { container, svg }
}

const rgb = (n) => `rgb(${n * 40 % 256}, ${(n * 90 + 30) % 256}, ${(n * 150 + 60) % 256})`
const fills = (svg) => Array.from(svg.querySelectorAll('rect[data-i]')).map((r) => r.style.fill)
// jsdom may keep a colour as written (#rrggbb) or serialise it as rgb()
const toRgb = (c) =>
  c.startsWith('#') ? `rgb(${[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(', ')})` : c
const okabe =PALETTES.find((p) => p.id === 'okabe').colors

describe('paletteColors', () => {
  it('returns fixed palettes as they are', () => {
    expect(paletteColors(PALETTES.find((p) => p.id === 'okabe'), 3)).toEqual(okabe)
  })
  it('samples continuous ramps once per category', () => {
    const c = paletteColors(PALETTES.find((p) => p.id === 'turbo'), 5)
    expect(c).toHaveLength(5)
    expect(new Set(c).size).toBe(5)
    c.forEach((x) => expect(x).toMatch(/^#[0-9a-f]{6}$/))
  })
  it('gives nothing for the chart default', () => {
    expect(paletteColors(PALETTES.find((p) => p.id === ''), 4)).toEqual([])
  })
})

describe('extendPalette', () => {
  it('keeps the palette and adds distinct shades', () => {
    const out = extendPalette(okabe, 20)
    expect(out.slice(0, okabe.length)).toEqual(okabe)
    expect(out).toHaveLength(20)
    expect(new Set(out).size).toBe(20)
  })
})

describe('applyGlobalStyle', () => {
  it('leaves the chart untouched with the default style', () => {
    const { container, svg } = chart([rgb(1), rgb(2)])
    const before = svg.outerHTML
    expect(applyGlobalStyle(container, { ...PLAIN })).toEqual({ palette: null })
    expect(svg.outerHTML).toBe(before)
  })

  it('new figures start with the sober BioChartist palette, not with the Spectral of the chart', () => {
    expect(DEFAULT_STYLE.palette).toBe('petroleo')
    const { container, svg } = chart([rgb(1), rgb(2), rgb(3)])
    const { palette } = applyGlobalStyle(container, { ...DEFAULT_STYLE })
    expect(palette.status).toBe('ok')
    const petrol = PALETTES.find((p) => p.id === 'petroleo').colors
    expect(fills(svg).map((c) => d3color(c).formatHex().toLowerCase())).toEqual(petrol.slice(0, 3).map((c) => c.toLowerCase()))
  })

  it('the palette of the chart itself is still one click away', () => {
    expect(PALETTES[0].id).toBe('')
    const { container, svg } = chart([rgb(1), rgb(2)])
    const before = svg.outerHTML
    expect(applyGlobalStyle(container, { ...DEFAULT_STYLE, palette: '' })).toEqual({ palette: null })
    expect(svg.outerHTML).toBe(before)
  })

  it('maps each data colour to the palette in order of appearance', () => {
    const { container, svg } = chart([rgb(1), rgb(2), rgb(1), rgb(3)])
    const { palette } = applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' })
    expect(palette.status).toBe('ok')
    expect(palette.categories).toBe(3)
    const f = fills(svg)
    expect(f[0]).toBe(f[2]) // same data colour → same new colour
    expect(new Set(f).size).toBe(3)
  })

  it('reverses the palette', () => {
    const a = chart([rgb(1), rgb(2)])
    const b = chart([rgb(1), rgb(2)])
    applyGlobalStyle(a.container, { ...PLAIN, palette: 'okabe' })
    applyGlobalStyle(b.container, { ...PLAIN, palette: 'okabe', paletteReverse: true })
    expect(fills(a.svg)[0]).not.toBe(fills(b.svg)[0])
  })

  it('does not recolour greys (axes)', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' })
    expect(svg.querySelector('line').style.stroke).toBe('rgb(51, 51, 51)')
  })

  it('extends the palette when there are more categories than colours', () => {
    const { container, svg } = chart(Array.from({ length: 12 }, (_, i) => rgb(i + 1)))
    const { palette } = applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' })
    expect(palette.status).toBe('extended')
    expect(new Set(fills(svg)).size).toBe(12)
  })

  it('leaves gradients alone', () => {
    const { container } = chart(Array.from({ length: 30 }, (_, i) => `rgb(${i * 8}, 100, 200)`))
    expect(applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' }).palette.status).toBe('continuous')
    const b = chart([rgb(1), rgb(2)])
    const options = { color: { scaleType: 'sequential' } }
    expect(applyGlobalStyle(b.container, { ...PLAIN, palette: 'okabe' }, options).palette.status).toBe('continuous')
  })

  it('uses the edited colours of a custom list', () => {
    const { container, svg } = chart([rgb(1), rgb(2)])
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe', customColors: ['#ff0000', '#00ff00'] })
    expect(fills(svg).map(toRgb)).toEqual(['rgb(255, 0, 0)', 'rgb(0, 255, 0)'])
  })

  it('adds title, subtitle and caption and grows the svg', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, title: 'T', subtitle: 'S', caption: 'C' })
    const texts = Array.from(svg.querySelectorAll(':scope > text')).map((t) => t.textContent)
    expect(texts).toEqual(expect.arrayContaining(['T', 'S', 'C']))
    expect(Number(svg.getAttribute('height'))).toBeGreaterThan(300)
    expect(svg.getAttribute('viewBox')).toBe(`0 0 400 ${svg.getAttribute('height')}`)
  })

  it('adds padding on every side and draws the border', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, padding: 10, borderShow: true, borderWidth: 2 })
    expect(svg.getAttribute('width')).toBe('420')
    expect(svg.getAttribute('height')).toBe('320')
    const border = svg.lastChild
    expect(border.getAttribute('stroke-width')).toBe('2')
    expect(border.getAttribute('fill')).toBe('none')
  })

  it('scales chart text and applies font and colour', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, fontScale: 150, fontFamily: 'Georgia, serif', textColor: '#000000' })
    const t = svg.querySelector('text')
    expect(t.style.fontSize).toBe('15px')
    expect(t.style.fontFamily).toContain('Georgia')
  })
})

describe('colours by category', () => {
  // the chart drew Control in blue, N in orange, P in grey (a category may be grey)
  const info = {
    field: 'treatment',
    items: [
      { name: 'Control', color: '#1f77b4' },
      { name: 'N', color: 'rgb(255, 127, 14)' },
      { name: 'P', color: '#7f7f7f' },
    ],
  }
  const drawn = () => chart(['rgb(31, 119, 180)', 'rgb(255, 127, 14)', 'rgb(127, 127, 127)', 'rgb(31, 119, 180)'])
  const okabeHex = okabe.map((c) => toRgb(c.toLowerCase()))

  it('gives the palette to categories in the chart order, greys included', () => {
    const { container, svg } = drawn()
    const { palette } = applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' }, {}, info)
    expect(fills(svg).map(toRgb)).toEqual([okabeHex[0], okabeHex[1], okabeHex[2], okabeHex[0]])
    expect(palette.items.map((i) => i.name)).toEqual(['Control', 'N', 'P'])
    expect(palette.items[2].default).toBe('#7f7f7f')
  })

  it('a colour chosen for one category wins over the palette', () => {
    const { container, svg } = drawn()
    const style = { ...PLAIN, palette: 'okabe', colorsByCategory: { Control: '#999999' } }
    const { palette } = applyGlobalStyle(container, style, {}, info)
    expect(fills(svg).map(toRgb)).toEqual(['rgb(153, 153, 153)', okabeHex[1], okabeHex[2], 'rgb(153, 153, 153)'])
    expect(palette.items[0]).toMatchObject({ name: 'Control', color: '#999999', custom: true })
  })

  it('works with the chart palette too: only the chosen category changes', () => {
    const { container, svg } = drawn()
    applyGlobalStyle(container, { ...PLAIN, colorsByCategory: { N: '#000000' } }, {}, info)
    expect(fills(svg).map(toRgb)).toEqual(['rgb(31, 119, 180)', 'rgb(0, 0, 0)', 'rgb(127, 127, 127)', 'rgb(31, 119, 180)'])
  })

  it('highlights one category and fades the others to a pale tint of their own colour', () => {
    const { container, svg } = drawn()
    const { palette } = applyGlobalStyle(container, { ...PLAIN, palette: 'okabe', highlight: 'N' }, {}, info)
    const f = fills(svg).map(toRgb)
    expect(f[1]).toBe(okabeHex[1]) // N keeps its colour
    expect(f[0]).toBe(toRgb(fadeColor(okabe[0])))
    expect(f[2]).toBe(toRgb(fadeColor(okabe[2])))
    // the colour list keeps showing the real colours, so each can still be edited
    expect(palette.items.map((i) => toRgb(i.color.toLowerCase()))).toEqual(okabeHex.slice(0, 3))
  })

  it('fades the others to grey when asked, and ignores a highlight that is no category', () => {
    const { container, svg } = drawn()
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe', highlight: 'Control', highlightRest: 'grey' }, {}, info)
    expect(fills(svg).map(toRgb)).toEqual([okabeHex[0], 'rgb(211, 216, 224)', 'rgb(211, 216, 224)', okabeHex[0]])
    const other = drawn()
    applyGlobalStyle(other.container, { ...PLAIN, palette: 'okabe', highlight: 'Gone' }, {}, info)
    expect(fills(other.svg).map(toRgb)).toEqual([okabeHex[0], okabeHex[1], okabeHex[2], okabeHex[0]])
  })

  it('a highlight alone (no palette) fades the chart colours', () => {
    const { container, svg } = drawn()
    applyGlobalStyle(container, { ...PLAIN, highlight: 'Control', highlightRest: 'grey' }, {}, info)
    expect(fills(svg).map(toRgb)).toEqual(['rgb(31, 119, 180)', 'rgb(211, 216, 224)', 'rgb(211, 216, 224)', 'rgb(31, 119, 180)'])
  })

  it('leaves derived shades that are no category as they are', () => {
    const { container, svg } = chart(['rgb(31, 119, 180)', 'rgb(200, 30, 90)'])
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe' }, {}, info)
    expect(fills(svg).map(toRgb)[1]).toBe('rgb(200, 30, 90)')
  })

  it('sets the fill opacity of data shapes only', () => {
    const { container, svg } = drawn()
    applyGlobalStyle(container, { ...PLAIN, fillOpacity: 60 }, {}, info)
    Array.from(svg.querySelectorAll('rect[data-i]')).forEach((r) => expect(r.style.fillOpacity).toBe('0.6'))
    expect(svg.querySelector('line').style.fillOpacity).toBe('')
  })

  it('an empty choice list counts as default', () => {
    const { container } = drawn()
    expect(applyGlobalStyle(container, { ...PLAIN, colorsByCategory: {} }, {}, info)).toEqual({ palette: null })
  })
})

describe('texts in the figure', () => {
  it('renames chart texts without touching others', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, labels: { 38: 'Treinta y ocho', other: 'x' } })
    expect(svg.querySelector('text').textContent).toBe('Treinta y ocho')
  })
  it('applies markup to renamed texts and titles', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, labels: { 38: 'm^2' }, title: '*E. coli*' })
    expect(svg.querySelector('g text').children).toHaveLength(2)
    const title = Array.from(svg.querySelectorAll(':scope > text')).find((t) => t.textContent === 'E. coli')
    expect(title.firstChild.getAttribute('font-style')).toBe('italic')
  })
  it('adds a panel letter and makes room for it', () => {
    const { container, svg } = chart([rgb(1)])
    applyGlobalStyle(container, { ...PLAIN, panelLabel: 'B', panelLabelSize: 30 })
    const letter = Array.from(svg.querySelectorAll(':scope > text')).find((t) => t.textContent === 'B')
    expect(letter.getAttribute('font-weight')).toBe('700')
    expect(Number(svg.getAttribute('height'))).toBeGreaterThan(300 + 30)
  })
})

describe('shapes and numbers', () => {
  it('outlines data shapes only', () => {
    const { container, svg } = chart([rgb(1), rgb(2)])
    applyGlobalStyle(container, { ...PLAIN, shapeStroke: 1.5, shapeStrokeColor: '#ffffff' })
    Array.from(svg.querySelectorAll('rect[data-i]')).forEach((r) => expect(r.style.strokeWidth).toBe('1.5'))
    expect(svg.querySelector('line').style.strokeWidth).toBe('')
  })
  it('fills categories with patterns, the first one plain', () => {
    const { container, svg } = chart([rgb(1), rgb(2), rgb(3)])
    applyGlobalStyle(container, { ...PLAIN, patterns: true })
    const f = fills(svg)
    expect(f[0]).not.toMatch(/url/)
    expect(f[1]).toMatch(/^url\("?#ig-pattern-diagUp-[0-9a-f]{6}"?\)$/)
    expect(svg.querySelectorAll('defs pattern')).toHaveLength(2)
  })
  it('uses the pattern chosen for a category, by its name', () => {
    const { container, svg } = chart([rgb(1), rgb(2), rgb(3)])
    const names = ['A', 'B', 'C']
    applyGlobalStyle(container, { ...PLAIN, patterns: true, patternsByCategory: { A: 'dots', B: 'none' } }, {}, { field: 'g', items: names.map((name, i) => ({ name, color: rgb(i + 1) })) })
    const f = fills(svg)
    expect(f[0]).toMatch(/url/) // A was plain by default: now dotted
    expect(f[1]).not.toMatch(/url/) // B turned plain
    expect(f[2]).toMatch(/url/)
    expect(svg.querySelector('defs pattern circle')).toBeTruthy()
  })
  it('knows a pattern for every category, repeating after the last', () => {
    expect(patternIdFor({}, 'x', 0)).toBe('none')
    expect(patternIdFor({}, 'x', 1)).toBe('diagUp')
    expect(patternIdFor({}, 'x', PATTERNS.length)).toBe('none')
    expect(patternIdFor({ patternsByCategory: { x: 'grid' } }, 'x', 0)).toBe('grid')
    expect(patternIdFor({ patternsByCategory: { x: 'nonsense' } }, 'x', 1)).toBe('diagUp')
  })
  it('writes numbers with a decimal comma', () => {
    const { container, svg } = chart([rgb(1)])
    svg.querySelector('text').textContent = '35.375'
    applyGlobalStyle(container, { ...PLAIN, decimalMark: 'comma' })
    expect(svg.querySelector('g text').textContent).toBe('35,375')
  })
})

describe('bars with a rounded end', () => {
  // three bars on a common baseline at y = 200, the last one with a segment stacked on it
  function bars() {
    const { container, svg } = chart([])
    ;[
      [10, 100, 100, 'rgb(200, 30, 30)'],
      [40, 50, 150, 'rgb(30, 30, 200)'],
      [70, 120, 80, 'rgb(30, 160, 60)'],
      [70, 60, 60, 'rgb(200, 150, 30)'],
    ].forEach(([x, y, h, c]) => {
      const r = document.createElementNS(NS, 'rect')
      Object.entries({ x, y, width: 20, height: h, class: 'ig-bar-mark', style: `fill: ${c}` }).forEach(([k, v]) => r.setAttribute(k, v))
      svg.appendChild(r)
    })
    return { container, svg }
  }
  it('finds the side the bars grow from', () => {
    const b = (x, y, w, h) => ({ x, y, w, h, x2: x + w, y2: y + h })
    expect(barBaseline([b(0, 10, 5, 90), b(10, 40, 5, 60), b(20, 70, 5, 30)])).toBe('bottom')
    expect(barBaseline([b(0, 0, 50, 5), b(0, 10, 80, 5), b(0, 20, 20, 5)])).toBe('left')
    // boxes of a box plot share no edge
    expect(barBaseline([b(0, 10, 5, 50), b(10, 30, 5, 20), b(20, 5, 5, 70)])).toBeNull()
    // stacked bars: only the lowest segments touch the baseline, the rest sit on another segment
    const stack = [b(0, 80, 5, 20), b(0, 50, 5, 30), b(0, 10, 5, 40), b(10, 90, 5, 10), b(10, 60, 5, 30), b(10, 45, 5, 15)]
    expect(barBaseline(stack)).toBe('bottom')
    // the cells of a heatmap all have the same size
    const grid = [0, 10, 20].flatMap((x) => [0, 10, 20].map((y) => b(x, y, 10, 10)))
    expect(barBaseline(grid)).toBeNull()
  })
  it('rounds only the free end; a segment with another stacked on it stays square', () => {
    const { container, svg } = bars()
    applyGlobalStyle(container, { ...PLAIN, barRadius: 6, barCorners: 'end' })
    const paths = svg.querySelectorAll('path.ig-bar')
    expect(paths).toHaveLength(3)
    expect(paths[0].getAttribute('d')).toBe(roundedEndPath({ x: 10, y: 100, w: 20, h: 100 }, 'top', 6))
    const square = svg.querySelector('rect[y="120"]')
    expect(square).not.toBeNull()
    expect(square.getAttribute('rx')).toBeNull()
  })
  it('rounds all four corners of rectangles no chart marked as bars (tiles, cells)', () => {
    const { container, svg } = bars()
    svg.querySelectorAll('rect[style]').forEach((r) => r.removeAttribute('class'))
    applyGlobalStyle(container, { ...PLAIN, barRadius: 6, barCorners: 'end' })
    expect(svg.querySelectorAll('path.ig-bar')).toHaveLength(0)
    svg.querySelectorAll('rect[style]').forEach((r) => expect(r.getAttribute('rx')).toBe('6'))
  })
  it('rounds all four corners of rectangles no chart marked as bars (tiles, cells)', () => {
    const { container, svg } = bars()
    svg.querySelectorAll('rect[style]').forEach((r) => r.removeAttribute('class'))
    applyGlobalStyle(container, { ...PLAIN, barRadius: 6, barCorners: 'end' })
    expect(svg.querySelectorAll('path.ig-bar')).toHaveLength(0)
    svg.querySelectorAll('rect[style]').forEach((r) => expect(r.getAttribute('rx')).toBe('6'))
  })
  it('rounds all four corners by default', () => {
    const { container, svg } = bars()
    applyGlobalStyle(container, { ...PLAIN, barRadius: 6 })
    expect(svg.querySelectorAll('path.ig-bar')).toHaveLength(0)
    svg.querySelectorAll('rect[style]').forEach((r) => expect(r.getAttribute('rx')).toBe('6'))
  })
})

describe('outline in the colour of each shape', () => {
  it('uses the colour the palette gives each shape', () => {
    const { container, svg } = chart([rgb(1), rgb(2)])
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe', shapeStroke: 1.5, shapeStrokeMatch: true })
    Array.from(svg.querySelectorAll('rect[data-i]')).forEach((r, i) => expect(toRgb(r.style.stroke)).toBe(toRgb(okabe[i])))
  })
  it('recolours labels painted in their series colour, without opacity or outline', () => {
    const { container, svg } = chart([rgb(1)])
    const t = document.createElementNS(NS, 'text')
    t.setAttribute('class', 'ig-colored')
    t.setAttribute('style', `fill: ${rgb(1)}`)
    t.textContent = 'Serie'
    svg.appendChild(t)
    applyGlobalStyle(container, { ...PLAIN, palette: 'okabe', fillOpacity: 40, shapeStroke: 2 })
    expect(toRgb(t.style.fill)).toBe(toRgb(okabe[0]))
    expect(t.style.fillOpacity).toBe('')
    expect(t.style.stroke).toBe('')
  })
})

describe('darker outlines', () => {
  it('darkens a colour by a share of its lightness, keeping the hue', () => {
    expect(darken('#A5B4FC', 0)).toBe('#a5b4fc')
    const d = darken('#A5B4FC', 30)
    const [r0, g0, b0] = [0xa5, 0xb4, 0xfc]
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(d.slice(i, i + 2), 16))
    expect(r + g + b).toBeLessThan(r0 + g0 + b0)
    expect(b).toBeGreaterThan(r) // still bluish
    // a deeper tone, not a neon one: the pastel's saturation stays moderate
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(150)
  })
  it('outlines each shape in a darker tone of its palette colour', () => {
    const { container, svg } = chart([rgb(1), rgb(2)])
    applyGlobalStyle(container, { ...PLAIN, palette: 'pastel', fillOpacity: 45, shapeStroke: 1.5, shapeStrokeMatch: true, shapeStrokeDarken: 30 })
    Array.from(svg.querySelectorAll('rect[data-i]')).forEach((r, i) => {
      expect(toRgb(r.style.fill)).toBe(toRgb(PALETTES.find((p) => p.id === 'pastel').colors[i]))
      expect(toRgb(r.style.stroke)).toBe(toRgb(darken(PALETTES.find((p) => p.id === 'pastel').colors[i], 30)))
    })
  })
})

describe('box plot lines', () => {
  function box() {
    const { container, svg } = chart([])
    const g = document.createElementNS(NS, 'g')
    const rect = document.createElementNS(NS, 'rect')
    rect.setAttribute('style', 'fill: rgb(200, 30, 30)')
    const whisker = document.createElementNS(NS, 'line')
    whisker.setAttribute('class', 'ig-whisker')
    const median = document.createElementNS(NS, 'line')
    median.setAttribute('class', 'ig-median')
    median.setAttribute('stroke', '#ffffff')
    ;[whisker, rect, median].forEach((n) => g.appendChild(n))
    svg.appendChild(g)
    return { container, whisker, median }
  }
  it('whiskers take the outline width and the median is thicker than it', () => {
    const { container, whisker, median } = box()
    applyGlobalStyle(container, { ...PLAIN, shapeStroke: 2 })
    expect(whisker.style.strokeWidth).toBe('2')
    expect(parseFloat(median.style.strokeWidth)).toBeCloseTo(3.4)
  })
  it('leaves the whiskers alone without an outline', () => {
    const { container, whisker } = box()
    applyGlobalStyle(container, { ...PLAIN, barRadius: 4 })
    expect(whisker.style.strokeWidth).toBe('')
  })
})

describe('numbers written on the parts of a bar', () => {
  function part(fill) {
    const { container, svg } = chart([])
    const g = document.createElementNS(NS, 'g')
    const r = document.createElementNS(NS, 'rect')
    r.setAttribute('style', `fill: ${fill}`)
    r.setAttribute('data-seg', 'sg0')
    g.appendChild(r)
    svg.appendChild(g)
    const t = document.createElementNS(NS, 'text')
    t.setAttribute('class', 'ig-label ig-onfill')
    t.setAttribute('data-seg', 'sg0')
    t.textContent = '12'
    svg.appendChild(t)
    return { container, text: t }
  }
  it('are white on a dark fill and dark on a light one', () => {
    const dark = part('rgb(49, 46, 129)')
    applyGlobalStyle(dark.container, { ...PLAIN, barRadius: 1 })
    expect(d3color(dark.text.style.fill).formatHex()).toBe('#ffffff')
    const light = part('rgb(254, 243, 199)')
    applyGlobalStyle(light.container, { ...PLAIN, barRadius: 1 })
    expect(d3color(light.text.style.fill).formatHex()).toBe('#1b1f27')
  })
  it('turn dark when a dark fill becomes translucent', () => {
    const { container, text } = part('rgb(49, 46, 129)')
    applyGlobalStyle(container, { ...PLAIN, fillOpacity: 20 })
    expect(d3color(text.style.fill).formatHex()).toBe('#1b1f27')
  })
})

describe('outline default per chart', () => {
  it('bubbles get 0.5 px unless the style sets a width, other charts none', () => {
    expect(strokeFor(DEFAULT_STYLE, 'rawgraphs.bubblechart')).toBe(0.5)
    expect(strokeFor({ shapeStroke: 1.5 }, 'rawgraphs.bubblechart')).toBe(1.5)
    expect(strokeFor({ shapeStroke: 0 }, 'rawgraphs.bubblechart')).toBe(0)
    expect(strokeFor(DEFAULT_STYLE, 'rawgraphs.barchart')).toBe(0)
    STYLE_PRESETS.filter((p) => !p.style.shapeStroke).forEach((p) => expect(strokeFor({ ...PLAIN, ...p.style }, 'rawgraphs.bubblechart')).toBe(0.5))
  })
})

describe('dark backgrounds', () => {
  it('flows are blended with screen, black bars take the text colour, white halos the background', () => {
    const container = document.createElement('div')
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', 300)
    svg.setAttribute('height', 200)
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.style.mixBlendMode = 'multiply'
    const bar = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    bar.setAttribute('fill', 'black')
    bar.setAttribute('width', 5)
    bar.setAttribute('height', 50)
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    txt.setAttribute('stroke', '#ffffff')
    txt.textContent = 'node'
    svg.append(g, bar, txt)
    container.appendChild(svg)
    document.body.appendChild(container)
    applyGlobalStyle(container, { ...PLAIN, background: '#0f172a', textColor: '#e2e8f0' })
    expect(g.style.mixBlendMode).toBe('screen')
    expect(d3color(bar.style.fill).formatHex()).toBe('#e2e8f0')
    expect(d3color(txt.style.stroke).formatHex()).toBe('#0f172a')
  })
})
