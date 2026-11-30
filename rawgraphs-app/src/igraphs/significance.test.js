import { describe, expect, it } from 'vitest'
import {
  anova,
  dunnett,
  fUpper,
  ptukey,
  significance,
  stars,
  tTwoSided,
  tukey,
  welch,
} from '../../../rawgraphs-charts/src/meanerror/significance'

// Reference values from SciPy 1.18 (scipy.stats): ttest_ind(equal_var=False),
// f_oneway, tukey_hsd, dunnett, studentized_range.cdf, t.sf, f.sf
const A = [24.4, 21.4, 21, 24.2, 23.5, 25.3]
const B = [31.2, 33.5, 29.8, 35.1, 30.4, 32.7]
const C = [27.9, 24.6, 30.2, 26.8, 29.5, 28.1, 25.3]
const D = [23.0, 25.9, 22.1, 24.8, 26.3]

describe('distributions', () => {
  it('Student t, two-sided', () => {
    expect(tTwoSided(2.1, 5)).toBeCloseTo(0.08975324988459879, 10)
    expect(tTwoSided(0.3, 12.5)).toBeCloseTo(0.7691077439685347, 10)
    expect(tTwoSided(8.0, 3)).toBeCloseTo(0.004076577587785466, 10)
    expect(tTwoSided(-4.4, 30)).toBeCloseTo(0.00012593138633767734, 10)
  })
  it('F, upper tail', () => {
    expect(fUpper(3.2, 3, 20)).toBeCloseTo(0.04546722991624888, 10)
    expect(fUpper(0.5, 2, 10)).toBeCloseTo(0.6209213230591552, 10)
    expect(fUpper(45.0, 3, 20) / 4.447326845507247e-9).toBeCloseTo(1, 6)
  })
  it('studentized range', () => {
    expect(ptukey(3.5, 4, 20)).toBeCloseTo(0.9050415494536981, 6)
    expect(ptukey(2.0, 3, 10)).toBeCloseTo(0.6294553249645046, 6)
    expect(ptukey(5.0, 6, 40)).toBeCloseTo(0.9875339815355216, 6)
    expect(ptukey(4.2, 2, 5)).toBeCloseTo(0.9688374608834535, 6)
    expect(ptukey(3.0, 10, 200)).toBeCloseTo(0.48522857767148775, 6)
  })
})

describe('tests', () => {
  it('Welch t test', () => {
    const r = welch(A, B)
    expect(r.t).toBeCloseTo(-8.13153584187374, 8)
    expect(r.df).toBeCloseTo(9.775201819156935, 8)
    expect(r.p / 1.1747943286706281e-5).toBeCloseTo(1, 6)
    expect(welch(A, D).p).toBeCloseTo(0.32762411953496007, 8)
  })
  it('one-way ANOVA', () => {
    const r = anova([A, B, C, D])
    expect(r.F).toBeCloseTo(24.66660196184171, 8)
    expect(r.p / 6.317501644599268e-7).toBeCloseTo(1, 5)
  })
  it('Tukey-Kramer', () => {
    const ref = [
      [0, 1, 7.498172720499241e-7],
      [0, 2, 0.004443879145330176],
      [0, 3, 0.7726219421571789],
      [1, 2, 0.0017246357590610106],
      [1, 3, 1.0996246540884158e-5],
      [2, 3, 0.0586426363008582],
    ]
    const r = tukey([A, B, C, D])
    ref.forEach(([a, b, p], i) => {
      expect([r[i].a, r[i].b]).toEqual([a, b])
      expect(r[i].p).toBeCloseTo(p, 6)
    })
  })
  it('Dunnett against the first group', () => {
    // SciPy integrates by randomised quasi-Monte Carlo: about 3 significant digits
    const r = dunnett([A, B, C, D])
    expect(r[0].p).toBeLessThan(1e-5)
    expect(r[1].p).toBeCloseTo(0.0024, 3)
    expect(r[2].p).toBeCloseTo(0.6594, 3)
    const E = [10.1, 11.3, 9.8, 10.6]
    const F = [10.9, 11.8, 11.1, 12.0]
    const G = [10.2, 10.0, 10.8, 11.1]
    const eq = dunnett([E, F, G])
    expect(eq[0].p).toBeCloseTo(0.06204635326415353, 3)
    expect(eq[1].p).toBeCloseTo(0.975038234575443, 3)
  })
})

describe('choosing the test', () => {
  const g = (name, values) => ({ name, values })
  it('two groups: Welch', () => {
    const r = significance([g('A', A), g('B', B)])
    expect(r.test).toBe('welch')
    expect(r.pairs).toHaveLength(1)
  })
  it('more groups: Tukey, or Dunnett against the control', () => {
    expect(significance([g('A', A), g('B', B), g('C', C)]).test).toBe('tukey')
    const r = significance([g('A', A), g('B', B), g('C', C)], 'control')
    expect(r.test).toBe('dunnett')
    expect(r.pairs.map((p) => [p.a, p.b])).toEqual([[0, 1], [0, 2]])
    expect(r.anova.p).toBeLessThan(0.001)
  })
  it('groups with a single value are left out, indices still point at the drawn groups', () => {
    const r = significance([g('A', A), g('x', [5]), g('B', B)])
    expect(r.test).toBe('welch')
    expect([r.pairs[0].a, r.pairs[0].b]).toEqual([0, 2])
    expect(significance([g('A', A), g('x', [5])]).test).toBe('none')
  })
  it('stars', () => {
    expect([0.0004, 0.004, 0.04, 0.2, NaN].map(stars)).toEqual(['***', '**', '*', 'ns', ''])
  })
})
