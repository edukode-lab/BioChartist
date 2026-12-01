import { describe, expect, it } from 'vitest'
import { significance } from '@rawgraphs/rawgraphs-charts'
import { barSets, formatP, groupsOf, pClause, statsText } from './StatsSection'

const rows = [
  { group: 'A', value: 1 },
  { group: 'B', value: 5 },
  { group: 'A', value: 2 },
  { group: 'B', value: 6 },
  { group: 'A', value: 1.5 },
  { group: 'B', value: 5.5 },
]

describe('statistics table', () => {
  it('groups in the order drawn', () => {
    expect(groupsOf(rows)).toEqual([
      { name: 'A', values: [1, 2, 1.5] },
      { name: 'B', values: [5, 6, 5.5] },
    ])
  })
  it('p values', () => {
    expect(formatP(0.04567)).toBe('0.0457')
    expect(formatP(0.00001)).toBe('< 0.0001')
    expect(formatP(NaN)).toBe('–')
    expect(pClause(0.00001)).toBe('p < 0.0001')
    expect(pClause(0.25)).toBe('p = 0.2500')
  })
  it('text for a spreadsheet', () => {
    const groups = groupsOf(rows)
    const text = statsText(groups, significance(groups), (k) => k)
    const lines = text.split('\n')
    expect(lines[0]).toBe('stats.group\tn\tstats.mean\tstats.sd\tstats.se\tstats.median')
    expect(lines[1]).toBe('A\t3\t1.5000\t0.5000\t0.2887\t1.5000')
    expect(text).toContain('stats.test.welch')
    expect(lines[lines.length - 1]).toBe('A – B	4.0000	0.0006	***') // SciPy: p = 0.000608
  })
  it('rank tests: median column, Kruskal-Wallis line and the median difference', () => {
    const three = [
      ...rows,
      { group: 'C', value: 9 },
      { group: 'C', value: 10 },
      { group: 'C', value: 11 },
    ]
    const groups = groupsOf(three)
    const result = significance(groups, 'rank')
    const text = statsText(groups, result, (k) => k)
    expect(result.test).toBe('dunn')
    expect(text).toContain('stats.test.dunn')
    expect(text).toMatch(/Kruskal–Wallis: H\(2\) = /)
    expect(text).toContain('stats.diffMedian')
    expect(text.split('\n')[1]).toMatch(/^A\t3\t.*\t1\.5000$/)
  })
})

describe('barSets', () => {
  const rows = [
    { g: 'a', y: 1, s: 'P' },
    { g: 'b', y: 2, s: 'Q' },
  ]
  const m = (agg, extra = {}) => ({
    bars: { value: ['g'] },
    size: { value: ['y'], config: { aggregation: agg } },
    ...extra,
  })
  it('groups the size column by bar, per series', () => {
    expect(barSets(rows, m('mean'))).toEqual([{ name: '', rows: [{ group: 'a', value: 1 }, { group: 'b', value: 2 }] }])
    expect(barSets(rows, m('median', { series: { value: ['s'] } })).map((x) => x.name)).toEqual(['P', 'Q'])
  })
  it('is empty when the bars do not show a mean or median', () => {
    expect(barSets(rows, m('sum'))).toEqual([])
  })
})
