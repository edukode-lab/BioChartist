// Chart-independent styling layer. It is applied to the rendered SVG after any
// chart draws itself, so every chart (current and future) gets the same
// customisation without touching its render code. Because the export reads the
// SVG from the DOM, everything here also ends up in SVG/PNG/JPG exports.

import { color as d3color, hcl, interpolateSpectral, interpolateTurbo, quantize, rgb, schemeCategory10 } from 'd3'
import { setRichText } from './richText'
import { applyAxesStyle, formatNumberText } from './axesStyle'
import { placeLegend } from './legendPlace'
import { fitLegendWidth, styleLegend } from './legendStyle'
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
export const PALETTE_GROUPS = ['safe', 'journals', 'pastel', 'modern', 'general', 'sequential']
export const PALETTES = [
  { id: '', colors: [] },
  // the colours new figures start with: sober, in the key of the thumbnails (blue-green, coral, aqua, navy)
  { id: 'petroleo', group: 'modern', colors: ['#136E86', '#E0633F', '#6CC5C0', '#1C3D57', '#A9B8C4', '#D9A441', '#7A6C9D', '#8FA66B'] },
  { id: 'okabe', group: 'safe', colors: ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#999999'] },
  // Paul Tol's schemes, designed to stay distinct with colour blindness
  { id: 'tolBright', group: 'safe', colors: ['#4477AA', '#EE6677', '#228833', '#CCBB44', '#66CCEE', '#AA3377', '#BBBBBB'] },
  { id: 'tolMuted', group: 'safe', colors: ['#332288', '#88CCEE', '#44AA99', '#117733', '#999933', '#DDCC77', '#CC6677', '#882255', '#AA4499', '#DDDDDD'] },
  { id: 'tolLight', group: 'safe', colors: ['#77AADD', '#EE8866', '#EEDD88', '#FFAABB', '#99DDFF', '#44BB99', '#BBCC33', '#AAAA00', '#DDDDDD'] },
  // the colours of each journal's figures (as collected by the ggsci package)
  { id: 'npg', group: 'journals', colors: ['#E64B35', '#4DBBD5', '#00A087', '#3C5488', '#F39B7F', '#8491B4', '#91D1C2', '#DC0000', '#7E6148', '#B09C85'] },
  { id: 'aaas', group: 'journals', colors: ['#3B4992', '#EE0000', '#008B45', '#631879', '#008280', '#BB0021', '#5F559B', '#A20056', '#808180', '#1B1919'] },
  { id: 'nejm', group: 'journals', colors: ['#BC3C29', '#0072B5', '#E18727', '#20854E', '#7876B1', '#6F99AD', '#FFDC91', '#EE4C97'] },
  { id: 'lancet', group: 'journals', colors: ['#00468B', '#ED0000', '#42B540', '#0099B4', '#925E9F', '#FDAF91', '#AD002A', '#ADB6B6', '#1B1919'] },
  { id: 'jama', group: 'journals', colors: ['#374E55', '#DF8F44', '#00A1D5', '#B24745', '#79AF97', '#6A6599', '#80796B'] },
  { id: 'jco', group: 'journals', colors: ['#0073C2', '#EFC000', '#868686', '#CD534C', '#7AA6DC', '#003C67', '#8F7700', '#3B3B3B', '#A73030', '#4A6990'] },
  // soft tones, still strong enough to be seen on white
  { id: 'pastel', group: 'pastel', colors: ['#A5B4FC', '#FDA4AF', '#86EFAC', '#FDE68A', '#7DD3FC', '#C4B5FD', '#F9A8D4', '#BEF264', '#FCA5A5', '#99F6E4', '#DDD6FE', '#FED7AA'] },
  { id: 'macaron', group: 'pastel', colors: ['#F4A7B9', '#A7D8DE', '#F9D89C', '#B5A8E0', '#9ED9B4', '#F7B79B', '#A3C4F3', '#E8B4E0', '#C9E4A6', '#F2C6A0', '#9FD3E0', '#D7B9F0'] },
  { id: 'spring', group: 'pastel', colors: ['#7FC8A9', '#F6A6B2', '#F9D56E', '#90B8F8', '#C3A6E3', '#F5B17B', '#8FD6D9', '#E89BC4', '#B5D99C', '#F7C59F', '#A0A8E8', '#E3D08A'] },
  { id: 'nordic', group: 'pastel', colors: ['#88C0D0', '#D08770', '#A3BE8C', '#B48EAD', '#EBCB8B', '#81A1C1', '#BF616A', '#8FBCBB', '#5E81AC', '#D8A48F', '#9AB0A8', '#C9A9C2'] },
  { id: 'dusk', group: 'pastel', colors: ['#9D8AC7', '#E7A0B0', '#7FB3C9', '#F0B98D', '#93C5A8', '#C99BC6', '#E5C07B', '#8EA4D2', '#D69C9C', '#A8C686', '#B9A3D9', '#7CC2BC'] },
  { id: 'candy', group: 'pastel', colors: ['#FF9AA2', '#FFB7B2', '#FFDAC1', '#B5EAD7', '#C7CEEA', '#F3B0C3', '#A2D2FF', '#CDB4DB', '#FFC8DD', '#BDE0FE', '#E2F0CB', '#FDE2A7'] },
  { id: 'set3', group: 'pastel', colors: ['#8DD3C7', '#FFFFB3', '#BEBADA', '#FB8072', '#80B1D3', '#FDB462', '#B3DE69', '#FCCDE5', '#D9D9D9', '#BC80BD', '#CCEBC5', '#FFED6F'] },
  { id: 'pastel1', group: 'pastel', colors: ['#FBB4AE', '#B3CDE3', '#CCEBC5', '#DECBE4', '#FED9A6', '#FFFFCC', '#E5D8BD', '#FDDAEC', '#F2F2F2'] },
  // vivid, screen-first palettes (the modern themes use them)
  // the colours of the soft look: strong as an outline, light as a translucent fill
  { id: 'indigo', group: 'modern', colors: ['#4F46E5', '#10B981', '#F59E0B', '#F43F5E', '#06B6D4', '#8B5CF6', '#EC4899', '#84CC16', '#0EA5E9', '#F97316', '#14B8A6', '#A855F7'] },
  { id: 'vivid', group: 'modern', colors: ['#6366F1', '#F43F5E', '#10B981', '#F59E0B', '#06B6D4', '#8B5CF6', '#EC4899', '#84CC16', '#0EA5E9', '#F97316', '#14B8A6', '#A855F7'] },
  { id: 'neon', group: 'modern', colors: ['#22D3EE', '#A78BFA', '#F472B6', '#34D399', '#FBBF24', '#FB7185', '#60A5FA', '#A3E635', '#C084FC', '#2DD4BF', '#FB923C', '#E879F9'] },
  { id: 'sunset', group: 'modern', colors: ['#FF6B6B', '#FFA94D', '#FFD43B', '#845EF7', '#F06595', '#5C7CFA', '#FF8787', '#E599F7', '#20C997', '#FF922B', '#BE4BDB', '#339AF0'] },
  { id: 'ocean', group: 'modern', colors: ['#03396C', '#0A7E8C', '#2BB3C0', '#7FD6C2', '#F4D35E', '#EE964B', '#F95738', '#6C757D', '#1D6996', '#38A6A5', '#94D2BD', '#CA6702'] },
  { id: 'earth', group: 'modern', colors: ['#B5651D', '#6B8E23', '#C2A878', '#8C4A2F', '#4F6D7A', '#D9A441', '#7A9E7E', '#A44A3F', '#5E6B3A', '#C98B5B', '#3E5641', '#9C6644'] },
  // the first category stands out, the rest stay grey
  { id: 'focus', group: 'modern', colors: ['#E4572E', '#AEB6C2', '#C3C9D3', '#D5DAE1', '#B8BFCB', '#CBD1DA', '#DDE1E7', '#A3ABB8'] },
  { id: 'categorical', group: 'general', colors: [...schemeCategory10] },
  { id: 'tableau', group: 'general', colors: ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#bab0ac'] },
  { id: 'tableau20', group: 'general', colors: ['#4e79a7', '#a0cbe8', '#f28e2b', '#ffbe7d', '#59a14f', '#8cd17d', '#b6992d', '#f1ce63', '#499894', '#86bcb6', '#e15759', '#ff9d9a', '#79706e', '#bab0ac', '#d37295', '#fabfd2', '#b07aa1', '#d4a6c8', '#9d7660', '#d7b5a6'] },
  { id: 'paired', group: 'general', colors: ['#A6CEE3', '#1F78B4', '#B2DF8A', '#33A02C', '#FB9A99', '#E31A1C', '#FDBF6F', '#FF7F00', '#CAB2D6', '#6A3D9A', '#FFFF99', '#B15928'] },
  // Kelly's 20 colours of maximum contrast, for many categories
  { id: 'kelly', group: 'general', colors: ['#F3C300', '#875692', '#F38400', '#A1CAF1', '#BE0032', '#C2B280', '#848482', '#008856', '#E68FAC', '#0067A5', '#F99379', '#604E97', '#F6A600', '#B3446C', '#DCD300', '#882D17', '#8DB600', '#654522', '#E25822', '#2B3D26'] },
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
export const CONTENT_KEYS = ['title', 'subtitle', 'caption', 'labels', 'categoryOrder', 'panelLabel', 'labelOffsets', 'groups', 'locked', 'annotations', 'highlight']

export const DEFAULT_STYLE = {
  palette: 'petroleo', // '' keeps the colours the chart itself picks (Spectral)
  paletteReverse: false,
  customColors: null, // older projects: edited list that replaces the palette's colours
  colorsByCategory: null, // { category name: '#rrggbb' } chosen one by one
  highlight: null, // name of the category that keeps its colour while the others fade (about the data, so themes keep it)
  highlightRest: 'light', // how the others fade: light (a pale tint of their own colour) | grey
  fillOpacity: 100, // % opacity of the data shapes' fill
  labels: null, // { text in the chart (column or category): text shown instead }
  categoryOrder: null, // { column: [values in the wanted order] } (applied to the rows, see render.js)
  groups: null, // [[part key, ...], ...] parts that move together (see selection.js)
  locked: null, // [part key, ...] parts that are in place: they do not move, turn, hide or align
  annotations: null, // [{id, type, x1, y1, ...}] texts, lines, arrows and rectangles drawn over the figure (see annotations.js)
  labelOffsets: null, // { text#n: {dx, dy} } texts moved by hand (see labelDrag.js)
  showDataLabels: true, // false hides the names written on the data (the chart's #labels layer)
  background: '', // figure background colour; '' = the chart's own (a dark theme sets it)
  barRadius: 0, // px; rounds the corners of bars and boxes
  barCorners: 'all', // all | end: bars round only their free end (boxes always round all corners)
  panelLabel: '', // "A", "B"… for multi-panel figures
  panelLabelSize: 28,
  axisWidth: 0, // px; 0 = as the chart draws it
  axisColor: '',
  axisFontScale: 100, // % size of tick labels
  axisTitleScale: 100, // % size of the axis titles
  axisTitleX: '', // own title of the horizontal axis ('' = the chart's)
  axisTitleY: '', // own title of the vertical axis
  axisGrid: 'none', // none | y (horizontal lines) | x (vertical lines) | both
  axisLines: 'all', // which axis lines are drawn: all | x (horizontal ones) | y (vertical ones) | none
  axisTicks: true, // the small marks at each value
  axisValues: 'all', // whose values (the numbers or names) are written: all | x (horizontal axis only) | y (vertical axis only) | none
  axisTextColor: '', // colour of the values on the axes; '' = the text colour
  gridColor: '#e3e6eb',
  gridWidth: 1, // px
  gridDash: 'solid', // solid | dashed | dotted
  decimalMark: 'point', // point | comma
  decimals: 'auto', // auto | 0 | 1 | 2 | 3
  shapeStroke: null, // px outline around data shapes; null = the chart's own default (see CHART_STROKE), 0 = none
  shapeStrokeColor: '#ffffff',
  shapeStrokeMatch: false, // the outline takes each shape's own colour
  shapeStrokeDarken: 0, // % darker than the shape's colour, for outlines that stand out from a soft fill
  patterns: false, // hatch patterns per category, for black-and-white print
  patternsByCategory: null, // { category name: pattern id (see PATTERNS) } chosen one by one
  legendPosition: 'right', // right | bottom | top | inside (see legendPlace.js)
  legendOrder: 'original', // original | az | za: order of the categories in the legend (see legendStyle.js)
  legendTitle: '', // own title of the legend ('' = the chart's)
  legendColumns: 1, // categories of a vertical legend flow down this many columns
  legendSpacing: 0, // extra px between the categories of the legend
  title: '',
  subtitle: '',
  caption: '',
  titleSize: 22,
  titleAlign: 'left',
  textColor: '',
  fontFamily: '',
  fontScale: 100,
  legendFontScale: 100, // legend text size, on top of fontScale
  borderShow: false,
  borderColor: '#c9ced6',
  borderWidth: 1,
  padding: 0,
  fitCanvas: true, // content that sticks out of the canvas is moved (and reduced) to fit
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

// texts a chart paints in their series' colour (class ig-colored) follow the palette too
const SHAPES = 'path, rect, circle, ellipse, polygon, polyline, line, text.ig-colored'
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

/**
 * A colour made darker by a percentage of its lightness, keeping hue and
 * chroma ('#rrggbb'). Done in HCL, where lightness is perceptual: a pastel
 * becomes a deeper tone of itself instead of a neon one.
 */
export function darken(color, percent) {
  const c = hcl(d3color(color))
  if (!c || Number.isNaN(c.h) || !percent) return cssToHex(color) || color
  c.l = Math.max(0, c.l * (1 - percent / 100))
  return c.formatHex()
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

// Hatch patterns on an 8 × 8 tile, drawn in black or white over the category's colour: strokes (`d`),
// dots (`dots` = radius) or two squares (`checks`).
export const PATTERNS = [
  { id: 'none' },
  { id: 'diagUp', d: 'M-2,2l4,-4M0,8l8,-8M6,10l4,-4' },
  { id: 'dots', dots: 1.5 },
  { id: 'horizontal', d: 'M0,4H8' },
  { id: 'crossDiag', d: 'M-2,2l4,-4M0,8l8,-8M6,10l4,-4M-2,6l4,4M0,0l8,8M6,-2l4,4' },
  { id: 'vertical', d: 'M4,0V8' },
  { id: 'diagDown', d: 'M-2,6l4,4M0,0l8,8M6,-2l4,4' },
  { id: 'grid', d: 'M0,4H8M4,0V8' },
  { id: 'bigDots', dots: 2.6 },
  { id: 'checks', checks: true },
  { id: 'zigzag', d: 'M0,6L2,2L4,6L6,2L8,6' },
]
// what each category gets when none is chosen: the first one stays plain
const PATTERN_ORDER = ['none', 'diagUp', 'dots', 'horizontal', 'crossDiag', 'vertical', 'diagDown', 'grid', 'bigDots', 'checks', 'zigzag']

/** The pattern id of the i-th category: the one chosen for its name, else the next of the default order. */
export const patternIdFor = (style, name, i) => {
  const chosen = style && style.patternsByCategory && style.patternsByCategory[name]
  return PATTERNS.some((p) => p.id === chosen) ? chosen : PATTERN_ORDER[i % PATTERN_ORDER.length]
}

/** The drawing of a pattern as plain shapes ({tag, attrs}), in the ink colour: the figure and the panel use the same one. */
export function patternShapes(pattern, ink) {
  if (!pattern || pattern.id === 'none') return []
  if (pattern.dots) return [{ tag: 'circle', attrs: { cx: 4, cy: 4, r: pattern.dots, fill: ink, 'fill-opacity': 0.75 } }]
  if (pattern.checks) {
    return [
      { tag: 'rect', attrs: { x: 0, y: 0, width: 4, height: 4, fill: ink, 'fill-opacity': 0.75 } },
      { tag: 'rect', attrs: { x: 4, y: 4, width: 4, height: 4, fill: ink, 'fill-opacity': 0.75 } },
    ]
  }
  return [{ tag: 'path', attrs: { d: pattern.d, stroke: ink, 'stroke-width': 1.3, 'stroke-opacity': 0.75, fill: 'none' } }]
}

export function inkFor(hex) {
  const c = rgb(hex || '#000')
  const lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255
  return lum > 0.55 ? '#000000' : '#ffffff'
}

/** <pattern> fills for each data colour, keyed like `target`. */
function patternFills(svg, target, index, names, style) {
  const defs = el('defs', {})
  svg.insertBefore(defs, svg.firstChild)
  const out = new Map()
  index.forEach((i, key) => {
    const color = target.get(key) || key
    const pattern = PATTERNS.find((x) => x.id === patternIdFor(style, names[i], i))
    if (!pattern || pattern.id === 'none') return
    // named after what it draws, so redrawing gives the same SVG (and charts sharing an id share its content)
    const id = `ig-pattern-${pattern.id}-${rgb(color).formatHex().slice(1)}`
    const p = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 8, height: 8 })
    p.appendChild(el('rect', { width: 8, height: 8, fill: color }))
    patternShapes(pattern, inkFor(color)).forEach((sh) => p.appendChild(el(sh.tag, sh.attrs)))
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
  const fixed = new Set() // colors with a meaning of their own: no palette repaints them
  shapes.forEach((el) => {
    const cs = getComputedStyle(el)
    ;['fill', 'stroke'].forEach((prop) => {
      const rgb = parseRgb(cs[prop])
      if (!rgb) return
      const key = toHex(...rgb)
      // a category may legitimately be grey; other greys are axes and backgrounds
      if (!byDefault.has(key) && isNeutral(...rgb)) return
      if (!map.has(key)) map.set(key, null)
      if (el.closest('.ig-fixed-color')) fixed.add(key)
      found.push([el, prop, key])
    })
  })

  const custom = s.customColors && s.customColors.length ? s.customColors : null
  // fixed colors take no place of the palette
  const own = map.size - fixed.size
  const n = Math.max(items.length, own)
  let base = pal && pal.id ? custom || paletteColors(pal, Math.max(1, items.length || map.size)) : []
  if (s.paletteReverse) base = [...base].reverse()
  const extended = base.length > 0 && n > base.length
  const colors = extended ? extendPalette(base, n) : base
  const overrides = s.colorsByCategory || {}
  const finals = items.map((it, i) => overrides[it.name] || colors[i] || cssToHex(it.color))
  // one category in its colour, the rest faded (the colour list keeps showing the real colours)
  const lit = s.highlight && items.some((it) => it.name === s.highlight) ? s.highlight : null
  const painted = lit ? finals.map((c, i) => (items[i].name === lit ? c : fadeColor(c, s.highlightRest))) : finals
  const result = {
    categories: items.length || own,
    colors: base.length,
    items: items.map((it, i) => ({
      name: it.name,
      color: finals[i],
      default: cssToHex(it.color),
      custom: !!overrides[it.name],
      pattern: patternIdFor(s, it.name, i),
      patternCustom: !!(s.patternsByCategory && s.patternsByCategory[it.name]),
    })),
  }
  if (!items.length && own > MAX_CATEGORIES) return { ...result, status: 'continuous' } // a gradient: leave alone
  if (map.size === 0) return { ...result, status: items.length ? 'ok' : 'none' }

  const target = new Map()
  const index = new Map() // data colour -> category number (for patterns)
  let next = 0
  let swatch = 0
  map.forEach((_, key) => {
    if (byDefault.has(key)) {
      target.set(key, painted[byDefault.get(key)])
      index.set(key, byDefault.get(key))
    } else if (fixed.has(key)) {
      // opacity, outline and patterns still act on it
      target.set(key, key)
      index.set(key, next++)
    } else if (!items.length) {
      // without categories every data colour follows the palette in order;
      // with them, a colour that is no category (a derived shade) stays as it is
      if (colors.length) target.set(key, colors[swatch++])
      index.set(key, next++)
    }
  })
  const opacity = Number(s.fillOpacity)
  const stroke = Number(s.shapeStroke) || 0
  const fills = s.patterns ? patternFills(svg, target, index, items.map((it) => it.name), s) : null
  // with matching outlines, strokes (outlines, whiskers, lines), labels and the measurements drawn over
  // the shapes can be darker than the fill, so they stand out from a soft one
  const shade = s.shapeStrokeMatch && Number(s.shapeStrokeDarken) > 0 ? (c) => darken(c, Number(s.shapeStrokeDarken)) : (c) => c
  found.forEach(([el, prop, key]) => {
    if (target.has(key)) el.style[prop] = prop === 'stroke' || el.nodeName === 'text' ? shade(target.get(key)) : target.get(key)
    // a coloured label only changes colour: no opacity, outline or pattern; the
    // measurements drawn over a bar or box (.ig-points) keep their own look so they stay visible
    if (el.closest && el.closest('.ig-points') && prop === 'fill' && target.has(key)) el.style.fill = shade(target.get(key))
    if (el.nodeName === 'text' || (el.closest && el.closest('.ig-points'))) return
    // lines and ribbons have no fill: the opacity acts on their stroke, on top of the chart's own
    if (prop === 'stroke' && opacity < 100 && getComputedStyle(el).fill === 'none') {
      const own = parseFloat(el.getAttribute('stroke-opacity'))
      el.style.strokeOpacity = String(((Number.isNaN(own) ? 1 : own) * opacity) / 100)
    }
    if (prop !== 'fill') return
    if (fills && fills.has(key)) el.style.fill = fills.get(key)
    // 100 % is the chart's own look: a shape the chart already draws see-through (a confidence band)
    // gets the slider on top of its own opacity instead of losing it
    if (opacity < 100) {
      const own = parseFloat(el.getAttribute('fill-opacity'))
      el.style.fillOpacity = String(((Number.isNaN(own) ? 1 : own) * opacity) / 100)
    }
    if (stroke) {
      el.style.stroke = s.shapeStrokeMatch ? shade(target.get(key) || key) : s.shapeStrokeColor || '#ffffff'
      el.style.strokeWidth = String(stroke)
    }
  })
  return { ...result, status: extended ? 'extended' : 'ok' }
}

const box = (r) => {
  const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => parseFloat(r.getAttribute(k)) || 0)
  return { x, y, w, h, x2: x + w, y2: y + h }
}
const edgeKey = (...v) => v.map((n) => Math.round(n * 2) / 2).join('|')

// for each side bars may grow from: where a bar starts, where it ends, and its position across
const SIDES = [
  ['bottom', (b) => b.y2, (b) => b.y, (b) => b.x, (b) => b.h],
  ['top', (b) => b.y, (b) => b.y2, (b) => b.x, (b) => b.h],
  ['left', (b) => b.x, (b) => b.x2, (b) => b.y, (b) => b.w],
  ['right', (b) => b.x2, (b) => b.x, (b) => b.y, (b) => b.w],
]

/**
 * The side bars grow from: most data rectangles (60 %) start on a common
 * baseline or on the end of the segment below them (stacked bars), among
 * the rectangles a chart marked as bars. Only those are passed in.
 * @returns {'bottom'|'top'|'left'|'right'|null}
 */
export function barBaseline(boxes) {
  if (boxes.length < 2) return null
  let best = null
  SIDES.forEach(([side, start, end, across, length]) => {
    const counts = new Map()
    boxes.forEach((b) => {
      const k = Math.round(start(b) * 2) / 2
      counts.set(k, (counts.get(k) || 0) + 1)
    })
    let base = null
    let n = 0
    counts.forEach((c, k) => {
      if (c > n) [base, n] = [k, c]
    })
    // every bar (column of a stack) rests on the baseline; in a treemap only a few tiles do
    const positions = new Set(boxes.map((b) => Math.round(across(b) * 2) / 2)).size
    if (n < 2 || n < positions * 0.6) return
    const lengths = boxes.map(length)
    if (Math.max(...lengths) - Math.min(...lengths) < 0.5) return
    const ends = new Set(boxes.map((b) => edgeKey(across(b), end(b))))
    const fit = boxes.filter((b) => Math.round(start(b) * 2) / 2 === base || ends.has(edgeKey(across(b), start(b)))).length
    if (fit >= boxes.length * 0.6 && (!best || fit > best.fit)) best = { side, fit }
  })
  return best && best.side
}

/** Path of a rectangle with only the side `free` rounded. */
export function roundedEndPath({ x, y, w, h }, free, radius) {
  const k = Math.max(0, Math.min(radius, free === 'top' || free === 'bottom' ? Math.min(w / 2, h) : Math.min(h / 2, w)))
  const a = (ex, ey) => `A${k},${k} 0 0 1 ${ex},${ey}`
  if (free === 'top') return `M${x},${y + h}V${y + k}${a(x + k, y)}H${x + w - k}${a(x + w, y + k)}V${y + h}Z`
  if (free === 'bottom') return `M${x + w},${y}V${y + h - k}${a(x + w - k, y + h)}H${x + k}${a(x, y + h - k)}V${y}Z`
  if (free === 'right') return `M${x},${y}H${x + w - k}${a(x + w, y + k)}V${y + h - k}${a(x + w - k, y + h)}H${x}Z`
  return `M${x + w},${y + h}H${x + k}${a(x, y + h - k)}V${y + k}${a(x + k, y)}H${x + w}Z`
}

const OPPOSITE = { bottom: 'top', top: 'bottom', left: 'right', right: 'left' }

/**
 * Rounds the corners of the coloured rectangles (bars, boxes, legend swatches).
 * corners 'end': bars standing on a common baseline round only their free end
 * (a segment with another one stacked on it stays square); boxes and the
 * legend keep all four corners rounded.
 */
// the paint of a shape, looking up to the group that sets it
function paintOf(node, prop) {
  for (let n = node; n && n.nodeType === 1; n = n.parentNode) {
    const v = (n.style && n.style[prop === 'fill-opacity' ? 'fillOpacity' : prop]) || n.getAttribute(prop)
    if (v) return v
  }
  return ''
}

// Numbers written on a part of a bar (text.ig-onfill) take the text colour that reads on the
// part's final fill: white on a dark one, dark on a light or translucent one.
function contrastOnFill(svg, background) {
  svg.querySelectorAll('text.ig-onfill').forEach((t) => {
    const seg = t.getAttribute('data-seg')
    const rect = svg.querySelector(`rect[data-seg="${seg}"], path[data-seg="${seg}"], circle[data-seg="${seg}"], polygon[data-seg="${seg}"]`)
    const fill = rect && paintOf(rect, 'fill')
    const c = fill && !fill.startsWith('url') ? d3color(fill) : null
    if (!c) return
    const op = parseFloat(paintOf(rect, 'fill-opacity'))
    const a = Number.isNaN(op) ? 1 : op
    const back = d3color(background) || d3color('#ffffff')
    const mix = (x, y) => x * a + y * (1 - a)
    const lum = (0.299 * mix(c.r, back.r) + 0.587 * mix(c.g, back.g) + 0.114 * mix(c.b, back.b)) / 255
    const ink = lum > 0.6 ? '#1b1f27' : '#ffffff'
    t.style.fill = ink
    t.querySelectorAll('tspan, textPath').forEach((ts) => (ts.style.fill = ink))
  })
}

// On a dark background what a chart draws for a light one disappears: flows blended with "multiply"
// turn black, and black node bars vanish. Flows are blended with "screen" instead, and black bars
// take the text colour, and the white halo behind labels takes the background colour.
function adaptToDark(svg, background, ink) {
  const c = d3color(background)
  if (!c || (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255 >= 0.4) return
  svg.querySelectorAll('[style*="mix-blend-mode"]').forEach((n) => {
    if (n.style.mixBlendMode === 'multiply') n.style.mixBlendMode = 'screen'
  })
  svg.querySelectorAll('rect').forEach((r) => {
    if (r.id === 'background') return
    const f = d3color(r.getAttribute('fill') || '')
    if (f && f.r + f.g + f.b === 0 && !r.style.fill) r.style.fill = ink
  })
  // the white halo behind labels would smear light text: it takes the background colour
  svg.querySelectorAll('text, tspan').forEach((t) => {
    const st = d3color(t.getAttribute('stroke') || t.style.stroke || '')
    if (st && st.r + st.g + st.b >= 740) t.style.stroke = c.formatHex()
  })
}

function roundMarks(svg, radius, corners = 'all') {
  if (radius <= 0) return
  const { w, h } = readSize(svg)
  const data = []
  svg.querySelectorAll('rect').forEach((r) => {
    // a rectangle as big as the figure is its background
    if (r.parentNode === svg && parseFloat(r.getAttribute('width')) >= w * 0.95 && parseFloat(r.getAttribute('height')) >= h * 0.95) return
    const c = parseRgb(getComputedStyle(r).fill)
    if (c && !isNeutral(...c)) data.push(r)
  })
  // only the rectangles a chart marks as bars (ig-bar-mark); tiles, cells and boxes keep all corners
  const bars = corners === 'end' ? data.filter((r) => r.classList.contains('ig-bar-mark')) : []
  const boxes = bars.map(box)
  const base = barBaseline(boxes)
  if (base) {
    const free = OPPOSITE[base]
    // where each bar starts: a bar whose free end touches another bar's start is stacked under it
    const start = (b) => (base === 'bottom' ? edgeKey(b.x, b.y2) : base === 'right' ? edgeKey(b.x2, b.y) : edgeKey(b.x, b.y))
    const end = (b) => (free === 'top' ? edgeKey(b.x, b.y) : free === 'bottom' ? edgeKey(b.x, b.y2) : free === 'right' ? edgeKey(b.x2, b.y) : edgeKey(b.x, b.y))
    const starts = new Set(boxes.map(start))
    bars.forEach((r, i) => {
      const b = boxes[i]
      // another segment stacked on this one: it stays square
      if (b.w <= 0 || b.h <= 0 || starts.has(end(b))) return
      const p = document.createElementNS(NS, 'path')
      Array.from(r.attributes).forEach((a) => {
        if (!['x', 'y', 'width', 'height', 'rx', 'ry'].includes(a.name)) p.setAttribute(a.name, a.value)
      })
      p.setAttribute('d', roundedEndPath(b, free, radius))
      p.classList.add('ig-bar')
      r.replaceWith(p)
    })
  }
  const asBars = new Set(base ? bars : [])
  data.forEach((r) => {
    if (!r.isConnected || asBars.has(r)) return
    // one radius for both axes, at most half of the shorter side: a low segment gets round
    // corners, not an ellipse
    const rw = parseFloat(r.getAttribute('width'))
    const rh = parseFloat(r.getAttribute('height'))
    const k = rw > 0 && rh > 0 ? Math.min(radius, rw / 2, rh / 2) : radius
    r.setAttribute('rx', String(k))
    r.setAttribute('ry', String(k))
  })
}

// a colour scale over numbers or dates is a gradient, however few values it has
export const hasContinuousScale = (options) =>
  Object.values(options || {}).some((v) => v && typeof v === 'object' && v.scaleType && v.scaleType !== 'ordinal')

const same = (a, b) => a === b || JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
// the chart's own colours (palette '') are the only look that needs no restyling when all else is default
const isDefault = (s) => s.palette === '' && Object.keys(DEFAULT_STYLE).every((k) => k === 'palette' || same(s[k], DEFAULT_STYLE[k]))
const hasOverrides = (s) => !!s.colorsByCategory && Object.keys(s.colorsByCategory).length > 0

/** A colour faded for the categories that are not highlighted: a pale tint of itself, or grey. */
export function fadeColor(hex, mode = 'light') {
  if (mode === 'grey') return '#d3d8e0'
  const c = rgb(hex)
  if (!c || Number.isNaN(c.r)) return hex
  const mix = (v) => Math.round(v + (255 - v) * 0.62)
  return toHex(mix(c.r), mix(c.g), mix(c.b))
}

/**
 * @param {Element} container  node the chart rendered into (svg is firstChild)
 * @param {object} style       values shaped like DEFAULT_STYLE
 * @param {object} options     the chart's visual options (background, colour scale)
 * @param {object} colorInfo   the chart's categories and their colours (see render.js)
 * @returns {{palette: object|null}} what happened to the palette, if one was chosen
 */
// charts whose shapes get a thin outline unless the style says otherwise
const CHART_STROKE = { 'rawgraphs.bubblechart': 0.5, 'igraphs.venn': 1.5 }
// charts whose shapes overlap start with a see-through fill, so the overlaps show
const CHART_OPACITY = { 'igraphs.venn': 40 }

/** The default of a style key for a chart: the global one unless the chart starts differently. */
export const styleDefault = (key, chartId) =>
  key === 'fillOpacity' && CHART_OPACITY[chartId] ? CHART_OPACITY[chartId] : DEFAULT_STYLE[key]

/** The outline width (px) a chart is drawn with: the style's own, else the chart's default. */
export const strokeFor = (style, chartId) => {
  const v = style && style.shapeStroke
  return v === null || v === undefined || v === '' ? CHART_STROKE[chartId] || 0 : Number(v) || 0
}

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
  if ((pal && pal.id) || hasOverrides(s) || s.highlight || Number(s.fillOpacity) < 100 || Number(s.shapeStroke) > 0 || s.patterns) {
    palette = hasContinuousScale(options) ? { status: 'continuous', colors: 0, categories: 0, items: [] } : recolor(svg, s, pal, colorInfo)
  }

  // 1. text: font family, scale, colour (before adding our own texts)
  const texts = Array.from(svg.querySelectorAll('text, tspan'))
  const sizes = texts.map((t) => parseFloat(getComputedStyle(t).fontSize) || 10)
  const labels = s.labels || {}
  const numbers = s.decimalMark !== 'point' || s.decimals !== 'auto'
  texts.forEach((t, i) => {
    if (s.fontFamily) t.style.fontFamily = s.fontFamily
    const scale = (s.fontScale * (t.closest('#legend') ? s.legendFontScale || 100 : 100)) / 100
    if (scale !== 100) t.style.fontSize = `${(sizes[i] * scale) / 100}px`
    // labels painted in their series' colour keep it
    if (s.textColor && !t.classList.contains('ig-colored')) t.style.fill = s.textColor
    // names shown in the figure only: the data and the colours keep the original
    if (!t.childElementCount) {
      const key = t.textContent.trim()
      if (labels[key]) {
        t.setAttribute('data-ig-orig', key)
        setRichText(t, labels[key])
      }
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
  if (s.fontScale !== 100 || s.legendFontScale !== 100 || s.axisFontScale !== 100 || s.axisTitleScale !== 100 || s.fontFamily) hideOverlappingTexts(svg)
  roundMarks(svg, Number(s.barRadius) || 0, s.barCorners)
  if (!s.textColor) {
    const bg = svg.querySelector('#background')
    contrastOnFill(svg, s.background || (bg && bg.getAttribute('fill')) || '#ffffff')
  }
  adaptToDark(svg, s.background || (svg.querySelector('#background') || { getAttribute: () => '' }).getAttribute('fill') || '#ffffff', s.textColor || '#e2e8f0')
  // box plots: whiskers follow the outline width and the median is a little thicker; the median is
  // drawn in the background colour across the box, so on a translucent box it takes the box's colour
  const line = Number(s.shapeStroke) || 0
  if (line > 0) svg.querySelectorAll('line.ig-whisker').forEach((l) => (l.style.strokeWidth = String(line)))
  if (line > 0 || Number(s.fillOpacity) < 60) {
    svg.querySelectorAll('line.ig-median').forEach((l) => {
      const box = l.parentNode.querySelector('rect')
      // the box outline when it has one (it may be darker), else the fill
      const c = box && ((line > 0 && box.style.stroke) || box.style.fill || box.getAttribute('fill'))
      if (Number(s.fillOpacity) < 60 && c && !c.startsWith('url')) l.style.stroke = c
      l.style.strokeWidth = String(line > 0 ? line * 1.7 : 2.5)
    })
  }
  if (s.legendTitle && s.legendTitle.trim()) {
    const titles = svg.querySelectorAll('#legend .legendColor .legendTitle')
    const own = titles.length ? titles : svg.querySelectorAll('#legend .legendTitle')
    own.forEach((t) => {
      t.textContent = s.legendTitle.trim()
    })
  }
  styleLegend(svg, s.legendOrder, s.legendSpacing, s.legendColumns)
  placeLegend(svg, s.legendPosition, { ...options, legendSpacing: s.legendSpacing })
  if (Number(s.legendColumns) > 1 && (!s.legendPosition || s.legendPosition === 'right')) fitLegendWidth(svg)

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
  // marked with the size of the chart's own canvas, so that what the style grew can be fitted back (fitCanvas.js)
  const inner = el('g', { class: 'ig-inner', 'data-w': w, 'data-h': h, transform: `translate(${pad}, ${headerH + pad})` })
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
