import { inferTypes, parseDataset, getOptionsConfig, getEnabledOptions } from '@rawgraphs/rawgraphs-core'
import * as d3 from 'd3'
import charts from '../charts'
import { renderChart, defaultVisualOptions } from '../biochartist/render'
import { DEFAULT_STYLE } from '../biochartist/globalStyle'
import { inferTypesWithDates } from '../biochartist/dataOps'
import { buildDimensionMapping } from '../biochartist/autoMap'
import { templateTable } from '../biochartist/templates'
import { SAMPLES } from '../biochartist/samples'

const host = document.getElementById('host')
window.chartIds = charts.map((c) => c.metadata.id)

async function load(chart) {
  const id = chart.metadata.id
  const sample = SAMPLES.find((s) => s.chartId === id)
  let rows, map, src
  if (sample) {
    const text = await (await fetch(sample.url)).text()
    rows = d3.dsvFormat(sample.delimiter || ',').parse(text)
    map = sample.map
    src = 'sample'
  } else {
    const t = templateTable(id, 'en')
    if (!t) return null
    rows = t.rows
    map = t.map
    src = 'template'
  }
  const opts = { locale: 'en-US', decimal: '.', group: '', dateLocale: undefined }
  const types = inferTypesWithDates(inferTypes, rows, opts)
  const data = parseDataset(rows, types, opts)
  const mapping = {}
  Object.entries(map).forEach(([dimId, cols]) => {
    const dim = chart.dimensions.find((d) => d.id === dimId)
    if (dim && cols.every((c) => c in data.dataTypes)) mapping[dimId] = buildDimensionMapping(dim, cols, data.dataTypes)
  })
  return { data, mapping, src, rows }
}

const sig = (node) => {
  const s = node.querySelector('svg')
  return s ? s.outerHTML.replace(/ig-pattern-\d+/g, 'P').replace(/clip-?[Pp]ath[-\w]*\d+/g, 'C') : ''
}

function draw(chart, ctx, visualOptions, style) {
  host.innerHTML = ''
  const node = document.createElement('div')
  host.appendChild(node)
  const r = renderChart(node, { chart, data: ctx.data, mapping: ctx.mapping, visualOptions, style: { ...DEFAULT_STYLE, ...style } })
  return { r, node, sig: sig(node) }
}

const STYLE_PROBES = [
  ['palette=okabe', { palette: 'okabe' }],
  ['palette+reverse', { palette: 'okabe', paletteReverse: true }, { palette: 'okabe' }],
  ['colorsByCategory', 'cat'],
  ['fillOpacity=40', { fillOpacity: 40 }],
  ['background', { background: '#ffe9b0' }],
  ['barRadius=8', { barRadius: 8 }],
  ['panelLabel=A', { panelLabel: 'A' }],
  ['axisWidth=4', { axisWidth: 4 }],
  ['axisColor=red', { axisColor: '#ff0000' }],
  ['axisFontScale=160', { axisFontScale: 160 }],
  ['axisGrid=y', { axisGrid: 'y' }],
  ['axisGrid=x', { axisGrid: 'x' }],
  ['gridColor', { axisGrid: 'both', gridColor: '#ff0000' }, { axisGrid: 'both' }],
  ['gridDash=dashed', { axisGrid: 'both', gridDash: 'dashed' }, { axisGrid: 'both' }],
  ['decimalMark=comma', { decimalMark: 'comma' }],
  ['decimals=2', { decimals: '2' }],
  ['shapeStroke=3', { shapeStroke: 3 }],
  ['shapeStrokeColor', { shapeStroke: 3, shapeStrokeColor: '#ff0000' }, { shapeStroke: 3 }],
  ['patterns', { patterns: true }],
  ['legend=bottom', { legendPosition: 'bottom' }, null, { showLegend: true }],
  ['legend=top', { legendPosition: 'top' }, null, { showLegend: true }],
  ['legend=inside', { legendPosition: 'inside' }, null, { showLegend: true }],
  ['title', { title: 'Titulo' }],
  ['subtitle', { subtitle: 'Sub' }],
  ['caption', { caption: 'Pie' }],
  ['titleSize', { title: 'Titulo', titleSize: 40 }, { title: 'Titulo' }],
  ['titleAlign=center', { title: 'Titulo', titleAlign: 'center' }, { title: 'Titulo' }],
  ['textColor', { textColor: '#ff0000' }],
  ['fontFamily=Georgia', { fontFamily: 'Georgia, serif' }],
  ['fontScale=150', { fontScale: 150 }],
  ['border', { borderShow: true }],
  ['padding=30', { padding: 30 }],
  ['labels(rename)', 'label'],
  ['categoryOrder', 'order'],
]

function altValue(def, cur) {
  if (def.type === 'color') return '#ffe9b0'
  if (def.type === 'boolean') return !cur
  if (def.type === 'number') {
    const base = Number(cur) || 0
    let v = base === 0 ? 10 : Math.round(base * 1.6 * 100) / 100
    if (def.max !== undefined && v > def.max) v = def.min !== undefined ? def.min : base / 2
    return v
  }
  if (def.type === 'text') {
    if (Array.isArray(def.options)) {
      return def.options.map((o) => (typeof o === 'object' ? o.value : o)).filter((v) => v !== cur)
    }
    return cur ? cur + 'x' : 'x'
  }
  return undefined
}

window.runChart = async function (id) {
  const chart = charts.find((c) => c.metadata.id === id)
  const out = { id, source: null, error: null, base: null, styleNoEffect: [], optNoEffect: [], optErrors: [], optOk: [], styleErrors: [], noisy: false, skipped: [] }
  try {
    const ctx = await load(chart)
    if (!ctx) { out.error = 'no data'; return out }
    out.source = ctx.src
    out.mapping = Object.fromEntries(Object.entries(ctx.mapping).map(([k, v]) => [k, v.value]))
    const defaults = defaultVisualOptions(chart, ctx.mapping)
    const b1 = draw(chart, ctx, {}, {})
    if (b1.r.error) { out.error = b1.r.error; return out }
    const b2 = draw(chart, ctx, {}, {})
    out.noisy = b1.sig !== b2.sig
    out.base = { cats: b1.r.colors ? b1.r.colors.items.length : 0, hasAxes: b1.r.hasAxes, len: b1.sig.length }
    const baseSig = b1.sig
    const wrapSig = draw(chart, ctx, {}, { borderColor: '#000001' }).sig
    for (const [name, probe, pre, vo] of STYLE_PROBES) {
      try {
        let style = probe
        let ref = wrapSig
        if (probe === 'cat') {
          const items = b1.r.colors && b1.r.colors.items
          if (!items || !items.length) { out.skipped.push(name + ' (sin categorías de color)'); continue }
          style = { colorsByCategory: { [items[0].name]: '#ff00ff' } }
        } else if (probe === 'label') {
          const txt = [...b1.node.querySelectorAll('text')].map((x) => x.textContent.trim()).find((x) => x && !/^[\d.,\-\s%]+$/.test(x))
          if (!txt) { out.skipped.push(name); continue }
          style = { labels: { [txt]: 'RENOMBRADO' } }
        } else if (probe === 'order') {
          const items = b1.r.colors && b1.r.colors.items
          if (!items || items.length < 2) { out.skipped.push(name + ' (sin categorías)'); continue }
          const field = b1.r.colors.field
          if (!field) { out.skipped.push(name + ' (sin campo)'); continue }
          style = { categoryOrder: { [field]: items.map((i) => i.name).reverse() } }
        }
        if (vo) ref = draw(chart, ctx, vo, { borderColor: '#000001' }).sig
        if (pre) ref = draw(chart, ctx, {}, pre).sig
        const d = draw(chart, ctx, vo || {}, style)
        if (d.r.error) out.styleErrors.push(name + ': ' + d.r.error)
        else if (d.sig === ref) out.styleNoEffect.push(name)
      } catch (e) { out.styleErrors.push(name + ': ' + e.message) }
    }
    const config = getOptionsConfig(chart.visualOptions)
    const enabled = getEnabledOptions(config, defaults, ctx.mapping)
    for (const key of Object.keys(config)) {
      const def = config[key]
      if (def.type === 'colorScale') continue
      if (!enabled[key]) { out.skipped.push(key + ' (desactivada por defecto)'); continue }
      const alts = [].concat(altValue(def, defaults[key]))
      let changed = false
      let err = null
      for (const alt of alts) {
        if (alt === undefined) continue
        try {
          const d = draw(chart, ctx, { [key]: alt }, {})
          if (d.r.error) { err = String(alt) + ' → ' + d.r.error; continue }
          if (d.sig !== baseSig) { changed = true; break }
        } catch (e) { err = e.message }
      }
      if (err && !changed) out.optErrors.push(key + ': ' + err)
      else if (!changed) out.optNoEffect.push(key + ' [' + def.type + (def.group ? ',' + def.group : '') + ']')
      else out.optOk.push(key)
    }
  } catch (e) { out.error = e.stack || String(e) }
  return out
}
window.harnessReady = true
window.debugDraw = async function (id, vo, style, spec) {
  const chart = charts.find((c) => c.metadata.id === id)
  let ctx = await load(chart)
  if (spec) {
    // spec: { dimension: [[columns], [aggregations]] } replaces the example's mapping
    const mapping = {}
    Object.entries(spec).forEach(([dimId, [cols, aggs]]) => {
      const dim = chart.dimensions.find((d) => d.id === dimId)
      mapping[dimId] = buildDimensionMapping(dim, cols, ctx.data.dataTypes, aggs)
    })
    ctx = { ...ctx, mapping }
  }
  const d = draw(chart, ctx, vo || {}, style || {})
  return { error: d.r.error, svg: d.sig }
}
// compares each bar's drawn size with the value the axis says it has
window.checkScale = async function (id, spec, vo) {
  const chart = charts.find((c) => c.metadata.id === id)
  const ctx = await load(chart)
  const mapping = {}
  Object.entries(spec).forEach(([dimId, [cols, aggs]]) => {
    const dim = chart.dimensions.find((d) => d.id === dimId)
    mapping[dimId] = buildDimensionMapping(dim, cols, ctx.data.dataTypes, aggs)
  })
  const c2 = { ...ctx, mapping }
  const d = draw(chart, c2, vo || {}, {})
  if (d.r.error) return { error: d.r.error }
  const svg = host.querySelector('svg')
  const horizontal = vo && vo.barsOrientation === 'horizontal'
  const ticks = [...svg.querySelectorAll('#yAxis .tick, g[id=yAxis] .tick')].map((t) => {
    const m = /translate\(([-\d.e]+),\s*([-\d.e]+)\)/.exec(t.getAttribute('transform'))
    return { v: parseFloat(t.textContent.replace(/,/g, '')), pos: horizontal ? +m[1] : +m[2] }
  })
  const xticks = [...svg.querySelectorAll('#xAxis .tick')].map((t) => {
    const m = /translate\(([-\d.e]+),\s*([-\d.e]+)\)/.exec(t.getAttribute('transform'))
    return { v: parseFloat(t.textContent.replace(/,/g, '')), pos: +m[1] }
  })
  const axis = horizontal ? xticks : ticks
  const bars = [...svg.querySelectorAll('.bars rect')].map((r) => ({
    id: r.getAttribute('id'),
    top: +r.getAttribute('y'), h: +r.getAttribute('height'), x: +r.getAttribute('x'), w: +r.getAttribute('width'),
  }))
  return { axis: axis.filter((t) => !isNaN(t.v)), bars, rows: d.r.mappedData && d.r.mappedData.length, sample: d.r.mappedData && JSON.stringify(d.r.mappedData.slice(0, 3)) }
}
window.dumpOptions = function () {
  return charts.map((c) => {
    const cfg = getOptionsConfig(c.visualOptions)
    return {
      id: c.metadata.id,
      dims: c.dimensions.map((d) => d.id),
      opts: Object.entries(cfg).map(([k, d]) => ({ k, g: d.group || '', t: d.type, req: d.requiredDimensions || null, dis: d.disabled ? Object.keys(d.disabled).join('+') : null })),
    }
  })
}
