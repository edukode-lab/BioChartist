// Numbers behind the mean ± error chart: n, mean, SD and SE of each group and,
// when a test is chosen, every comparison with its exact p value, ready to be
// copied into a spreadsheet or the text of a paper.
import React, { useMemo, useState } from 'react'
import S from './Inspector.module.scss'
import { Section } from './controls'
import { significance, stars, summarize } from '@rawgraphs/rawgraphs-charts'
import { useT } from '../../biochartist/i18n'

const fmt = (v, digits = 2) => (Number.isFinite(v) ? v.toFixed(digits) : '–')
const medianOf = (values) => {
  const v = values.filter((x) => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b)
  const m = v.length >> 1
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2
}
const isRank = (result) => !!result && (result.test === 'mannwhitney' || result.test === 'dunn')
export const formatP = (p) => (!Number.isFinite(p) ? '–' : p < 0.0001 ? '< 0.0001' : p.toFixed(4))
// "p = 0.0123" or "p < 0.0001"
export const pClause = (p) => (Number.isFinite(p) && p < 0.0001 ? 'p < 0.0001' : `p = ${formatP(p)}`)

/** Groups in the order the chart draws them, from the chart's mapped rows. */
export function groupsOf(rows) {
  const map = new Map()
  ;(rows || []).forEach((d) => {
    if (!map.has(d.group)) map.set(d.group, [])
    map.get(d.group).push(d.value)
  })
  return Array.from(map, ([name, values]) => ({ name, values }))
}

/**
 * The rows behind the bars: the size column of the original rows, grouped by bar. With a series
 * there is one set per series value, as the chart tests each panel on its own.
 * Empty unless the bars show a mean or a median (what the test compares).
 */
export function barSets(dataset, mapping) {
  const one = (m) => (m && m.value ? [].concat(m.value)[0] : null)
  const barCol = one(mapping.bars)
  const sizeCol = one(mapping.size)
  const seriesCol = one(mapping.series)
  const agg = mapping.size && mapping.size.config && mapping.size.config.aggregation
  if (!barCol || !sizeCol || (agg !== 'mean' && agg !== 'median')) return []
  const sets = new Map()
  ;(dataset || []).forEach((r) => {
    const k = seriesCol ? String(r[seriesCol]) : ''
    if (!sets.has(k)) sets.set(k, [])
    sets.get(k).push({ group: r[barCol], value: r[sizeCol] })
  })
  return Array.from(sets, ([name, rows]) => ({ name, rows }))
}

/** Tab-separated text of the summary and the comparisons. */
export function statsText(groups, result, t) {
  const lines = [[t('stats.group'), 'n', t('stats.mean'), t('stats.sd'), t('stats.se'), t('stats.median')].join('\t')]
  groups.forEach((g) => {
    const s = summarize(g.values)
    lines.push([g.name, s.n, fmt(s.mean, 4), fmt(s.sd, 4), fmt(s.se, 4), fmt(medianOf(g.values), 4)].join('\t'))
  })
  if (result && result.test !== 'none') {
    lines.push('')
    lines.push(t('stats.test.' + result.test))
    if (result.anova) {
      const a = result.anova
      lines.push(`ANOVA: F(${a.df1}, ${a.df2}) = ${fmt(a.F, 3)}, ${pClause(a.p)}`)
    }
    if (result.kruskal) {
      const k = result.kruskal
      lines.push(`Kruskal–Wallis: H(${k.df}) = ${fmt(k.H, 3)}, ${pClause(k.p)}`)
    }
    lines.push([t('stats.comparison'), t(isRank(result) ? 'stats.diffMedian' : 'stats.diff'), 'p', ''].join('\t'))
    result.pairs.forEach((p) => {
      lines.push([`${groups[p.a].name} – ${groups[p.b].name}`, fmt(p.diff, 4), formatP(p.p), stars(p.p)].join('\t'))
    })
  }
  return lines.join('\n')
}

export default function StatsSection({ rows, test, title }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const groups = useMemo(() => groupsOf(rows), [rows])
  const result = useMemo(
    () => (test === 'auto' || test === 'control' || test === 'rank' ? significance(groups, test) : null),
    [groups, test]
  )
  if (!groups.length) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(statsText(groups, result, t))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch (e) {
      // clipboard blocked: nothing to do
    }
  }

  return (
    <Section title={title || t('stats.title')}>
      <table className={`${S.statsTable} ${S.statsSummary}`}>
        <thead>
          <tr>
            <th>{t('stats.group')}</th>
            <th>n</th>
            <th>{t('stats.mean')}</th>
            <th>{t('stats.sd')}</th>
            <th>{t('stats.se')}</th>
            <th>{t('stats.median')}</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const s = summarize(g.values)
            return (
              <tr key={String(g.name)}>
                <td title={String(g.name)}>{String(g.name)}</td>
                <td>{s.n}</td>
                <td>{fmt(s.mean)}</td>
                <td>{fmt(s.sd)}</td>
                <td>{fmt(s.se)}</td>
                <td>{fmt(medianOf(g.values))}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {result && result.test === 'none' && <p className={S.note}>{t('stats.notEnough')}</p>}
      {result && result.test !== 'none' && (
        <>
          <p className={S.statsTest}>
            <b>{t('stats.test.' + result.test)}</b>
            {result.anova && (
              <span>
                ANOVA: F({result.anova.df1}, {result.anova.df2}) = {fmt(result.anova.F, 2)}, {pClause(result.anova.p)}
              </span>
            )}
            {result.kruskal && (
              <span>
                Kruskal–Wallis: H({result.kruskal.df}) = {fmt(result.kruskal.H, 2)}, {pClause(result.kruskal.p)}
              </span>
            )}
          </p>
          <table className={S.statsTable}>
            <thead>
              <tr>
                <th>{t('stats.comparison')}</th>
                <th>p</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {result.pairs.map((p) => (
                <tr key={`${p.a}-${p.b}`}>
                  <td title={`${groups[p.a].name} – ${groups[p.b].name}`}>
                    {String(groups[p.a].name)} – {String(groups[p.b].name)}
                  </td>
                  <td>{formatP(p.p)}</td>
                  <td>{stars(p.p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={S.note}>{t(isRank(result) ? 'stats.cautionRank' : 'stats.caution')}</p>
        </>
      )}
      <button type="button" className={S.chip} onClick={copy}>
        {copied ? t('stats.copied') : t('stats.copy')}
      </button>
    </Section>
  )
}
