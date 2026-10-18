// Chart-independent styling layer. It is applied to the rendered SVG after any
// chart draws itself, so every chart (current and future) gets the same
// customisation without touching its render code. Because the export reads the
// SVG from the DOM, everything here also ends up in SVG/PNG/JPG exports.

import { color as d3color, interpolateSpectral, interpolateTurbo, quantize, rgb, schemeCategory10 } from 'd3'
import { setRichText } from './richText'
import { applyAxesStyle, formatNumberText } from './axesStyle'
import { placeLegend } from './legendPlace'
import { hideOverlappingTexts } from './labelFit'

export const FONT_OPTIONS = [
  { value: '', label: '' },
  { value: 'Inter, sans-serif', label: 'Inter' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: '"Helvetica Neue", Helvetica, sans-serif', label: 'Helvetica' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
  { value: '"IBM Plex Mono", Menlo, Consolas, monospace', label: 'Monospace', mono: true },
]

// names shown to the user are in i18n: palette.<id> and preset.<id>.
// group: how the panel lists them (safe = distinguishable with colour blindness)
export const PALETTE_GROUPS = ['safe', 'journals', 'modern', 'general', 'sequential']
export const PALETTES = [
  { id: '', colors: [] },
  { id: 'okabe', group: 'safe', colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#999999'] },
  // Paul Tol "bright", designed to stay distinct with colour blindness
  { id: 'tolBright', group: 'safe', colors: ['#4477AA', '#EE6677', '#228833', '#CCBB44', '#66CCEE', '#AA3377', '#BBBBBB'] },
  { id: 'npg', group: 'journals', colors: ['#E64B35', '#4DBBD5', '#00A087', '#3C5488', '#F39B7F', '#8491B4', '#91D1C2', '#DC0000', '#7E6148', '#B09C85'] },
  // vivid, screen-first palettes (the Tableau-like themes use them)
  { id: 'vivid', group: 'modern', colors: ['#6366F1', '#F43F5E', '#10B981', '#F59E0B', '#06B6D4', '#8B5CF6', '#EC4899', '#84CC16'] },
  { id: 'neon', group: 'modern', colors: ['#22D3EE', '#A78BFA', '#F472B6', '#34D399', '#FBBF24', '#FB7185', '#60A5FA', '#A3E635'] },
  { id: 'sunset', group: 'modern', colors: ['#FF6B6B', '#FFA94D', '#FFD43B', '#845EF7', '#F06595', '#5C7CFA', '#FF8787', '#E599F7'] },
  { id: 'pastel', group: 'modern', colors: ['#A5B4FC', '#FDA4AF', '#86EFAC', '#FDE68A', '#7DD3FC', '#C4B5FD', '#F9A8D4', '#BEF264'] },
  { id: 'ocean', group: 'modern', colors: ['#03396C', '#0A7E8C', '#2BB3C0', '#7FD6C2', '#F4D35E', '#EE964B', '#F95738', '#6C757D'] },
  { id: 'earth', group: 'modern', colors: ['#B5651D', '#6B8E23', '#C2A878', '#8C4A2F', '#4F6D7A', '#D9A441', '#7A9E7E', '#A44A3F'] },
  // the first category stands out, the rest stay grey
  { id: 'focus', group: 'modern', colors: ['#E4572E', '#AEB6C2', '#C3C9D3', '#D5DAE1', '#B8BFCB', '#CBD1DA', '#DDE1E7', '#A3ABB8'] },
  { id: 'categorical', group: 'general', colors: [...schemeCategory10] },
  { id: 'tableau', group: 'general', colors: ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac'] },
  { id: 'tableau20', group: 'general', colors: ['#4e79a7', '#a0cbe8', '#f28e2b', '#ffbe7d', '#59a14f', '#8cd17d', '#b6992d', '#f1ce63', '#499894', '#86bcb6', '#e15759', '#ff9d9a', '#79706e', '#bab0ac', '#d37295', '#fabfd2', '#b07aa1', '#d4a6c8', '#9d7660', '#d7b5a6'] },
  { id: 'dark2', group: 'general', colors: ['#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#66a61e', '#e6ab02', '#a6761d', '#666666'] },
  { id: 'set2', group: 'general', colors: ['#66c2a5', '#fc8d62', '#8da0cb', '#e78ac3', '#a6d854', '#ffd92f', '#e5c494', '#b3b3b3'] },
  { id: 'blues', group: 'sequential', colors: ['#08306b', '#2171b5', '#6baed6', '#c6dbef', '#deebf7'] },
  { id: 'gray', group: 'sequential', colors: ['#252525', '#636363', '#969696', '#cccccc', '#f0f0f0'] },
  // continuous ramps: sampled once per category
  { id: 'spectral', group: 'sequential', colors: [], interpolate: interpolateSpectral },
  { id: 'turbo', group: 'sequential', colors: [], interpolate: interpolateTurbo },
]

/** Colours a palette gives to n categories (ramps are sampled, fixed ones are as they are). */
export function paletteColors(pal, n) {
  if (!pal) return []
  if (pal.interpolate) return quantize(pal.interpolate, Math.max(2, n)).map((c) => rgb(c).formatHex())
  return pal.colors
}

export { STYLE_PRESETS } from './presets'

// what the user wrote rather than how it looks: quick styles and resets keep it
export const CONTENT_KEYS = ['title', 'subtitle', 'caption', 'labels', 'categoryOrder', 'panelLabel', 'labelOffsets']

export const DEFAULT_STYLE = {
  palette: '',
  paletteReverse: false,
  customColors: null, // older projects: edited list that replaces the palette's colours
  colorsByCategory: null, // { category name: '#rrggbb' } chosen one by one
  fillOpacity: 100, // % opacity of the data shapes' fill
  labels: null, // { text in the chart (column or category): text shown instead }
  categoryOrder: null, // { column: [values in the wanted order] } (applied to the rows, see render.js)
  labelOffsets: null, // { text#n: {dx, dy} } texts moved by hand (see labelDrag.js)
  showDataLabels: true, // false hides the names written on the data (the chart's #labels layer)
  background: '', // figure background colour; '' = the chart's own (a dark theme sets it)
  barRadius: 0, // px; rounds the corners of bars and boxes
  panelLabel: '', // "A", "B"… for multi-panel figures
  panelLabelSize: 28,
  axisWidth: 0, // px; 0 = as the chart draws it
  axisColor: '',
  axisFontScale: 100, // % size of tick labels
  axisGrid: 'none', // none | y (horizontal lines) | x (vertical lines) | both
  gridColor: '#e3e6eb',
  gridDash: 'solid', // solid | dashed | dotted
  decimalMark: 'point', // point | comma
  decimals: 'auto', // auto | 0 | 1 | 2 | 3
  shapeStroke: 0, // px outline around data shapes
  shapeStrokeColor: '#ffffff',
  patterns: false, // hatch patterns per category, for black-and-white print
  legendPosition: 'right', // right | bottom | top | inside (see legendPlace.js)
  title: '',
  subtitle: '',
  caption: '',
  titleSize: 22,
  titleAlign: 'left',
  textColor: '',
  fontFamily: '',
  fontScale: 100,
  borderShow: false,
  borderColor: '#c9ced6',
  borderWidth: 1,
  padding: 0,
}

const NS = 'http://www.w3.org/2000/svg'

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name)
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v))
  if (text != null) node.textContent = text
  return node
}

function rich(node, text) {
  setRichText(node, text)
  return node
}

function readSize(svg) {
  const vb = svg.viewBox && svg.viewBox.baseVal
  const w = parseFloat(svg.getAttribute('width')) || (vb && vb.width) || svg.clientWidth
  const h = parseFloat(svg.getAttribute('height')) || (vb && vb.height) || svg.clientHeight
  return { w, h }
}

const SHAPES = 'path, rect, circle, ellipse, polygon, polyline, line'
const MAX_CATEGORIES = 20

function toHex(r, g, b) {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

// Greys, black and white are structure (axes, backgrounds), not data colours.
export function isNeutral(r, g, b) {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 510
  const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255))
  return sat < 0.15 || l > 0.96 || l < 0.06
}

function hexToHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, sat, l]
}

function hslToHex(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return toHex(f(0), f(8), f(4))
}

// Repeats the palette with shifted lightness so extra categories still get
// distinct colours (round 1 darker, round 2 lighter, ...).
export function extendPalette(colors, n) {
  const out = [...colors]
  const shifts = [-0.14, 0.16, -0.26, 0.28, -0.36, 0.38]
  for (let i = colors.length; i < n; i++) {
    const round = Math.floor(i / colors.length)
    const shift = shifts[(round - 1) % shifts.length]
    const [h, s, l] = hexToHsl(colors[i % colors.length])
    out.push(hslToHex(h, s, Math.min(0.92, Math.max(0.12, l + shift))))
  }
  return out
}

export function parseRgb(str) {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(str || '')
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

/** Any CSS colour → '#rrggbb' (null if it is not one). */
export function cssToHex(c) {
  const parsed = c && d3color(c)
  return parsed ? parsed.formatHex() : null
}

// hatch patterns, one per category; the first category stays plain
const PATTERN_MARKS = [
  null,
  'M-2,2l4,-4M0,8l8,-8M6,10l4,-4',
  'dots',
  'M0,4H8',
  'M-2,2l4,-4M0,8l8,-8M6,10l4,-4M-2,6l4,4M0,0l8,8M6,-2l4,4',
  'M4,0V8',
  'M-2,6l4,4M0,0l8,8M6,-2l4,4',
  'M0,4H8M4,0V8',
]
let patternCount = 0

function inkFor(hex) {
  const c = rgb(hex || '#000')
  const lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255
  return lum > 0.55 ? '#000000' : '#ffffff'
}

/** <pattern> fills for each data colour, keyed like `target`. */
function patternFills(svg, target, index) {
  const defs = el('defs', {})
  svg.insertBefore(defs, svg.firstChild)
  const run = ++patternCount
  const out = new Map()
  index.forEach((i, key) => {
    const color = target.get(key) || key
    const kind = PATTERN_MARKS[i % PATTERN_MARKS.length]
    if (!kind) return
    const id = `ig-pattern-${run}-${i}`
    const p = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 8, height: 8 })
    p.appendChild(el('rect', { width: 8, height: 8, fill: color }))
    const ink = inkFor(color)
    if (kind === 'dots') p.appendChild(el('circle', { cx: 4, cy: 4, r: 1.5, fill: ink, 'fill-opacity': 0.75 }))
    else p.appendChild(el('path', { d: kind, stroke: ink, 'stroke-width': 1.3, 'stroke-opacity': 0.75, fill: 'none' }))
    defs.appendChild(p)
    out.set(key, `url(#${id})`)
  })
  return out
}

/**
 * Recolours the data shapes. With the chart's categories (colorInfo.items:
 * name + the colour the chart gave it) each category keeps its colour by
 * name; without them, each distinct data colour is mapped in order of
 * appearance, as before.
 * @returns {{status: 'ok'|'extended'|'continuous'|'none', categories: number, colors: number, items: object[]}}
 */
function recolor(svg, s, pal, colorInfo) {
  const items = (colorInfo && colorInfo.items) || []
  const byDefault = new Map()
  items.forEach((it, i) => {
    const hex = cssToHex(it.color)
    if (hex && !byDefault.has(hex)) byDefault.set(hex, i)
  })
  const shapes = Array.from(svg.querySelectorAll(SHAPES))
  const map = new Map()
  const found = []
  shapes.forEach((el) => {
    const cs = getComputedStyle(el)
    ;['fill', 'stroke'].forEach((prop) => {
      const rgb = parseRgb(cs[prop])
      if (!rgb) return
      const key = toHex(...rgb)
      // a category may legitimately be grey; other greys are axes and backgrounds
      if (!byDefault.has(key) && isNeutral(...rgb)) return
      if (!map.has(key)) map.set(key, null)
      found.push([el, prop, key])
    })
  })

  const custom = s.customColors && s.customColors.length ? s.customColors : null
  const n = Math.max(items.length, map.size)
  let base = pal && pal.id ? custom || paletteColors(pal, Math.max(1, items.length || map.size)) : []
  if (s.paletteReverse) base = [...base].reverse()
  const extended = base.length > 0 && n > base.length
  const colors = extended ? extendPalette(base, n) : base
  const overrides = s.colorsByCategory || {}
  const finals = items.map((it, i) => overrides[it.name] || colors[i] || cssToHex(it.color))
  const result = {
    categories: items.length || map.size,
    colors: base.length,
    items: items.map((it, i) => ({ name: it.name, color: finals[i], default: cssToHex(it.color), custom: !!overrides[it.name] })),
  }
  if (!items.length && map.size > MAX_CATEGORIES) return { ...result, status: 'continuous' } // a gradient: leave alone
  if (map.size === 0) return { ...result, status: items.length ? 'ok' : 'none' }

  const target = new Map()
  const index = new Map() // data colour -> category number (for patterns)
  let next = 0
  map.forEach((_, key) => {
    if (byDefault.has(key)) {
      target.set(key, finals[byDefault.get(key)])
      index.set(key, byDefault.get(key))
    } else if (!items.length) {
      // without categories every data colour follows the palette in order;
      // with them, a colour that is no category (a derived shade) stays as it is
      if (colors.length) target.set(key, colors[next])
      index.set(key, next++)
    }
  })
  const opacity = Number(s.fillOpacity)
  const stroke = Number(s.shapeStroke) || 0
  const fills = s.patterns ? patternFills(svg, target, index) : null
  found.forEach(([el, prop, key]) => {
    if (target.has(key)) el.style[prop] = target.get(key)
    // lines and ribbons have no fill: the opacity acts on their stroke, on top of the chart's own
    if (prop === 'stroke' && opacity < 100 && getComputedStyle(el).fill === 'none') {
      const own = parseFloat(el.getAttribute('stroke-opacity'))
      el.style.strokeOpacity = String(((Number.isNaN(own) ? 1 : own) * opacity) / 100)
    }
    if (prop !== 'fill') return
    if (fills && fills.has(key)) el.style.fill = fills.get(key)
    if (opacity < 100) el.style.fillOpacity = String(opacity / 100)
    if (stroke) {
      el.style.stroke = s.shapeStrokeColor || '#ffffff'
      el.style.strokeWidth = String(stroke)
    }
  })
  return { ...result, status: extended ? 'extended' : 'ok' }
}

/** Rounds the corners of the coloured rectangles (bars, boxes, legend swatches). */
function roundMarks(svg, radius) {
  if (radius <= 0) return
  const { w, h } = readSize(svg)
  svg.querySelectorAll('rect').forEach((r) => {
    // a rectangle as big as the figure is its background
    if (r.parentNode === svg && parseFloat(r.getAttribute('width')) >= w * 0.95 && parseFloat(r.getAttribute('height')) >= h * 0.95) return
    const c = parseRgb(getComputedStyle(r).fill)
    if (c && !isNeutral(...c)) {
      r.setAttribute('rx', String(radius))
      r.setAttribute('ry', String(radius))
    }
  })
}

// a colour scale over numbers or dates is a gradient, however few values it has
export const hasContinuousScale = (options) =>
  Object.values(options || {}).some((v) => v && typeof v === 'object' && v.scaleType && v.scaleType !== 'ordinal')

const same = (a, b) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
const isDefault = (s) => Object.keys(DEFAULT_STYLE).every((k) => same(s[k], DEFAULT_STYLE[k]))
const hasOverrides = (s) => !!s.colorsByCategory && Object.keys(s.colorsByCategory).length > 0

/**
 * @param {Element} container  node the chart rendered into (svg is firstChild)
 * @param {object} style       values shaped like DEFAULT_STYLE
 * @param {object} options     the chart's visual options (background, colour scale)
 * @param {object} colorInfo   the chart's categories and their colours (see render.js)
 * @returns {{palette: object|null}} what happened to the palette, if one was chosen
 */
export function applyGlobalStyle(container, style, options = {}, colorInfo = null) {
  const s0 = style || {}
  const background = s0.background || options.background || '#FFFFFF'
  const svg = container && container.firstChild
  if (!svg || svg.nodeName.toLowerCase() !== 'svg') return { palette: null }
  const s = { ...DEFAULT_STYLE, ...style }
  if (isDefault(s)) return { palette: null }

  // 0. colours: palette, colours chosen per category, fill opacity
  const pal = PALETTES.find((p) => p.id === s.palette)
  let palette = null
  if ((pal && pal.id) || hasOverrides(s) || Number(s.fillOpacity) < 100 || Number(s.shapeStroke) > 0 || s.patterns) {
    palette = hasContinuousScale(options) ? { status: 'continuous', colors: 0, categories: 0, items: [] } : recolor(svg, s, pal, colorInfo)
  }

  // 1. text: font family, scale, colour (before adding our own texts)
  const texts = Array.from(svg.querySelectorAll('text, tspan'))
  const sizes = texts.map((t) => parseFloat(getComputedStyle(t).fontSize) || 10)
  const labels = s.labels || {}
  const numbers = s.decimalMark !== 'point' || s.decimals !== 'auto'
  texts.forEach((t, i) => {
    if (s.fontFamily) t.style.fontFamily = s.fontFamily
    if (s.fontScale !== 100) t.style.fontSize = `${(sizes[i] * s.fontScale) / 100}px`
    if (s.textColor) t.style.fill = s.textColor
    // names shown in the figure only: the data and the colours keep the original
    if (!t.childElementCount) {
      const key = t.textContent.trim()
      if (labels[key]) setRichText(t, labels[key])
      else if (numbers) {
        const formatted = formatNumberText(key, s.decimalMark, s.decimals, { pad: !!t.closest('.tick') })
        if (formatted !== null) t.textContent = formatted
      }
    }
  })
  // names written on the data: a #labels layer, or texts the chart marks with the ig-label class
  if (s.showDataLabels === false) svg.querySelectorAll('[id="labels"], .ig-label').forEach((n) => n.setAttribute('display', 'none'))
  applyAxesStyle(svg, s)
  // bigger text or another font can make names overlap that did not before
  if (s.fontScale !== 100 || s.axisFontScale !== 100 || s.fontFamily) hideOverlappingTexts(svg)
  roundMarks(svg, Number(s.barRadius) || 0)
  placeLegend(svg, s.legendPosition, options)

  // 2. header / footer blocks
  const { w, h } = readSize(svg)
  const pad = Number(s.padding) || 0
  const family = s.fontFamily || 'Inter, sans-serif'
  const color = s.textColor || '#1b1f27'
  const panel = String(s.panelLabel || '').trim()
  const panelSize = Number(s.panelLabelSize) || 28
  // a panel letter sits in the top-left corner; a left-aligned title moves aside
  // by the letter's width ("A" is about 0.75 em wide in bold, "A)" or "AB" more)
  const left = panel ? 14 + panel.length * panelSize * 0.75 + 12 : 20
  const x = s.titleAlign === 'center' ? w / 2 : s.titleAlign === 'right' ? w - 20 : left
  const anchor = s.titleAlign === 'center' ? 'middle' : s.titleAlign === 'right' ? 'end' : 'start'
  const header = []
  let y = 0
  // a centred or right-aligned title could reach the letter: it starts below it
  if (panel && s.titleAlign !== 'left') y = panelSize * 1.15
  if (s.title) {
    y += s.titleSize * 1.5
    header.push(rich(el('text', { x, y, 'text-anchor': anchor, 'font-size': s.titleSize, 'font-weight': 600, 'font-family': family, fill: color }), s.title))
    y += 4
  }
  if (s.subtitle) {
    const size = Math.max(11, s.titleSize * 0.6)
    y += size * 1.3
    header.push(rich(el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-family': family, fill: s.textColor || '#5b6472' }), s.subtitle))
    y += 4
  }
  if (panel) {
    // the letter takes its own height when there is no title to share the row
    y = Math.max(y, panelSize * 1.15)
    header.push(el('text', { x: 14, y: panelSize, 'font-size': panelSize, 'font-weight': 700, 'font-family': family, fill: color }, panel))
  }
  const headerH = header.length ? y + 12 : 0
  const footerH = s.caption ? 30 : 0

  // 3. wrap existing content so it can be shifted without touching the chart
  const inner = el('g', { transform: `translate(${pad}, ${headerH + pad})` })
  while (svg.firstChild) inner.appendChild(svg.firstChild)

  const totalW = w + pad * 2
  const totalH = Math.round(h + headerH + footerH + pad * 2)
  svg.setAttribute('width', totalW)
  svg.setAttribute('height', totalH)
  svg.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`)

  svg.appendChild(el('rect', { x: 0, y: 0, width: totalW, height: totalH, fill: background }))
  if (s.background) {
    svg.style.background = s.background
    // the chart draws its own background rectangle too
    const own = inner.querySelector('rect#background')
    if (own) own.setAttribute('fill', s.background)
  }
  svg.appendChild(inner)
  header.forEach((n) => {
    n.setAttribute('x', Number(n.getAttribute('x')) + pad)
    n.setAttribute('y', Number(n.getAttribute('y')) + pad)
    svg.appendChild(n)
  })
  if (s.caption) {
    svg.appendChild(
      rich(el('text', { x: 20 + pad, y: totalH - pad - 10, 'font-size': 11, 'font-family': family, fill: s.textColor || '#8b93a1' }), s.caption)
    )
  }
  if (s.borderShow) {
    const bw = Number(s.borderWidth) || 1
    svg.appendChild(
      el('rect', { x: bw / 2, y: bw / 2, width: totalW - bw, height: totalH - bw, fill: 'none', stroke: s.borderColor, 'stroke-width': bw })
    )
  }
  return { palette }
}
