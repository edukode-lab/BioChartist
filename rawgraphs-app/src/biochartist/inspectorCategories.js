// Which page of the customisation panel each setting lives on. Chart options
// come from each chart's visualOptions, so they are routed by id (shared ids
// like margins) and then by their group; anything unknown lands in "chart",
// which keeps new charts working without touching this file.
import { getOptionsConfig } from '@rawgraphs/rawgraphs-core'
import { DEFAULT_STYLE } from './globalStyle'

export const CATEGORIES = ['themes', 'colors', 'text', 'axes', 'legend', 'marks', 'size', 'chart', 'export']

// categories shown even when the chart has no option for them
const ALWAYS = new Set(['themes', 'colors', 'text', 'axes', 'marks', 'size', 'export'])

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
  xLog: 'axes',
  trendLine: 'axes', // the fitted lines go with the axes they are drawn against
  trendKind: 'axes',
  trendWindow: 'axes',
  trendShape: 'axes',
  trendSpan: 'axes',
  trendBand: 'axes',
  trendStats: 'axes',
  refShow: 'axes', // a reference line belongs with the axes it is drawn against
  refAxis: 'axes',
  refValue: 'axes',
  refLabel: 'axes',
  yManual: 'axes',
  yMin: 'axes',
  yMax: 'axes',
  xOrigin: 'axes',
  xManual: 'axes',
  xMin: 'axes',
  xMax: 'axes',
  valueManual: 'axes',
  valueMin: 'axes',
  valueMax: 'axes',
  showYAxis: 'axes',
  xAxisPosition: 'axes',
}

// how the marks are drawn (size, stroke, opacity), as opposed to layout and sorting
const MARKS = new Set([
  'dotsDiameter', 'maxDiameter', 'keepInsideAxes', 'minDiameter', 'diameter', 'barsWidth', 'barPadding',
  'showStroke', 'strokeWidth', 'strokeOpacity', 'fillOpacity', 'linksOpacity', 'linkOpacity',
  'groupOpacity', 'groupStrokeWidth', 'showPoints', 'pointsJitter', 'pointsColored', 'showQuartiles', 'summaryLine', 'whiskersDashed', 'capWidth', 'errorWidth', 'showDots', 'nodesWidth', 'nodeSize',
  'showHeads', 'headRadius', 'ringWidth', 'arcTichkness', 'rounding', 'innerDiameter', 'chordOpacity', 'roundedEnds',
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
  colors: ['palette', 'paletteReverse', 'customColors', 'colorsByCategory', 'highlight', 'highlightRest', 'fillOpacity', 'background'],
  text: ['title', 'subtitle', 'caption', 'titleSize', 'titleAlign', 'textColor', 'fontFamily', 'fontScale', 'legendFontScale', 'labels', 'categoryOrder', 'panelLabel', 'panelLabelSize', 'showDataLabels'],
  size: ['fitCanvas', 'padding', 'borderShow', 'borderColor', 'borderWidth'],
  axes: ['axisLines', 'axisTicks', 'axisValues', 'axisWidth', 'axisColor', 'axisFontScale', 'axisTitleScale', 'axisTitleX', 'axisTitleY', 'axisTextColor', 'axisGrid', 'gridColor', 'gridWidth', 'gridDash', 'decimalMark', 'decimals'],
  marks: ['barRadius', 'barCorners', 'shapeStroke', 'shapeStrokeColor', 'shapeStrokeMatch', 'shapeStrokeDarken', 'patterns', 'patternsByCategory'],
  legend: ['legendPosition', 'legendTitle', 'legendOrder', 'legendColumns', 'legendSpacing'],
}

// Options that only mean something when a variable is chosen. The charts declare some of
// them (requiredDimensions); the rest follow from the option's group, so every chart with
// a "series" variable hides its series options until one is chosen, and so on.
const LABEL_IDS = new Set(['labelStyles', 'showLabelsOutline', 'autoHideLabels'])
const NEEDS_BY_ID = {
  showSeriesLabels: 'series', // the pie chart files it under labels
  showPoints: { 'rawgraphs.bubblechart': 'connectedBy' }, // dots on the connecting lines
  dotsDiameter: { 'rawgraphs.bubblechart': 'connectedBy' },
}

// options of a chart the panel does not offer: another control already does the job
const HIDDEN = {
  'rawgraphs.bubblechart': new Set(['showStroke']), // the Outline slider of the Shapes page covers it
}

/** @returns {string[]} variables (dimension ids) an option needs before it does anything */
export function optionNeeds(id, def = {}, chart) {
  const dims = new Set(((chart && chart.dimensions) || []).map((d) => d.id))
  const out = new Set(def.requiredDimensions || [])
  if (String(def.group || '').toLowerCase() === 'series' && id !== 'sortArcsBy' && dims.has('series')) out.add('series')
  if (LABEL_IDS.has(id) && dims.has('label')) out.add('label')
  const byId = NEEDS_BY_ID[id]
  const need = byId && (typeof byId === 'string' ? byId : byId[chart && chart.metadata && chart.metadata.id])
  if (need && dims.has(need)) out.add(need)
  return [...out]
}

const NEEDS_ABSENT = { showLeafNames: 'label' } // option -> variable that replaces it

const isMapped = (mapping, dim) => {
  const m = mapping && mapping[dim]
  return !!(m && Array.isArray(m.value) ? m.value.length : m && m.value)
}

/** False when the option needs a variable that is not chosen: the panel does not show it. */
export function optionApplies(id, def, chart, mapping) {
  const hidden = chart && chart.metadata && HIDDEN[chart.metadata.id]
  if (hidden && hidden.has(id)) return false
  if (!mapping) return true
  // an option for when a variable is NOT chosen (names taken from the last level instead of a Label)
  if (NEEDS_ABSENT[id] && isMapped(mapping, NEEDS_ABSENT[id])) return false
  return optionNeeds(id, def, chart).every((dim) => isMapped(mapping, dim))
}

/**
 * @param {object} chart
 * @param {object} [mapping] when given, options that need a variable not chosen are left out
 * @returns {Object<string, string[]>} option ids of a chart, by category
 */
export function optionsByCategory(chart, mapping) {
  const config = getOptionsConfig(chart && chart.visualOptions)
  const out = {}
  Object.keys(config).forEach((id) => {
    if (mapping && !optionApplies(id, config[id], chart, mapping)) return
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
