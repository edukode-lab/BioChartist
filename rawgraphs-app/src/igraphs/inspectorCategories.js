// Which page of the customisation panel each setting lives on. Chart options
// come from each chart's visualOptions, so they are routed by id (shared ids
// like margins) and then by their group; anything unknown lands in "chart",
// which keeps new charts working without touching this file.
import { getOptionsConfig } from '@rawgraphs/rawgraphs-core'
import { DEFAULT_STYLE } from './globalStyle'

export const CATEGORIES = ['themes', 'colors', 'text', 'axes', 'legend', 'marks', 'size', 'chart', 'export']

// categories shown even when the chart has no option for them
const ALWAYS = new Set(['themes', 'colors', 'text', 'axes', 'marks', 'size', 'chart', 'export'])

const BY_ID = {
  width: 'size',
  height: 'size',
  background: 'size',
  marginTop: 'size',
  marginRight: 'size',
  marginBottom: 'size',
  marginLeft: 'size',
  showLegend: 'legend',
  legendWidth: 'legend',
  yOrigin: 'axes',
  yLog: 'axes',
  yManual: 'axes',
  yMin: 'axes',
  yMax: 'axes',
  xOrigin: 'axes',
  showYAxis: 'axes',
  xAxisPosition: 'axes',
}

// how the marks are drawn (size, stroke, opacity), as opposed to layout and sorting
const MARKS = new Set([
  'dotsDiameter', 'maxDiameter', 'minDiameter', 'diameter', 'barsWidth', 'barsPadding', 'barPadding',
  'showStroke', 'strokeWidth', 'strokeOpacity', 'fillOpacity', 'linksOpacity', 'linkOpacity',
  'groupOpacity', 'groupStrokeWidth', 'showPoints', 'pointsJitter', 'capWidth', 'errorWidth', 'showDots', 'nodesWidth', 'nodeSize',
  'showHeads', 'headRadius', 'ringWidth', 'arcTichkness', 'rounding', 'innerDiameter', 'chordOpacity',
])

// size options with their own controls on the Size page
export const SIZE_OWN = new Set(['width', 'height'])

/** @returns {string} one of CATEGORIES */
export function optionCategory(id, def = {}) {
  if (BY_ID[id]) return BY_ID[id]
  if (def.type === 'colorScale') return 'colors'
  const group = String(def.group || '').toLowerCase()
  if (group === 'colors' || group === 'color') return 'colors'
  if (group === 'axes') return 'axes'
  if (group === 'labels') return 'text'
  if (MARKS.has(id)) return 'marks'
  return 'chart'
}

/** Style keys (see DEFAULT_STYLE) edited on each page. */
export const STYLE_KEYS = {
  colors: ['palette', 'paletteReverse', 'customColors', 'colorsByCategory', 'fillOpacity', 'background'],
  text: ['title', 'subtitle', 'caption', 'titleSize', 'titleAlign', 'textColor', 'fontFamily', 'fontScale', 'labels', 'categoryOrder', 'panelLabel', 'panelLabelSize'],
  size: ['padding', 'borderShow', 'borderColor', 'borderWidth'],
  axes: ['axisWidth', 'axisColor', 'axisFontScale', 'axisGrid', 'gridColor', 'gridDash', 'decimalMark', 'decimals'],
  marks: ['barRadius', 'shapeStroke', 'shapeStrokeColor', 'patterns'],
  legend: ['legendPosition'],
}

/** @returns {Object<string, string[]>} option ids of a chart, by category */
export function optionsByCategory(chart) {
  const config = getOptionsConfig(chart && chart.visualOptions)
  const out = {}
  Object.keys(config).forEach((id) => {
    const cat = optionCategory(id, config[id])
    ;(out[cat] = out[cat] || []).push(id)
  })
  return out
}

/** Categories to show in the rail for this chart, in order. */
export function visibleCategories(byCategory) {
  return CATEGORIES.filter((c) => ALWAYS.has(c) || (byCategory[c] && byCategory[c].length))
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/**
 * Categories whose settings differ from their defaults (a dot in the rail).
 * Colour scales are left out: the chart keeps them in step with the data.
 */
export function changedCategories({ style, visualOptions, defaults, byCategory, config }) {
  const out = new Set()
  Object.entries(STYLE_KEYS).forEach(([cat, keys]) => {
    if (keys.some((k) => !same(style[k], DEFAULT_STYLE[k]))) out.add(cat)
  })
  Object.entries(byCategory).forEach(([cat, ids]) => {
    const changed = ids.some((id) => {
      if (config[id] && config[id].type === 'colorScale') return false
      const v = visualOptions[id]
      return v !== undefined && !same(v, defaults[id])
    })
    if (changed) out.add(cat)
  })
  return out
}
