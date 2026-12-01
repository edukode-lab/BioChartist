// Does the loaded table have the layout a chart needs? Explains what is
// missing in plain terms and, when a layout change would fix it, proposes it
// (wide -> long or long -> wide). Pure functions, no React.
import {
  CHART_RULES,
  acceptsType,
  autoMapChart,
  comparableGroups,
  dimensionsOf,
  isMeasure,
  isTimeLike,
} from './autoMap'

// one value column + a category that says which group/series each row is
const NEEDS_LONG = new Set([
  'rawgraphs.boxplot',
  'igraphs.meanerror',
  'igraphs.forestplot',
  'igraphs.clustermap',
  'igraphs.ridgeline',
  'igraphs.rarefaction',
  'igraphs.rankabundance',
  'igraphs.venn',
  'igraphs.upset',
  'rawgraphs.violinplot',
  'rawgraphs.beeswarm',
  'rawgraphs.linechart',
  'rawgraphs.streamgraph',
  'rawgraphs.bumpchart',
  'rawgraphs.horizongraph',
  'rawgraphs.matrixplot',
  'rawgraphs.barchart',
])
// one numeric column per part / bar / axis
const NEEDS_WIDE = new Set([
  'rawgraphs.barchartstacked',
  'rawgraphs.barchartmultiset',
  'rawgraphs.piechart',
  'rawgraphs.radarchart',
  'rawgraphs.parallelcoordinates',
])

const isCategory = (p, maxDistinct = 30) =>
  p.type === 'string' && !p.dateLike && !p.idLike && p.distinct >= 2 && p.distinct <= maxDistinct

/**
 * @returns {{status: 'ok'|'warn'|'bad', issues: object[], reshape: object|null, auto: object}}
 */
export function diagnoseFit(chart, data, profiles) {
  const id = chart.metadata.id
  const auto = autoMapChart(chart, data, profiles)
  const cols = Object.keys(profiles).filter((c) => profiles[c].fillRatio >= 0.2)
  const issues = []

  ;dimensionsOf(chart, auto.mapping)
    .filter((d) => d.required)
    .forEach((dim) => {
      const need = dim.minValues || (dim.multiple && !acceptsType(dim, 'string') ? 2 : 1)
      const have = cols.filter((c) => acceptsType(dim, profiles[c].type)).length
      if (have < need) issues.push({ key: 'fit.noColumn', dim, have, need })
    })

  // enough columns for each variable alone, but not for all of them together
  auto.missing.forEach((dim) => {
    if (!issues.some((i) => i.dim && i.dim.id === dim.id)) {
      const have = cols.filter((c) => acceptsType(dim, profiles[c].type)).length
      issues.push({ key: 'fit.notEnough', dim, have })
    }
  })

  const rules = CHART_RULES[id] || {}
  if (rules.time && !cols.some((c) => isTimeLike(profiles[c]))) issues.push({ key: 'fit.noTime' })

  // real measurements first: decimals and many different values (not replicate numbers)
  const measures = cols
    .filter((c) => isMeasure(profiles[c]))
    .sort((a, b) => profiles[a].isInteger - profiles[b].isInteger || profiles[b].distinct - profiles[a].distinct)
  let reshape = null

  if (NEEDS_LONG.has(id)) {
    const group = comparableGroups(measures, profiles)[0]
    if (group && group.length >= 3) {
      reshape = {
        kind: 'toLong',
        valueCols: group,
        idCols: cols.filter((c) => !group.includes(c) && profiles[c].type !== 'number'),
      }
      issues.push({ key: 'fit.wide', n: group.length })
    }
  }

  if (NEEDS_WIDE.has(id) && measures.length <= 2) {
    const cats = cols.filter((c) => isCategory(profiles[c], 12)).sort((a, b) => profiles[a].distinct - profiles[b].distinct)
    const colKey = cats[0]
    if (colKey && profiles[colKey].distinct >= (id === 'rawgraphs.radarchart' ? 3 : 2)) {
      const rowKey = cols.filter((c) => c !== colKey && isCategory(profiles[c], 200))
        .sort((a, b) => profiles[a].distinct - profiles[b].distinct)[0]
      reshape = {
        kind: 'toWide',
        colKey,
        rowKeys: rowKey ? [rowKey] : [],
        valueCol: measures[0] || null,
        agg: measures[0] ? 'sum' : 'count',
      }
      issues.push({ key: 'fit.long', col: colKey })
    }
  }

  const status = !auto.ready || issues.some((i) => i.key !== 'fit.wide' && i.key !== 'fit.long')
    ? 'bad'
    : auto.quality === 'good' && !reshape
      ? 'ok'
      : 'warn'
  return { status, issues, reshape, auto }
}
