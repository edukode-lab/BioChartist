// "Use as…" against the real definition of every chart shipped with the app
import { describe, expect, it } from 'vitest'
import baseCharts from '../charts'
import { acceptsType, dimensionsOf } from './autoMap'
import { aggsOf, assign, columnsOf, isDone, missingDims, moveIn, relation, setAggregation, unassign, usesOf } from './useAs'

const charts = baseCharts.filter((c) => c && c.metadata && !/test|empty/i.test(c.metadata.id || ''))
const types = { n1: 'number', n2: 'number', n3: 'number', s1: 'string', s2: 'string', s3: 'string', d1: 'date' }
const cols = Object.keys(types)

describe('use as… over every chart', () => {
  it('covers the whole catalogue', () => {
    expect(charts.length).toBeGreaterThan(30)
  })

  describe.each(charts.map((c) => [c.metadata.id, c]))('%s', (id, chart) => {
    const dims = chart.dimensions || []

    it('says no exactly when the chart refuses the type', () => {
      dims.forEach((dim) =>
        cols.forEach((c) => {
          expect(relation({}, dim, c, types) === 'no').toBe(!acceptsType(dim, types[c]))
        })
      )
    })

    it('assigns, reports and removes a column on every variable', () => {
      dims.forEach((dim) => {
        const fit = cols.find((c) => acceptsType(dim, types[c]))
        if (!fit) return
        const m = assign({}, dim, fit, types)
        expect(columnsOf(m, dim)).toEqual([fit])
        expect(m[dim.id].isValid).toBe(true)
        expect(usesOf(chart, m, fit).map((u) => u.dim.id)).toEqual([dim.id])
        expect(relation(m, dim, fit, types)).toBe('here')
        if (dim.aggregation) expect(aggsOf(m, dim)).toHaveLength(1)
        const back = unassign(m, dim, fit, types)
        expect(back[dim.id]).toBeUndefined()
      })
    })

    it('replaces on single variables and appends on multiple ones', () => {
      dims.forEach((dim) => {
        const fits = cols.filter((c) => acceptsType(dim, types[c]))
        if (fits.length < 2) return
        let m = assign({}, dim, fits[0], types)
        expect(relation(m, dim, fits[1], types)).toBe(dim.multiple ? 'add' : 'replace')
        m = assign(m, dim, fits[1], types)
        expect(columnsOf(m, dim)).toEqual(dim.multiple ? [fits[0], fits[1]] : [fits[1]])
        if (dim.multiple) {
          // order and aggregations follow the columns
          const swapped = moveIn(m, dim, fits[1], -1, types)
          expect(columnsOf(swapped, dim)).toEqual([fits[1], fits[0]])
          if (dim.aggregation) expect(aggsOf(swapped, dim)).toHaveLength(2)
        }
      })
    })

    it('a required variable is done only with enough valid columns', () => {
      // a chart fed in more than one way asks for its first set while nothing is chosen
      const asked = dimensionsOf(chart, {})
      const need = missingDims(chart, {})
      expect(need.map((d) => d.id)).toEqual(asked.filter((d) => d.required).map((d) => d.id))
      let m = {}
      asked
        .filter((d) => d.required)
        .forEach((dim) => {
          const fits = cols.filter((c) => acceptsType(dim, types[c]))
          const want = dim.minValues || 1
          fits.slice(0, want).forEach((c, i) => {
            m = assign(m, dim, c, types)
            // with fewer columns than minValues the variable stays missing
            if (i + 1 < want) expect(isDone(m, dim)).toBe(false)
          })
          if (fits.length >= want) expect(isDone(m, dim)).toBe(true)
        })
    })

    it('changes how rows combine on aggregable variables, keeping the column', () => {
      dims
        .filter((d) => d.aggregation)
        .forEach((dim) => {
          const fit = cols.find((c) => acceptsType(dim, types[c]))
          if (!fit) return
          const opts = types[fit] === 'number' ? ['sum', 'mean', 'median', 'max', 'min', 'count', 'countDistinct'] : ['count', 'countDistinct', 'csvDistinct', 'csv']
          opts.forEach((a) => {
            const m = setAggregation(assign({}, dim, fit, types), dim, fit, a, types)
            expect(aggsOf(m, dim)).toEqual([a])
            expect(columnsOf(m, dim)).toEqual([fit])
          })
        })
    })
  })
})
