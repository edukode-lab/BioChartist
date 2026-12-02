// Suggests which column goes into which chart variable, from the chart's own
// rules (accepted types, required, multiple), a profile of every column and a
// few common-sense rules per chart (a time axis needs time, a pie needs parts
// measured in the same unit, a chord needs links between the same set of names).
import uniqueId from 'lodash/uniqueId'
import { getDefaultDimensionAggregation } from '@rawgraphs/rawgraphs-core'
import { profileColumns } from './columnProfile'

export const typeOf = (t) => (typeof t === 'string' ? t : t && t.type) || 'string'

const NAME_HINTS = {
  source: /^(source|origen|origin|from|desde|fuente)\b/i,
  target: /^(target|destino|dest|to|hasta)\b/i,
  size: /(value|valor|count|cuenta|conteo|total|abundan|freq|cantidad|regist|record|size|tama[nñ]o|peso|weight|(^|[\s_])n$)/i,
  value: /(value|valor|count|cuenta|conteo|total|abundan|freq|cantidad)/i,
  group: /(group|grupo|type|tipo|class|clase|categor|species|especie|family|familia|region|localidad|status|estado|order|orden)/i,
  color: /(group|grupo|type|tipo|class|clase|categor|family|familia|region|status|estado)/i,
  series: /(group|grupo|type|tipo|species|especie|class|clase)/i,
  bars: /(group|grupo|type|tipo|categor|species|especie|family|familia|region|localidad)/i,
  set: /(set|conjunto|sitio|site|localidad|locality|grupo|group|zona|habitat|ecosistema|ecosystem|region|muestreo)/i,
  element: /(species|especie|\bbin\b|otu|asv|taxon|taxa|tax[oó]n|elemento|element|gene|gen\b|id\b)/i,
  sample: /(sample|muestra|trampa|trap|unidad|unit|parcela|plot|quadrat|cuadrante|transect|evento|event|r[eé]plica|replic)/i,
  species: /(species|especie|\bbin\b|otu|asv|taxon|taxa|tax[oó]n|morfo|haplot|g[eé]nero|genus)/i,
}
Object.assign(NAME_HINTS, {
  effect: /(log2?|fold|change|\bfc\b|efecto|effect|cambio|diferencia)/i,
  pvalue: /(^p$|p[\s_.-]?val|padj|p[\s_.-]?adj|fdr|q[\s_.-]?val|valor[\s_.-]?p)/i,
  methodA: /(m[eé]todo|method|instrument|equipo|observ|manual|calib|caliper|referen)/i,
  methodB: /(m[eé]todo|method|instrument|equipo|observ|autom|imagen|image|nuevo|new)/i,
  outcome: /(outcome|clase|class|diagn|estado|status|resultado|real|condici|presen|enferm|disease)/i,
  score: /(score|puntaje|puntuaci|prob|marker|marcador|pred|conc|index|[ií]ndice)/i,
  duration: /(time|tiempo|duraci|duration|surviv|superviv|follow|seguimiento|d[ií]as|days|semanas|weeks|meses|months|horas|hours)/i,
  event: /(event|evento|status|estado|dead|death|muert|censor|falla|fail)/i,
  dose: /(dose|dosis|conc|concentra)/i,
  subgroup: /(sub[ _-]?(group|grupo|type|tipo|class|clase|categ)|subcat)/i,
  actual: /(actual|real|true|observ|verdad|truth|referenc|clase$|class$)/i,
  average: /(mean|media|average|promedio|basemean|^avg|^a$|nivel|level)/i,
  value2: /(after|despu[eé]s|final|post|second|segund|end$|fin$|nuevo|new)/i,
  predicted: /(pred|estim|clasific|classif|model|asign|assigned)/i,
  age: /(^age|[_ ]age|edad|talla|size|length|longitud|cohort|clase)/i,
  sex: /(sex|^g[eé]nero$|gender)/i,
  estimate: /(estim|effect|efecto|odds|ratio|raz[oó]n|^or$|^rr$|^hr$|smd|differen|diferencia)/i,
  lower: /(lower|inferior|^li$|^lo$|ci_?low|[_ ]min$)/i,
  upper: /(upper|superior|^ls$|^hi$|ci_?high|ci_?up|[_ ]max$)/i,
  stderr: /(^se$|^sei$|^ee$|std.?err|standard.?err|error.?est|[_ ]se$)/i,
  feature: /(gene|^gen$|prote|variable|feature|metabol|compound|compuesto|species|especie|taxon|^otu$|^asv$|marker|marcador)/i,
  condition: /(group|grupo|condi|trat|treat|class|clase|estado|status)/i,
  measurement: /(value|valor|intens|abundan|express|expres|conc|level|nivel|count|conteo|measure|medid)/i,
  time: /(time|hora|hour|fecha|date)/i,
  subject: /(subject|sujeto|patient|paciente|^id$|individu|case|caso)/i,
  change: /(change|cambio|%|pct|percent|porcent|shrink|reducc)/i,
  end: /(months|meses|weeks|semanas|days|d[ií]as|time|tiempo|duraci|duration|follow|seguimiento|end$|fin$)/i,
  eventTime: /((event|evento).*(time|month|mes|day|d[ií]a|week|semana)|(time|month|mes|day|d[ií]a|week|semana).*(event|evento))/i,
  eventKind: /(^event$|^evento$|event.?(type|kind)|tipo.?evento)/i,
  ongoing: /(ongoing|en.?curso|continu|activ|still)/i,
  dependent: /(biomas|weight|peso|yield|rendim|response|respuesta|^y$)/i,
  partA: /(clay|arcilla)/i,
  partB: /(sand|arena)/i,
  partC: /(silt|limo)/i,
  colVar: /(habitat|h[aá]bitat|group|grupo|site|sitio|treat|trat)/i,
  direction: /(direc|bearing|azim|rumbo|orient|[aá]ngulo|angle|heading|aspect)/i,
  magnitude: /(speed|velocidad|intensi|magnitud|fuerza|distan)/i,
  month: /(month|^mes$|fecha|date)/i,
  temperature: /(temp)/i,
  precipitation: /(precip|rain|lluvia|^pp$|_mm$|\(mm\))/i,
  chromosome: /(^chr|chrom|cromosom)/i,
  position: /(^pos|position|posici|^bp$|^pb$|_bp$|coord)/i,
  response: /(response|respuesta|inhib|viab|mortal|mortality|activ|effect|efecto|germin|growth|crecim)/i,
})
const VALUE_LIKE = new Set(['size', 'value', 'y', 'value2'])
const TIME_NAME = /(year|a[ñn]o|anio|fecha|date|time|tiempo|mes\b|month|d[ií]a\b|day|period|hora|hour|semana|week)/i

// names that tell which way a table feeds a chart that takes two (see metadata.requiredSets)
const AXIS = (k) => new RegExp(`((pc[o]?a?|nmds|mds|axis|eje|dim)[\\s_.-]*${k}\\b|^${k === 1 ? 'x' : 'y'}$)`, 'i')
const SET_HINTS = { 'igraphs.ordination': { x: AXIS(1), y: AXIS(2) } }

export const CHART_RULES = {
  'igraphs.ordination': { allMeasures: ['abundances'] },
  'igraphs.confusion': { sameSet: ['actual', 'predicted'] },
  'rawgraphs.linechart': { time: ['x'] },
  'rawgraphs.streamgraph': { time: ['x'] },
  'rawgraphs.bumpchart': { time: ['x'] },
  'rawgraphs.horizongraph': { time: ['x'] },
  'rawgraphs.ganttchart': { time: ['startDate', 'endDate'] },
  'rawgraphs.calendarheatmap': { time: ['date'] },
  'igraphs.climograph': { time: ['month'] },
  'rawgraphs.piechart': { sameUnits: ['arcs'] },
  'rawgraphs.barchartmultiset': { sameUnits: ['bars'] },
  'rawgraphs.barchartstacked': { sameUnits: ['bars'] },
  'rawgraphs.radarchart': { sameUnits: ['axes'] },
  'rawgraphs.slopechart': { sameUnits: ['source', 'target'] },
  'rawgraphs.chorddiagram': { sameSet: ['source', 'target'] },
  'rawgraphs.arcdiagram': { sameSet: ['source', 'target'] },
}

// Charts that can be drawn with any column of the right type but only say something when the
// data has enough of the thing they show: each returns false when the picture would be empty.
const first = (mapping, id) => {
  const v = mapping[id] && mapping[id].value
  return Array.isArray(v) ? v[0] : v
}
const levels = (mapping, id, profiles) => {
  const c = first(mapping, id)
  return c && profiles[c] ? profiles[c].distinct : null
}
export const CHART_FIT = {
  // a curve of species needs a few species
  'igraphs.rankabundance': (m, p) => (levels(m, 'species', p) ?? 99) >= 4,
  'igraphs.diversity': (m, p) => (levels(m, 'species', p) ?? 99) >= 4,
  // with two variables it is one scatter plot with two histograms
  'igraphs.scattermatrix': (m) => ((m.variables && m.variables.value) || []).length >= 3,
  // an ordination of abundances needs a few samples and a few species
  'igraphs.ordination': (m, p, n) => {
    const cols = (m.abundances && m.abundances.value) || []
    return !cols.length || (cols.length >= 3 && !(n < 4))
  },
  // one dot per record: past a few hundred the swarm no longer fits and the dots pile up
  'rawgraphs.beeswarm': (m, p, n) => !(n > 400),
  // a grid of categories: neither side can be a continuous number or a single value
  'rawgraphs.matrixplot': (m, p) => ['x', 'y'].every((id) => {
    const n = levels(m, id, p)
    return n === null || (n >= 2 && n <= 40)
  }),
}

export const acceptsType = (dim, type) =>
  !dim.validTypes || dim.validTypes.length === 0 || dim.validTypes.includes(type)

const numericOnly = (dim) =>
  dim.validTypes && dim.validTypes.length === 1 && dim.validTypes[0] === 'number'

export const isTimeLike = (p) =>
  p.type === 'date' ||
  p.dateLike ||
  (p.type === 'number' &&
    (TIME_NAME.test(p.name) ||
      (p.isInteger && p.min >= 1800 && p.max <= 2100 && p.distinct > 1)))

// a measurement (temperatures, log changes and coordinates can be negative)
export const isMeasure = (p) => p.type === 'number' && !p.idLike && !p.codeLike && !p.constant

// parts of a whole (pie slices, stacked bars) cannot be negative
const isPart = (p) => isMeasure(p) && (p.min == null || p.min >= 0)

// names of physical measurements, positions or times: whole numbers in these
// columns are not counts of the same thing ("altitud_m", "edad", "lat")
const NOT_COUNT_WORD = /^(altitud|altura|elevaci|elevation|temp|latit|longit|profund|depth|height|length|peso|weight|masa|mass|volum|dist|di[aá]metro|diameter|edad|fecha|date|hora|hour|tiempo|time)/i
const NOT_COUNT_TOKEN = /^(alt|lat|lon|lng|ph|area|área|age|año|ano|anio|year|dia|día|dias|días|day|days|m|cm|mm|km|g|kg|mg|ml|l|pct|ppm|c|°c|%)$/i
const notCount = (name) =>
  /%/.test(name) ||
  name.split(/[\s_\-./()]+/).some((w) => w && (NOT_COUNT_WORD.test(w) || NOT_COUNT_TOKEN.test(w)))

// Columns that can be added up or drawn on one axis: same first word in the
// name ("Absorbance A260/A280", "Absorbance A260/A230"), year columns
// ("2019", "2020"), or whole-number counts ("aves", "plantas", "herpetos").
export function comparableGroups(columns, profiles) {
  const groups = {}
  const add = (key, c) => (groups[key] = groups[key] || []).push(c)
  columns.forEach((c) => {
    const name = c.trim()
    if (/^(18|19|20)\d\d$/.test(name)) add('#year', c)
    else add('w:' + name.split(/[\s_\-./()]+/)[0].toLowerCase(), c)
    if (profiles[c].isInteger && !(profiles[c].min < 0) && !notCount(name)) add('#count', c)
  })
  return Object.values(groups)
    .filter((g) => g.length >= 2)
    .sort((a, b) => b.length - a.length)
}

function overlap(pa, pb) {
  if (!pa.valueSet || !pb.valueSet) return 0
  let inter = 0
  pa.valueSet.forEach((v) => pb.valueSet.has(v) && inter++)
  const union = pa.valueSet.size + pb.valueSet.size - inter
  return union ? inter / union : 0
}

function scoreColumn(dim, p, nRows, timeDims) {
  let s = 0
  const hint = NAME_HINTS[dim.id]
  const hinted = !!(hint && hint.test(p.name.trim()))
  if (hinted) s += 5
  if (p.constant) s -= 6
  // a condition compares two groups
  if (dim.id === 'condition' && p.distinct === 2) s += 4
  if (p.fillRatio < 0.5) s -= 3
  if (timeDims.includes(dim.id)) s += isTimeLike(p) ? 8 : -3

  if (p.type === 'number') {
    if (p.idLike) s -= 6
    if (p.codeLike && !hinted) s -= 4
    if (VALUE_LIKE.has(dim.id) || numericOnly(dim)) s += 2
  } else if (p.type === 'string') {
    const categorical = p.distinct >= 2 && p.distinct <= Math.max(30, nRows * 0.5)
    if (categorical) s += 2
    if (p.flag) s -= 2
    if (p.dateLike) s -= 3
    if (p.idLike) s += dim.id === 'label' || dim.id === 'name' ? 1 : hinted ? 0 : -4
    if (p.distinct > 60) s -= 1
  } else if (p.type === 'date') {
    s += dim.id === 'x' || /date/i.test(dim.id) ? 4 : 1
  }
  return s
}

export function buildDimensionMapping(dimension, columns, dataTypes, aggregations = []) {
  return {
    ids: columns.map(() => uniqueId()),
    value: columns,
    isValid: columns.every((c) => acceptsType(dimension, typeOf(dataTypes[c]))),
    mappedType: typeOf(dataTypes[columns[0]]),
    config: dimension.aggregation
      ? {
          aggregation: columns.map(
            (c, i) =>
              aggregations[i] || getDefaultDimensionAggregation(dimension, dataTypes[c])
          ),
        }
      : undefined,
  }
}

/**
 * Mapping after a column changed type: the variables that use it are rebuilt,
 * so their validity and the way they combine values (sum for numbers, a list
 * for text) follow the new type. Other variables keep their choices.
 */
export function retypeMapping(chart, mapping, column, dataTypes) {
  if (!chart) return mapping
  const next = {}
  Object.entries(mapping || {}).forEach(([dimId, m]) => {
    const dim = (chart.dimensions || []).find((d) => d.id === dimId)
    const cols = m.value || []
    if (!dim || !cols.includes(column)) {
      next[dimId] = m
      return
    }
    const aggs = (m.config && m.config.aggregation) || []
    next[dimId] = buildDimensionMapping(dim, cols, dataTypes, cols.map((c, i) => (c === column ? undefined : aggs[i])))
  })
  return next
}

/**
 * Does the mapping make sense for this chart, beyond accepted data types?
 * @returns {'good'|'possible'}
 */
export function assessMapping(chart, mapping, profiles, nRows) {
  const rules = CHART_RULES[chart.metadata.id] || {}
  const cols = (id) => (mapping[id] && mapping[id].value) || []
  const known = (c) => profiles[c]

  for (const id of rules.time || []) {
    if (cols(id).some((c) => known(c) && !isTimeLike(profiles[c]))) return 'possible'
  }
  if (rules.sameUnits) {
    const used = rules.sameUnits.flatMap(cols).filter(known)
    if (used.length >= 2) {
      const groups = comparableGroups(used, profiles)
      if (!groups.some((g) => g.length === used.length)) return 'possible'
    }
  }
  if (rules.sameSet) {
    const [a, b] = rules.sameSet.map((id) => cols(id)[0])
    if (a && b && known(a) && known(b) && overlap(profiles[a], profiles[b]) < 0.3) return 'possible'
  }
  if (rules.sameUnits && rules.sameUnits.flatMap(cols).length < 2) return 'possible'
  const fits = CHART_FIT[chart.metadata.id]
  if (fits && !fits(mapping, profiles, nRows)) return 'possible'
  for (const dim of chart.dimensions || []) {
    // counts of species look like codes to the profile: the columns of an abundance table are not judged that way
    if (rules.allMeasures && rules.allMeasures.includes(dim.id)) continue
    const used = cols(dim.id).filter(known)
    // numbers that are really identifiers or codes, where a quantity is expected
    if (!acceptsType(dim, 'string') && used.some((c) => profiles[c].idLike || profiles[c].codeLike)) {
      return 'possible'
    }
    // several numeric axes are expected, but only one column fits
    if (dim.required && dim.multiple && !acceptsType(dim, 'string') && used.length < 2) return 'possible'
  }
  return 'good'
}

const markRequired = (dims, set) => dims.map((d) => (set.includes(d.id) ? { ...d, required: true } : d))

/**
 * The variables of a chart, with the ones it needs now marked as required. A chart with
 * metadata.requiredSets can be fed in more than one way (measurements, or results already
 * computed): the set with more variables chosen is the one asked for, the first one on a tie.
 */
export function dimensionsOf(chart, mapping) {
  const dims = (chart && chart.dimensions) || []
  const sets = chart && chart.metadata && chart.metadata.requiredSets
  if (!sets) return dims
  const chosen = (set) => set.filter((id) => mapping && mapping[id] && (mapping[id].value || []).length).length
  const active = sets.reduce((best, set) => (chosen(set) > chosen(best) ? set : best), sets[0])
  return markRequired(dims, active)
}

// before anything is chosen, the column names tell which way the table feeds the chart
function dimensionsFor(chart, profiles) {
  const dims = chart.dimensions || []
  const sets = chart.metadata.requiredSets
  if (!sets) return dims
  const named = (id) => {
    const dim = dims.find((d) => d.id === id)
    const hint = (SET_HINTS[chart.metadata.id] || {})[id] || NAME_HINTS[id]
    return !!hint && Object.values(profiles).some((p) => acceptsType(dim, p.type) && hint.test(p.name.trim()))
  }
  const active = sets.find((set) => set.every(named)) || sets[0]
  const others = sets.flat().filter((id) => !active.includes(id))
  return markRequired(dims, active).filter((d) => !others.includes(d.id))
}

/**
 * @returns {{mapping: object, missing: object[], ready: boolean, quality: string}}
 */
export function autoMapChart(chart, data, profiles = profileColumns(data.dataset, data.dataTypes)) {
  const { dataset, dataTypes } = data
  const nRows = dataset.length
  const dims = dimensionsFor(chart, profiles)
  const rules = CHART_RULES[chart.metadata.id] || {}
  const timeDims = rules.time || []
  const used = new Set()
  const mapping = {}
  const missing = []

  const byId = (id) => dims.find((d) => d.id === id)
  const assign = (dim, columns) => {
    columns.forEach((c) => used.add(c))
    mapping[dim.id] = buildDimensionMapping(dim, columns, dataTypes)
  }
  const candidatesFor = (dim) =>
    Object.keys(profiles).filter((c) => !used.has(c) && acceptsType(dim, profiles[c].type))

  // 1. parts of a whole: numeric columns measured in the same unit
  if (rules.sameUnits) {
    const measures = Object.keys(profiles).filter((c) => isPart(profiles[c]))
    const group = comparableGroups(measures, profiles)[0]
    if (group) {
      if (rules.sameUnits.length === 1 && byId(rules.sameUnits[0])) {
        assign(byId(rules.sameUnits[0]), group.slice(0, 8))
      } else if (rules.sameUnits.length === 2) {
        rules.sameUnits.forEach((id, i) => byId(id) && assign(byId(id), [group[i]]))
      }
    }
  }

  // 2. links: source and target are chosen together, preferring shared names
  const src = byId('source')
  const tgt = byId('target')
  if (src && tgt && src.required && tgt.required && !mapping.source) {
    const cands = candidatesFor(src).filter((c) => acceptsType(tgt, profiles[c].type))
    let best = null
    for (const a of cands) {
      for (const b of cands) {
        if (a === b) continue
        const score =
          scoreColumn(src, profiles[a], nRows, timeDims) +
          scoreColumn(tgt, profiles[b], nRows, timeDims) +
          overlap(profiles[a], profiles[b]) * 6
        if (!best || score > best.score) best = { a, b, score }
      }
    }
    if (best) {
      assign(src, [best.a])
      assign(tgt, [best.b])
    }
  }

  // 3. required variables first, then optional ones whose column name matches
  const ordered = [...dims.filter((d) => d.required), ...dims.filter((d) => !d.required)]
  ordered.forEach((dim) => {
    if (mapping[dim.id]) return
    const ranked = candidatesFor(dim)
      .map((c) => ({ c, s: scoreColumn(dim, profiles[c], nRows, timeDims) }))
      .sort((a, b) => b.s - a.s)

    if (dim.required && rules.allMeasures && rules.allMeasures.includes(dim.id)) {
      // every column of counts: a table of abundances has as many as species
      // (small whole numbers look like codes to the profile, but here they are counts)
      const cols = candidatesFor(dim)
        .filter((c) => profiles[c].type === 'number' && !profiles[c].constant && !(profiles[c].min < 0) && !isTimeLike(profiles[c]))
        .slice(0, 80)
      if (cols.length >= (dim.minValues || 1)) assign(dim, cols)
      else missing.push(dim)
    } else if (dim.required) {
      const minValues = dim.minValues || 1
      let chosen
      if (dim.multiple && !numericOnly(dim) && ranked.some((r) => profiles[r.c].type === 'string')) {
        // levels / steps: categories, from the most general (fewest values) to the finest
        const isCat = (r) => profiles[r.c].type === 'string' && !profiles[r.c].dateLike && r.s > -4
        const cats = ranked.filter(isCat)
        const pool = cats.length >= Math.max(minValues, 2) ? cats : ranked
        chosen = pool
          .slice(0, Math.max(minValues, 3))
          .map((r) => r.c)
          .sort((a, b) => profiles[a].distinct - profiles[b].distinct)
      } else {
        const need = dim.multiple ? Math.max(minValues, Math.min(5, ranked.length)) : 1
        const good = ranked.filter((r) => r.s > -4)
        const pool = good.length >= minValues ? good : ranked
        chosen = pool.slice(0, need).map((r) => r.c)
      }
      if (chosen.length && chosen.length >= minValues) assign(dim, chosen)
      else missing.push(dim)
    } else if (!dim.multiple && VALUE_LIKE.has(dim.id) && ranked.length && ranked[0].s >= 5) {
      // optional measures only when the column name says so; otherwise rows are counted
      assign(dim, [ranked[0].c])
    }
  })

  // 4. friendly defaults: split distributions by group, colour by the main category
  const groupable = (c) =>
    profiles[c] && profiles[c].type === 'string' && !profiles[c].dateLike &&
    profiles[c].distinct >= 2 && profiles[c].distinct <= 12
  const unusedCategory = (dim) =>
    candidatesFor(dim)
      .filter(groupable)
      .sort((a, b) => scoreColumn(dim, profiles[b], nRows, timeDims) - scoreColumn(dim, profiles[a], nRows, timeDims))[0]
  ;['group', 'streams', 'lines'].forEach((id) => {
    const dim = byId(id)
    if (missing.length === 0 && dim && !mapping[id] && acceptsType(dim, 'string')) {
      const c = unusedCategory(dim)
      if (c) assign(dim, [c])
    }
  })
  const colorDim = byId('color')
  if (missing.length === 0 && colorDim && !mapping.color && acceptsType(colorDim, 'string')) {
    const usedCats = Object.values(mapping).flatMap((m) => m.value).filter(groupable)
    const c = usedCats[0] || unusedCategory(colorDim)
    if (c) mapping.color = buildDimensionMapping(colorDim, [c], dataTypes)
  }

  const ready = missing.length === 0
  return {
    mapping,
    missing,
    ready,
    quality: ready ? assessMapping(chart, mapping, profiles, nRows) : 'possible',
  }
}

/** Required variables still without a column. */
export function missingDimensions(chart, mapping) {
  return dimensionsOf(chart, mapping).filter((d) => {
    if (!d.required) return false
    const n = (mapping[d.id] && mapping[d.id].value && mapping[d.id].value.length) || 0
    return n < (d.minValues || 1)
  })
}
