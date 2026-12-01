import { describe, expect, it } from 'vitest'
import { errorOf, summarize, tCritical95 } from '../../../rawgraphs-charts/src/significance/stats'

describe('Student t critical values', () => {
  it('matches the tables', () => {
    expect(tCritical95(1)).toBeCloseTo(12.706, 3)
    expect(tCritical95(5)).toBeCloseTo(2.571, 3)
    expect(tCritical95(30)).toBeCloseTo(2.042, 3)
    // values from R: qt(0.975, df)
    expect(tCritical95(40)).toBeCloseTo(2.0211, 3)
    expect(tCritical95(60)).toBeCloseTo(2.0003, 3)
    expect(tCritical95(120)).toBeCloseTo(1.9799, 3)
    expect(tCritical95(1e6)).toBeCloseTo(1.96, 3)
  })
})

describe('summary statistics', () => {
  // R: x <- c(24.4, 21.4, 21, 24.2, 23.5, 25.3)
  const x = [24.4, 21.4, 21, 24.2, 23.5, 25.3]
  it('mean, SD, SE and 95 % CI like R', () => {
    const s = summarize(x)
    expect(s.n).toBe(6)
    expect(s.mean).toBeCloseTo(23.3, 6) // mean(x)
    expect(s.sd).toBeCloseTo(1.729740, 5) // sd(x)
    expect(s.se).toBeCloseTo(0.706163, 5) // sd(x)/sqrt(6)
    expect(s.ci95).toBeCloseTo(1.815251, 3) // qt(.975,5)*sd(x)/sqrt(6)
    expect(errorOf(s, 'sd')).toBe(s.sd)
    expect(errorOf(s, 'se')).toBe(s.se)
    expect(errorOf(s, 'ci95')).toBe(s.ci95)
  })
  it('leaves out what is not a number and copes with tiny groups', () => {
    expect(summarize([1, null, undefined, NaN, 3]).mean).toBe(2)
    const one = summarize([5])
    expect(one.mean).toBe(5)
    expect(Number.isNaN(one.sd)).toBe(true)
    expect(summarize([]).n).toBe(0)
  })
})
