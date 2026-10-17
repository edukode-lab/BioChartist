// Chart-independent styling layer. It is applied to the rendered SVG after any
// chart draws itself, so every chart (current and future) gets the same
// customisation without touching its render code. Because the export reads the
// SVG from the DOM, everything here also ends up in SVG/PNG/JPG exports.

import { interpolateSpectral, interpolateTurbo, quantize, rgb, schemeCategory10 } from 'd3'

export const FONT_OPTIONS = [
  { value: '', label: '' },
  { value: 'Inter, sans-serif', label: 'Inter' },
  { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
  { value: '"Helvetica Neue", Helvetica, sans-serif', label: 'Helvetica' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
  { value: '"IBM Plex Mono", Menlo, Consolas, monospace', label: 'Monospace', mono: true },
]

// names shown to the user are in i18n: palette.<id> and preset.<id>
export const PALETTES = [
  { id: '', colors: [] },
  { id: 'categorical', colors: [...schemeCategory10] },
  // these two are continuous ramps: they are sampled once per category
  { id: 'spectral', colors: [], interpolate: interpolateSpectral },
  { id: 'turbo', colors: [], interpolate: interpolateTurbo },
  { id: 'okabe', colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#999999'] },
  { id: 'tableau', colors: ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac'] },
  { id: 'npg', colors: ['#E64B35', '#4DBBD5', '#00A087', '#3C5488', '#F39B7F', '#8491B4', '#91D1C2', '#DC0000', '#7E6148', '#B09C85'] },
  { id: 'dark2', colors: ['#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#66a61e', '#e6ab02', '#a6761d', '#666666'] },
  { id: 'set2', colors: ['#66c2a5', '#fc8d62', '#8da0cb', '#e78ac3', '#a6d854', '#ffd92f', '#e5c494', '#b3b3b3'] },
  { id: 'tableau20', colors: ['#4e79a7', '#a0cbe8', '#f28e2b', '#ffbe7d', '#59a14f', '#8cd17d', '#b6992d', '#f1ce63', '#499894', '#86bcb6', '#e15759', '#ff9d9a', '#79706e', '#bab0ac', '#d37295', '#fabfd2', '#b07aa1', '#d4a6c8', '#9d7660', '#d7b5a6'] },
  { id: 'blues', colors: ['#08306b', '#2171b5', '#6baed6', '#c6dbef', '#deebf7'] },
  { id: 'gray', colors: ['#252525', '#636363', '#969696', '#cccccc', '#f0f0f0'] },
]

/** Colours a palette gives to n categories (ramps are sampled, fixed ones are as they are). */
export function paletteColors(pal, n) {
  if (!pal) return []
  if (pal.interpolate) return quantize(pal.interpolate, Math.max(2, n)).map((c) => rgb(c).formatHex())
  return pal.colors
}

export const STYLE_PRESETS = [
  { id: 'publication', style: { fontFamily: '"Times New Roman", Times, serif', fontScale: 100, palette: 'okabe', textColor: '#000000', padding: 10 } },
  { id: 'presentation', style: { fontFamily: 'Inter, sans-serif', fontScale: 140, palette: 'tableau', titleSize: 30, padding: 20 } },
  { id: 'print', style: { fontFamily: 'Arial, Helvetica, sans-serif', palette: 'gray', textColor: '#000000' } },
]

export const DEFAULT_STYLE = {
  palette: '',
  paletteReverse: false,
  customColors: null, // user-edited list that replaces the palette's colours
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
function isNeutral(r, g, b) {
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

function parseRgb(str) {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(str || '')
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

/**
 * Maps each distinct data colour (in order of appearance) to the palette.
 * @returns {{status: 'ok'|'extended'|'continuous'|'none', categories: number, colors: number}}
 */
function recolor(svg, getColors, reverse) {
  const shapes = Array.from(svg.querySelectorAll(SHAPES))
  const map = new Map()
  const found = []
  shapes.forEach((el) => {
    const cs = getComputedStyle(el)
    ;['fill', 'stroke'].forEach((prop) => {
      const rgb = parseRgb(cs[prop])
      if (!rgb || isNeutral(...rgb)) return
      const key = toHex(...rgb)
      if (!map.has(key)) map.set(key, null)
      found.push([el, prop, key])
    })
  })
  const base = getColors(map.size)
  const colors = reverse ? [...base].reverse() : base
  const result = { categories: map.size, colors: colors.length }
  if (map.size === 0) return { ...result, status: 'none' }
  if (map.size > MAX_CATEGORIES) return { ...result, status: 'continuous' } // a gradient: leave alone
  // more categories than colours: derive extra shades so none repeats
  const extended = map.size > colors.length
  const used = extended ? extendPalette(colors, map.size) : colors
  let i = 0
  map.forEach((_, key) => map.set(key, used[i++]))
  found.forEach(([el, prop, key]) => {
    el.style[prop] = map.get(key)
  })
  return { ...result, status: extended ? 'extended' : 'ok' }
}

// a colour scale over numbers or dates is a gradient, however few values it has
const hasContinuousScale = (options) =>
  Object.values(options || {}).some((v) => v && typeof v === 'object' && v.scaleType && v.scaleType !== 'ordinal')

const isDefault = (s) =>
  Object.keys(DEFAULT_STYLE).every((k) => s[k] === DEFAULT_STYLE[k])

/**
 * @param {Element} container  node the chart rendered into (svg is firstChild)
 * @param {object} style       values shaped like DEFAULT_STYLE
 * @param {object} options     the chart's visual options (background, colour scale)
 * @returns {{palette: object|null}} what happened to the palette, if one was chosen
 */
export function applyGlobalStyle(container, style, options = {}) {
  const background = options.background || '#FFFFFF'
  const svg = container && container.firstChild
  if (!svg || svg.nodeName.toLowerCase() !== 'svg') return { palette: null }
  const s = { ...DEFAULT_STYLE, ...style }
  if (isDefault(s)) return { palette: null }

  // 0. categorical palette
  const pal = PALETTES.find((p) => p.id === s.palette)
  let palette = null
  if (pal && pal.id) {
    const custom = s.customColors && s.customColors.length ? s.customColors : null
    palette = hasContinuousScale(options)
      ? { status: 'continuous', colors: 0 }
      : recolor(svg, (n) => custom || paletteColors(pal, n), s.paletteReverse)
  }

  // 1. text: font family, scale, colour (before adding our own texts)
  const texts = Array.from(svg.querySelectorAll('text, tspan'))
  const sizes = texts.map((t) => parseFloat(getComputedStyle(t).fontSize) || 10)
  texts.forEach((t, i) => {
    if (s.fontFamily) t.style.fontFamily = s.fontFamily
    if (s.fontScale !== 100) t.style.fontSize = `${(sizes[i] * s.fontScale) / 100}px`
    if (s.textColor) t.style.fill = s.textColor
  })

  // 2. header / footer blocks
  const { w, h } = readSize(svg)
  const pad = Number(s.padding) || 0
  const family = s.fontFamily || 'Inter, sans-serif'
  const color = s.textColor || '#1b1f27'
  const x = s.titleAlign === 'center' ? w / 2 : s.titleAlign === 'right' ? w - 20 : 20
  const anchor = s.titleAlign === 'center' ? 'middle' : s.titleAlign === 'right' ? 'end' : 'start'
  const header = []
  let y = 0
  if (s.title) {
    y += s.titleSize * 1.5
    header.push(el('text', { x, y, 'text-anchor': anchor, 'font-size': s.titleSize, 'font-weight': 600, 'font-family': family, fill: color }, s.title))
    y += 4
  }
  if (s.subtitle) {
    const size = Math.max(11, s.titleSize * 0.6)
    y += size * 1.3
    header.push(el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-family': family, fill: s.textColor || '#5b6472' }, s.subtitle))
    y += 4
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
  svg.appendChild(inner)
  header.forEach((n) => {
    n.setAttribute('x', Number(n.getAttribute('x')) + pad)
    n.setAttribute('y', Number(n.getAttribute('y')) + pad)
    svg.appendChild(n)
  })
  if (s.caption) {
    svg.appendChild(
      el('text', { x: 20 + pad, y: totalH - pad - 10, 'font-size': 11, 'font-family': family, fill: s.textColor || '#8b93a1' }, s.caption)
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
