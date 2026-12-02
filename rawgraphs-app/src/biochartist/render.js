// Draws a chart into a DOM node (full editor canvas or small gallery preview).
import {
  chart as rawChart,
  getOptionsConfig,
  getDefaultOptionsValues,
} from '@rawgraphs/rawgraphs-core'
import { tagParts } from './labelDrag'
import { drawAnnotations } from './annotations'
import { fitToCanvas } from './fitCanvas'
import { applyGlobalStyle, hasContinuousScale, isNeutral, parseRgb, strokeFor } from './globalStyle'
import { translate } from './i18n'

export function defaultVisualOptions(chart, mapping) {
  return getDefaultOptionsValues(getOptionsConfig(chart.visualOptions), mapping)
}

/**
 * The chart's categories and the colour it gives each one, read from its own
 * (already resolved) colour scale. Only plain category scales count: a
 * gradient over numbers or dates, or a repeated scale, gives null.
 * @returns {{field: string|null, items: {name: string, color: string}[]}|null}
 */
export function colorCategories(viz, mappedData, mapping) {
  try {
    const { optionsConfig, optionsValues } = viz._getOptions(mappedData)
    const id = Object.keys(optionsConfig).find((k) => optionsConfig[k].type === 'colorScale' && !optionsConfig[k].repeatFor)
    const scale = id && optionsValues[id]
    // d3 ordinal scales have no ticks() or interpolator()
    if (!scale || typeof scale.domain !== 'function' || scale.ticks || scale.interpolator) return null
    const domain = scale.domain()
    if (!domain.length) return null
    const def = optionsConfig[id]
    const value = def.dimension && mapping[def.dimension] && mapping[def.dimension].value
    const field = Array.isArray(value) ? value.join(', ') : value || null
    return { field, items: domain.map((d) => ({ name: String(d), color: scale(d) })) }
  } catch (e) {
    return null
  }
}

/**
 * Rows reordered so the chosen categories come first, in the chosen order
 * (style.categoryOrder: { column: [values] }). Charts that keep the order of
 * appearance draw groups, bars and legends in that order. Other rows keep
 * their place; the original array is not touched.
 */
export function orderRows(rows, order) {
  const cols = Object.keys(order || {}).filter((c) => Array.isArray(order[c]) && order[c].length)
  if (!cols.length || !Array.isArray(rows)) return rows
  const ranks = cols.map((c) => new Map(order[c].map((v, i) => [String(v), i])))
  const rank = (row, k) => {
    const r = ranks[k].get(String(row[cols[k]]))
    return r === undefined ? Number.MAX_SAFE_INTEGER : r
  }
  return rows
    .map((row, i) => [row, i])
    .sort((a, b) => {
      for (let k = 0; k < cols.length; k++) {
        const d = rank(a[0], k) - rank(b[0], k)
        if (d) return d
      }
      return a[1] - b[1]
    })
    .map(([row]) => row)
}

/**
 * The note a chart writes under the figure ("Mean ± SD (n = 6)") in the
 * language of the app; the chart only knows English.
 */
export function translateNotes(node, lang) {
  node.querySelectorAll('text.ig-note').forEach((t) => {
    const kind = t.getAttribute('data-error')
    const n = t.getAttribute('data-n')
    const test = t.getAttribute('data-test')
    let text = translate(lang, kind && kind !== 'none' ? `note.mean.${kind}` : 'note.mean', { n })
    if (test && test !== 'none') {
      text += ' · ' + translate(lang, `note.test.${test}`)
      if (t.getAttribute('data-stars') !== '0') text += ': ' + translate(lang, 'note.stars')
    }
    t.textContent = text
  })
  // the test a box plot or a violin names under the figure
  node.querySelectorAll('text.ig-sig-note').forEach((t) => {
    const tests = (t.getAttribute('data-test') || '').split(',').filter(Boolean)
    let text = tests.map((k) => translate(lang, `note.test.${k}`)).join(' / ')
    if (t.getAttribute('data-stars') !== '0') text += ': ' + translate(lang, 'note.stars')
    t.textContent = text
  })
  node.querySelectorAll('text.ig-hist-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'hist.y.' + t.getAttribute('data-measure'))
  })
  node.querySelectorAll('text.ig-rank-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'rank.y.' + t.getAttribute('data-measure'))
  })
  node.querySelectorAll('text.ig-rank-xlabel').forEach((t) => {
    t.textContent = translate(lang, 'rank.x')
  })
  node.querySelectorAll('text.ig-forest-summary-label').forEach((t) => {
    t.textContent = translate(lang, 'forest.' + t.getAttribute('data-model'))
  })
  node.querySelectorAll('text.ig-forest-het').forEach((t) => {
    const p = Number(t.getAttribute('data-p'))
    t.textContent = translate(lang, 'forest.het', {
      q: Number(t.getAttribute('data-q')).toFixed(2),
      df: t.getAttribute('data-df'),
      p: p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`,
      i2: Math.round(Number(t.getAttribute('data-i2')) * 100),
    })
  })
  node.querySelectorAll('text.ig-ba-xlabel, text.ig-ba-ylabel').forEach((t) => {
    const key = t.classList.contains('ig-ba-xlabel') ? 'ba.xlabel' : t.getAttribute('data-percent') === '1' ? 'ba.ylabel.percent' : 'ba.ylabel'
    t.textContent = translate(lang, key, { a: t.getAttribute('data-a'), b: t.getAttribute('data-b') })
  })
  node.querySelectorAll('text.ig-ba-name').forEach((t) => {
    t.textContent = translate(lang, 'ba.' + t.getAttribute('data-kind'), { k: t.getAttribute('data-k') })
  })
  node.querySelectorAll('text.ig-qq-xlabel').forEach((t) => {
    t.textContent = translate(lang, 'qq.xlabel')
  })
  ;['xlabel', 'ylabel', 'message'].forEach((part) => {
    node.querySelectorAll(`text.ig-roc-${part}`).forEach((t) => {
      t.textContent = translate(lang, `roc.${part}`)
    })
  })
  ;['xlabel', 'ylabel'].forEach((part) => {
    node.querySelectorAll(`text.ig-pr-${part}`).forEach((t) => {
      t.textContent = translate(lang, `pr.${part}`)
    })
  })
  node.querySelectorAll('text.ig-pr-ap').forEach((t) => {
    t.textContent = translate(lang, 'pr.ap', { name: t.getAttribute('data-name'), ap: Number(t.getAttribute('data-ap')).toFixed(3) })
  })
  node.querySelectorAll('text.ig-pr-cut').forEach((t) => {
    t.textContent = translate(lang, 'pr.cut', {
      sign: t.getAttribute('data-sign'),
      cut: String(+Number(t.getAttribute('data-cut')).toPrecision(4)),
      prec: Number(t.getAttribute('data-prec')).toFixed(2),
      rec: Number(t.getAttribute('data-rec')).toFixed(2),
    })
  })
  node.querySelectorAll('text.ig-roc-auc').forEach((t) => {
    const fixed = (name) => Number(t.getAttribute(`data-${name}`)).toFixed(3)
    let text = translate(lang, 'roc.auc', { name: t.getAttribute('data-name'), auc: fixed('auc') })
    if (Number.isFinite(Number(t.getAttribute('data-lower')))) text += ' ' + translate(lang, 'roc.ci', { lower: fixed('lower'), upper: fixed('upper') })
    t.textContent = text
  })
  node.querySelectorAll('text.ig-roc-cut').forEach((t) => {
    t.textContent = translate(lang, 'roc.cut', {
      sign: t.getAttribute('data-sign'),
      cut: String(+Number(t.getAttribute('data-cut')).toPrecision(4)),
      sens: Number(t.getAttribute('data-sens')).toFixed(2),
      spec: Number(t.getAttribute('data-spec')).toFixed(2),
    })
  })
  node.querySelectorAll('text.ig-roc-note').forEach((t) => {
    const [positive, pos, neg] = ['positive', 'pos', 'neg'].map((k) => t.getAttribute(`data-${k}`))
    t.textContent = translate(lang, 'roc.note', { positive, pos, neg })
  })
  const pValue = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)
  // a line that starts with the name of its group, when there are groups
  const named = (t, text) => (t.getAttribute('data-name') ? `${t.getAttribute('data-name')}: ${text}` : text)
  node.querySelectorAll('text.ig-km-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'km.ylabel.' + t.getAttribute('data-kind'))
  })
  node.querySelectorAll('text.ig-km-risk-title').forEach((t) => {
    t.textContent = translate(lang, 'km.risk')
  })
  node.querySelectorAll('text.ig-km-summary').forEach((t) => {
    const median = t.getAttribute('data-median')
    const values = { median, events: t.getAttribute('data-events'), n: t.getAttribute('data-n') }
    t.textContent = named(t, translate(lang, median ? 'km.median' : 'km.median.none', values))
  })
  node.querySelectorAll('text.ig-km-logrank').forEach((t) => {
    t.textContent = translate(lang, 'km.logrank', {
      chi: Number(t.getAttribute('data-chi')).toFixed(2),
      df: t.getAttribute('data-df'),
      p: pValue(Number(t.getAttribute('data-p'))),
    })
  })
  ;[['message', 'message'], ['scree-title', 'scree'], ['scree-axis', 'component']].forEach(([cls, key]) => {
    node.querySelectorAll(`text.ig-biplot-${cls}`).forEach((t) => {
      t.textContent = translate(lang, `biplot.${key}`)
    })
  })
  node.querySelectorAll('text.ig-dose-result').forEach((t) => {
    if (!t.hasAttribute('data-ec50')) {
      t.textContent = named(t, translate(lang, 'dose.fail'))
      return
    }
    const number = (k) => Number(t.getAttribute(`data-${k}`))
    const short = (k) => String(+number(k).toPrecision(3))
    let text = translate(lang, 'dose.fit', { label: t.getAttribute('data-label'), ec50: short('ec50') })
    if (Number.isFinite(number('lower')) && Number.isFinite(number('upper'))) text += ' ' + translate(lang, 'dose.ci', { lower: short('lower'), upper: short('upper') })
    if (t.getAttribute('data-inside') === '0') text += translate(lang, 'dose.outside')
    t.textContent = named(t, `${text}; Hill = ${number('hill').toFixed(2)}; R² = ${number('r2').toFixed(3)}`)
  })
  node.querySelectorAll('text.ig-roc-delong').forEach((t) => {
    const p = Number(t.getAttribute('data-p'))
    t.textContent = translate(lang, 'roc.delong', {
      a: t.getAttribute('data-a'),
      b: t.getAttribute('data-b'),
      z: Number(t.getAttribute('data-z')).toFixed(2),
      p: p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`,
      kind: translate(lang, t.getAttribute('data-paired') === '1' ? 'roc.paired' : 'roc.independent'),
    })
  })
  node.querySelectorAll('text.ig-manhattan-xlabel').forEach((t) => {
    t.textContent = translate(lang, 'manhattan.xlabel')
  })
  ;[
    'diversity-xlabel',
    'diversity-ylabel',
    'activity-xlabel',
    'activity-ylabel',
    'activity-message',
    'rose-message',
    'climate-message',
  ].forEach((name) => {
    node.querySelectorAll(`text.ig-${name}`).forEach((t) => {
      t.textContent = translate(lang, name.replace('-', '.'))
    })
  })
  node.querySelectorAll('text.ig-corr-note').forEach((t) => {
    const method = t.getAttribute('data-method') === 'spearman' ? 'Spearman' : 'Pearson'
    const parts = [`${method} · n = ${t.getAttribute('data-n')}`]
    if (t.getAttribute('data-stars') !== '0') parts.push(translate(lang, 'note.stars'))
    const adjust = t.getAttribute('data-adjust')
    if (adjust !== 'none') parts.push(translate(lang, `corr.${adjust}`))
    t.textContent = parts.join(' · ')
  })
  node.querySelectorAll('text.ig-activity-overlap').forEach((t) => {
    const fixed = (name) => Number(t.getAttribute(`data-${name}`)).toFixed(2)
    t.textContent = translate(lang, 'activity.overlap', {
      a: t.getAttribute('data-a'),
      b: t.getAttribute('data-b'),
      estimator: t.getAttribute('data-estimator'),
      value: fixed('value'),
      lower: fixed('lower'),
      upper: fixed('upper'),
    })
  })
  const listed = (key, i) => translate(lang, key).split(',')[i]
  const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  node.querySelectorAll('text.ig-rose-name[data-compass]').forEach((t) => {
    t.textContent = listed('rose.compass', COMPASS.indexOf(t.getAttribute('data-compass')))
  })
  node.querySelectorAll('text.ig-rose-name[data-month]').forEach((t) => {
    t.textContent = listed('month.names', Number(t.getAttribute('data-month')))
  })
  node.querySelectorAll('text.ig-rose-stats').forEach((t) => {
    const p = Number(t.getAttribute('data-p'))
    let mean = t.getAttribute('data-mean')
    if (t.getAttribute('data-unit') === 'months') {
      mean = listed('month.names', translate('en', 'month.names').split(',').indexOf(mean))
    }
    t.textContent = translate(lang, 'rose.stats', {
      n: t.getAttribute('data-n'),
      mean,
      r: Number(t.getAttribute('data-r')).toFixed(2),
      p: p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`,
    })
  })
  node.querySelectorAll('text.ig-climate-month').forEach((t) => {
    t.textContent = listed('month.initials', Number(t.getAttribute('data-month')))
  })
  node.querySelectorAll('text.ig-climate-summary').forEach((t) => {
    t.textContent = translate(lang, 'climate.summary', {
      t: Number(t.getAttribute('data-t')).toFixed(1),
      p: Math.round(Number(t.getAttribute('data-p'))),
    })
  })
  node.querySelectorAll('text.ig-volcano-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'volcano.ylabel')
  })
  node.querySelectorAll('text.ig-volcano-message').forEach((t) => {
    t.textContent = translate(lang, 'volcano.message.' + t.getAttribute('data-kind'), { n: t.getAttribute('data-n') })
  })
  node.querySelectorAll('text.ig-volcano-note').forEach((t) => {
    const get = (name) => t.getAttribute(`data-${name}`)
    const say = (key) =>
      translate(lang, `volcano.${key}`, {
        to: get('to'),
        from: get('from'),
        nto: get('nto'),
        nfrom: get('nfrom'),
        count: get('count'),
        left: get('left'),
        unusable: get('unusable'),
      })
    let parts = [say(`test.${get('test')}`), say(`adjust.${get('adjust')}`)]
    if (t.classList.contains('ig-volcano-note-2')) {
      parts = [say('groups'), say('count') + (get('left') !== '0' ? `, ${say('left')}` : '')]
      if (get('unusable') !== '0') parts.push(say('unusable'))
    }
    t.textContent = parts.join(' · ')
  })
  node.querySelectorAll('text.ig-pyramid-xlabel').forEach((t) => {
    t.textContent = translate(lang, 'pyramid.xlabel.' + t.getAttribute('data-measure'))
  })
  node.querySelectorAll('text.ig-pyramid-message').forEach((t) => {
    t.textContent = translate(lang, 'pyramid.message', { n: t.getAttribute('data-n') })
  })
  node.querySelectorAll('text.ig-funnel-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'funnel.ylabel')
  })
  node.querySelectorAll('text.ig-funnel-message').forEach((t) => {
    t.textContent = translate(lang, 'funnel.message.' + t.getAttribute('data-kind'))
  })
  node.querySelectorAll('text.ig-funnel-pooled').forEach((t) => {
    const get = (name) => t.getAttribute(`data-${name}`)
    t.textContent = `${translate(lang, 'forest.' + get('model'))}: ${get('estimate')} [${get('lower')}, ${get('upper')}] · k = ${get('k')}`
  })
  node.querySelectorAll('text.ig-funnel-egger').forEach((t) => {
    const p = Number(t.getAttribute('data-p'))
    t.textContent = translate(lang, 'funnel.egger', {
      intercept: t.getAttribute('data-intercept'),
      t: t.getAttribute('data-t'),
      df: t.getAttribute('data-df'),
      p: p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`,
    })
  })
  node.querySelectorAll('text.ig-funnel-few').forEach((t) => {
    t.textContent = translate(lang, 'funnel.few')
  })
  node.querySelectorAll('text.ig-ord-message').forEach((t) => {
    t.textContent = translate(lang, 'ord.message.' + t.getAttribute('data-kind'), { n: t.getAttribute('data-n') })
  })
  node.querySelectorAll('text.ig-ord-note').forEach((t) => {
    const get = (name) => t.getAttribute(`data-${name}`)
    const pText = (p) => Number(p).toFixed(Number(p) < 0.01 ? 4 : 3)
    if (t.classList.contains('ig-ord-note-3')) {
      const spread = JSON.parse(get('spread') || '[]').map(([g, m]) => `${g} ${m}`).join(', ')
      t.textContent = translate(lang, 'ord.note3', { f: get('f'), p: pText(get('p')), spread })
      return
    }
    if (t.classList.contains('ig-ord-pair')) {
      t.textContent = translate(lang, 'ord.pair', { a: get('a'), b: get('b'), f: get('f'), r2: get('r2'), p: pText(get('p')), adjust: translate(lang, 'ord.adjust.' + get('adjust')) })
      return
    }
    if (t.classList.contains('ig-ord-note-2')) {
      t.textContent = translate(lang, 'ord.note2', { f: get('f'), r2: get('r2'), p: Number(get('p')).toFixed(Number(get('p')) < 0.01 ? 4 : 3), perms: get('perms') })
      return
    }
    const transform = get('transform') && get('transform') !== 'none' ? `, ${translate(lang, 'ord.transform.' + get('transform'))}` : ''
    const parts = [
      translate(lang, 'ord.note1', {
        method: get('method') === 'nmds' ? 'NMDS' : 'PCoA',
        distance: translate(lang, 'ord.dist.' + get('distance')),
        transform,
        n: get('n'),
        species: get('species'),
      }),
    ]
    if (get('stress')) parts.push(translate(lang, 'ord.stress', { stress: get('stress') }))
    t.textContent = parts.join(' · ')
  })
  node.querySelectorAll('text.ig-conf-message').forEach((t) => {
    t.textContent = translate(lang, 'conf.message')
  })
  ;['xlabel', 'ylabel'].forEach((part) => {
    node.querySelectorAll(`text.ig-conf-${part}`).forEach((t) => {
      t.textContent = translate(lang, part === 'xlabel' ? 'conf.predicted' : 'conf.actual', { name: t.getAttribute('data-name') })
    })
  })
  node.querySelectorAll('text.ig-conf-head').forEach((t) => {
    t.textContent = translate(lang, 'conf.' + t.getAttribute('data-key'))
  })
  node.querySelectorAll('text.ig-conf-note').forEach((t) => {
    const get = (name) => t.getAttribute(`data-${name}`)
    t.textContent = translate(lang, 'conf.note', { acc: get('acc'), bacc: get('bacc'), kappa: get('kappa'), f1: get('f1'), n: get('n') })
  })
  // ternary, mosaic, regression diagnostics, waterfall and swimmer
  const pt = (v) => {
    const p = Number(v)
    return p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 4 : 3)}`
  }
  const each = (selector, f) => node.querySelectorAll(selector).forEach((t) => f(t, (name) => t.getAttribute(`data-${name}`)))
  ;['tern', 'mos', 'rd', 'wf', 'sw'].forEach((k) => each(`text.ig-${k}-message`, (t) => (t.textContent = translate(lang, `${k}.message`))))
  each('text.ig-tern-note', (t, get) => {
    const parts = [translate(lang, 'tern.n', { n: get('n') })]
    if (Number(get('dropped'))) parts.push(translate(lang, 'tern.dropped', { n: get('dropped') }))
    if (get('centre') !== 'none') parts.push(translate(lang, `tern.centre.${get('centre')}`))
    t.textContent = parts.join(' · ')
  })
  each('text.ig-mos-key-title', (t) => (t.textContent = translate(lang, 'mos.residual')))
  each('text.ig-mos-key-step', (t, get) => (t.textContent = get('key').replace(' to ', ` ${translate(lang, 'mos.to')} `)))
  each('text.ig-mos-chi2', (t, get) => {
    const yates = get('yates') === '1' ? translate(lang, 'mos.yates') : ''
    t.textContent = translate(lang, 'mos.chi2', { chi2: get('chi2'), df: get('df'), p: pt(get('p')) + yates, v: get('v'), n: get('n') })
  })
  each('text.ig-mos-fisher', (t, get) => {
    t.textContent = translate(lang, 'mos.fisher', { p: pt(get('p')), or: get('or') === 'Infinity' ? '∞' : get('or') })
  })
  each('text.ig-mos-warn', (t, get) => (t.textContent = translate(lang, 'mos.warn', { share: get('share') })))
  each('text.ig-rd-title', (t, get) => (t.textContent = translate(lang, `rd.${get('key')}`)))
  each('text.ig-rd-axis', (t, get) => (t.textContent = translate(lang, `rd.${get('key')}`)))
  each('text.ig-rd-note-1', (t, get) => {
    const key = Number(get('k')) === 1 ? 'rd.note1.one' : 'rd.note1'
    t.textContent = translate(lang, key, { n: get('n'), k: get('k'), r2: get('r2'), adj: get('adjr2'), se: get('sigma') })
  })
  each('text.ig-rd-note-2', (t, get) => {
    const parts = []
    if (get('w')) parts.push(translate(lang, 'rd.shapiro', { w: get('w'), p: pt(get('swp')) }))
    if (get('lm')) parts.push(translate(lang, 'rd.bp', { lm: get('lm'), df: get('df'), p: pt(get('bpp')) }))
    parts.push(translate(lang, 'rd.cook', { n: get('cook') }))
    t.textContent = parts.join(' · ')
  })
  each('text.ig-wf-key-item', (t, get) => (t.textContent = translate(lang, `wf.${get('key')}`)))
  each('text.ig-wf-note', (t, get) => {
    const n = Number(get('n'))
    const share = (k) => `${Math.round((100 * Number(k)) / n)} %`
    const signed = (v) => `${Number(v) > 0 ? '+' : ''}${Number(v)} %`
    t.textContent = translate(lang, 'wf.note', {
      n,
      lower: signed(get('lower')),
      upper: signed(get('upper')),
      r: get('responded'),
      rs: share(get('responded')),
      p: get('progressed'),
      ps: share(get('progressed')),
    })
  })
  each('text.ig-sw-key-ongoing', (t) => (t.textContent = translate(lang, 'sw.ongoing')))
  each('text.ig-sw-note', (t, get) => {
    const parts = [translate(lang, 'sw.n', { n: get('n') }), translate(lang, 'sw.median', { m: get('median') })]
    parts.push(translate(lang, 'sw.range', { from: get('min'), to: get('max') }))
    if (get('ongoing') !== null) parts.push(translate(lang, 'sw.ongoingN', { n: get('ongoing') }))
    t.textContent = parts.join(' · ')
  })
  node.querySelectorAll('text.ig-ma-xlabel').forEach((t) => {
    const name = t.getAttribute('data-name')
    t.textContent = !name
      ? translate(lang, 'ma.xlabel.raw')
      : translate(lang, t.getAttribute('data-logged') === '1' ? 'ma.xlabel.name' : 'ma.xlabel.log10', { name })
  })
  node.querySelectorAll('text.ig-ma-ylabel').forEach((t) => {
    t.textContent = translate(lang, 'ma.ylabel', { to: t.getAttribute('data-to'), from: t.getAttribute('data-from') })
  })
  node.querySelectorAll('text.ig-rain-message').forEach((t) => {
    t.textContent = translate(lang, 'rain.message')
  })
  node.querySelectorAll('text.ig-dumbbell-message').forEach((t) => {
    t.textContent = translate(lang, 'dumbbell.message')
  })
  node.querySelectorAll('text.ig-subpies-message').forEach((t) => {
    t.textContent = translate(lang, 'subpies.message')
  })
  node.querySelectorAll('text.ig-subpies-other').forEach((t) => {
    t.textContent = `${translate(lang, 'subpies.others', { n: t.getAttribute('data-others') })} ${t.getAttribute('data-share')}`
  })
  node.querySelectorAll('text.ig-upset-message').forEach((t) => {
    t.textContent = translate(lang, 'note.upset', { found: t.getAttribute('data-found') })
  })
  node.querySelectorAll('text.ig-venn-message').forEach((t) => {
    t.textContent = translate(lang, 'note.venn', { found: t.getAttribute('data-found') })
  })
  node.querySelectorAll('text.ig-rare-note').forEach((t) => {
    const n = t.getAttribute('data-units')
    const reps = Number(t.getAttribute('data-reps'))
    t.textContent =
      translate(lang, 'note.rare', { n }) + (reps > 0 ? ' ' + translate(lang, 'note.rare.ci', { reps }) : '') + ' ' + translate(lang, 'note.rare.sc')
  })
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild)
}

/**
 * @returns {{rawViz: object|null, mappedData: any, error: string|null, palette: object|null}}
 */
export function renderChart(node, { chart, data, mapping, visualOptions, style, lang = 'en' }) {
  clear(node)
  try {
    // an option left empty keeps its default instead of erasing it
    const given = Object.fromEntries(Object.entries(visualOptions || {}).filter(([, v]) => v !== undefined))
    const options = { ...defaultVisualOptions(chart, mapping), ...given }
    // Category colours are chosen in Style, so a category scale always follows the data:
    // a list saved earlier (fewer categories, older mapping) must not truncate it.
    Object.keys(options).forEach((k) => {
      const v = options[k]
      if (v && typeof v === 'object' && v.scaleType === 'ordinal' && v.userScaleValues) {
        const { userScaleValues, ...rest } = v
        options[k] = rest
      }
    })
    const viz = rawChart(chart, {
      data: orderRows(data.dataset, style && style.categoryOrder),
      mapping,
      dataTypes: data.dataTypes,
      visualOptions: options,
    })
    const mappedData = viz._getVizData()
    const rawViz = viz.renderToDOM(node, mappedData)
    // stable keys for the parts, before the style or the language change anything
    tagParts(node.querySelector('svg'))
    translateNotes(node, lang)
    const colors = colorCategories(viz, mappedData, mapping)
    const styled = style ? applyGlobalStyle(node, { ...style, shapeStroke: strokeFor(style, chart.metadata.id) || null }, options, colors) : { palette: null }
    // anything the chart (or a bigger text size) pushed beyond its canvas is brought back inside; the
    // figure's title and frame stay where they are (Style > Size can turn this off)
    if (!style || style.fitCanvas !== false) {
      const drawn = node.querySelector('svg')
      const inner = drawn && Array.from(drawn.children).find((c) => c.getAttribute('class') === 'ig-inner')
      if (inner) fitToCanvas(drawn, { root: inner, width: parseFloat(inner.getAttribute('data-w')), height: parseFloat(inner.getAttribute('data-h')) })
      else fitToCanvas(drawn)
    }
    // the figure editor's own texts, lines, arrows and rectangles go last: over everything, and outside the fitting above
    drawAnnotations(node.querySelector('svg'), style && style.annotations)
    const hasAxes = !!node.querySelector('.domain, .tick')
    // rectangles that are data (not the background, the frame or the legend): rounding applies to them
    const svg = node.querySelector('svg')
    const hasRects =
      !!svg &&
      (!!svg.querySelector('path.ig-bar') ||
      Array.from(svg.querySelectorAll('rect')).some((r) => {
        if (r.closest('#legend') || r.id === 'background' || r.getAttribute('fill') === 'none') return false
        const vb = svg.viewBox && svg.viewBox.baseVal
        const w = parseFloat(svg.getAttribute('width')) || (vb && vb.width) || 0
        return !(w && parseFloat(r.getAttribute('width')) >= w * 0.95)
      }))
    // shapes filled with a data colour (lines and ribbons only have a stroke): outline and patterns act on these
    const hasFills =
      !!svg &&
      Array.from(svg.querySelectorAll('path, rect, circle, ellipse, polygon')).some((el) => {
        if (el.closest('#legend') || el.id === 'background') return false
        const c = parseRgb(getComputedStyle(el).fill)
        return !!c && !isNeutral(...c)
      })
    return { rawViz, mappedData, error: null, palette: styled.palette, colors, hasAxes, hasRects, hasFills, continuous: hasContinuousScale(options) }
  } catch (e) {
    clear(node)
    return { rawViz: null, mappedData: null, error: e.message || String(e), palette: null, colors: null }
  }
}

// A chart whose data do not suit it can draw only a notice ("needs exactly two groups"): the text of
// that notice when it is all that was drawn, else null
export function messageOnly(svg) {
  if (!svg) return null
  const notice = svg.querySelector('text[class*="-message"]')
  if (!notice) return null
  const W = parseFloat(svg.getAttribute('width')) || 0
  const drawn = Array.from(svg.querySelectorAll('path, circle, ellipse, polygon, polyline, line, rect, image')).filter((el) => {
    if (el.closest('defs, clipPath, mask, pattern, symbol, marker')) return false
    if (el.id === 'background') return false
    return !(el.tagName.toLowerCase() === 'rect' && W && parseFloat(el.getAttribute('width')) >= W * 0.98)
  })
  return drawn.length ? null : notice.textContent.trim()
}

/** Small, scalable preview for the chart gallery. */
// The look the previews share with the figure: colours, fill and text (not titles, size or axes)
const THUMB_STYLE_KEYS = ['palette', 'paletteReverse', 'customColors', 'fillOpacity', 'fontFamily', 'textColor']
export const thumbStyle = (style) =>
  Object.fromEntries(THUMB_STYLE_KEYS.filter((k) => style && style[k] !== undefined).map((k) => [k, style[k]]))

export function renderThumbnail(node, chart, data, mapping, style, lang) {
  const result = renderChart(node, {
    chart,
    data,
    mapping,
    visualOptions: { width: 480, height: 340, showLegend: false },
    style: thumbStyle(style),
    lang,
  })
  const svg = node.querySelector('svg')
  result.message = messageOnly(svg)
  if (svg) {
    const w = parseFloat(svg.getAttribute('width')) || 480
    const h = parseFloat(svg.getAttribute('height')) || 340
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  }
  return result
}
