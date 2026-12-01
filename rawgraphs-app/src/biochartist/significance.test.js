import { describe, expect, it } from 'vitest'
import {
  anova,
  chi2Upper,
  dunn,
  dunnett,
  holm,
  kruskal,
  mannWhitney,
  normCdf,
  fUpper,
  ptukey,
  significance,
  stars,
  tTwoSided,
  tukey,
  welch,
} from '../../../rawgraphs-charts/src/significance/significance'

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

// The rank tests have no SciPy reference here: they are checked against exact identities of the
// chi-square distribution, the examples of R's documentation and the relations between the tests.
describe('rank tests', () => {
  it('chi-square tail: closed forms and the usual 5 % critical values', () => {
    expect(chi2Upper(3.841458820694124, 1)).toBeCloseTo(0.05, 10)
    expect(chi2Upper(5.991464547107979, 2)).toBeCloseTo(0.05, 10)
    expect(chi2Upper(7.814727903251179, 3)).toBeCloseTo(0.05, 10)
    expect(chi2Upper(7, 2)).toBeCloseTo(Math.exp(-3.5), 12)
    expect(chi2Upper(10, 4)).toBeCloseTo(Math.exp(-5) * (1 + 5), 12)
    expect(chi2Upper(2.5, 1)).toBeCloseTo(2 * (1 - normCdf(Math.sqrt(2.5))), 10)
    expect(chi2Upper(0, 3)).toBe(1)
  })

  it('Mann-Whitney: R wilcox.test(1:3, 4:6, exact = FALSE) gives p = 0.08086', () => {
    const r = mannWhitney([1, 2, 3], [4, 5, 6])
    expect(r.U).toBe(0)
    expect(r.p).toBeCloseTo(0.08086, 5)
  })

  it('Mann-Whitney: ties use mid-ranks and the tie-corrected variance', () => {
    // pooled ranks 1, 3, 3, 3, 5, 6, 7: the sum of the first group is 7, so U = 7 - 6 = 1 (mean 6);
    // three tied values give sum(t^3 - t) = 24 and the variance (12 / 12) * (8 - 24 / (7 * 6))
    const r = mannWhitney([1, 2, 2], [2, 3, 4, 5])
    const variance = 8 - 24 / 42
    expect(r.U).toBe(1)
    expect(r.z).toBeCloseTo((6 - 1 - 0.5) / Math.sqrt(variance), 12)
  })

  it('Kruskal-Wallis: Hollander & Wolfe example from R (H = 0.77143, df = 2, p = 0.68)', () => {
    const r = kruskal([
      [2.9, 3.0, 2.5, 2.6, 3.2],
      [3.8, 2.7, 4.0, 2.4],
      [2.8, 3.4, 3.7, 2.2, 2.0],
    ])
    expect(r.H).toBeCloseTo(0.77143, 5)
    expect(r.df).toBe(2)
    expect(r.p).toBeCloseTo(0.68, 2)
  })

  it('Kruskal-Wallis with two groups is the square of the rank-sum z, ties included', () => {
    const a = [1, 2, 2, 5, 7]
    const b = [2, 3, 8, 9, 9, 10]
    const k = kruskal([a, b])
    const [pair] = dunn([a, b])
    expect(pair.z * pair.z).toBeCloseTo(k.H, 10)
    expect(pair.pRaw).toBeCloseTo(k.p, 10)
  })

  it('Holm: same as R p.adjust(c(0.01, 0.04, 0.03, 0.005), "holm")', () => {
    const out = holm([0.01, 0.04, 0.03, 0.005])
    const expected = [0.03, 0.06, 0.06, 0.02]
    out.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 12))
    expect(holm([0.5, NaN, 0.01])[1]).toBeNaN()
  })

  it('Dunn: z from the mean ranks, p doubled by Holm over all the pairs', () => {
    const groups = [
      [2.9, 3.0, 2.5, 2.6, 3.2],
      [3.8, 2.7, 4.0, 2.4],
      [2.8, 3.4, 3.7, 2.2, 2.0],
    ]
    const pairs = dunn(groups)
    expect(pairs).toHaveLength(3)
    // ranks by hand: 2.0 2.2 2.4 2.5 2.6 2.7 2.8 2.9 3.0 3.2 3.4 3.7 3.8 4.0 -> mean ranks 8.4, 8.5 and 5.2 (N = 14)
    const N = 14
    const meanRank = [(8 + 5 + 9 + 4 + 10) / 5, (13 + 6 + 14 + 3) / 4, (7 + 11 + 12 + 2 + 1) / 5]
    const sigma2 = (N * (N + 1)) / 12
    const z01 = (meanRank[1] - meanRank[0]) / Math.sqrt(sigma2 * (1 / 5 + 1 / 4))
    expect(pairs[0].z).toBeCloseTo(z01, 10)
    expect(pairs[0].pRaw).toBeCloseTo(2 * (1 - normCdf(Math.abs(z01))), 10)
    const adjusted = holm(pairs.map((q) => q.pRaw))
    pairs.forEach((q, i) => expect(q.p).toBeCloseTo(adjusted[i], 12))
    expect(pairs.every((q) => q.p >= q.pRaw)).toBe(true)
  })

  it('significance(rank): Mann-Whitney for two groups, Kruskal-Wallis + Dunn for more', () => {
    const two = significance([{ name: 'a', values: [1, 2, 3] }, { name: 'b', values: [4, 5, 6] }], 'rank')
    expect(two.test).toBe('mannwhitney')
    expect(two.pairs).toHaveLength(1)
    expect(two.pairs[0].diff).toBe(3)
    const three = significance(
      [
        { name: 'a', values: [1, 2, 3, 4] },
        { name: 'b', values: [5, 6, 7, 8] },
        { name: 'c', values: [9, 10, 11, 12] },
      ],
      'rank'
    )
    expect(three.test).toBe('dunn')
    expect(three.kruskal.df).toBe(2)
    expect(three.pairs).toHaveLength(3)
    // pairs come as (a, b), (a, c), (b, c): the two ends differ most (z = 8 / sqrt(6.5), raw p = 0.0017, Holm x 3)
    expect([three.pairs[1].a, three.pairs[1].b]).toEqual([0, 2])
    expect(three.pairs[1].pRaw).toBeCloseTo(2 * (1 - normCdf(8 / Math.sqrt(6.5))), 12)
    expect(three.pairs[1].p).toBeCloseTo(3 * three.pairs[1].pRaw, 12)
    expect(three.pairs[1].p).toBeLessThan(0.05)
  })

  it('leaves out groups with fewer than two values', () => {
    const r = significance([{ name: 'a', values: [1, 2, 3] }, { name: 'b', values: [4] }], 'rank')
    expect(r.test).toBe('none')
  })
})

// Reference values from SciPy 1.18.1 (scipy.stats): kruskal, mannwhitneyu(method='asymptotic',
// use_continuity=True), chi2.sf; Dunn's z and p are built from rankdata and tiecorrect with
// norm.sf and a Holm step-down, apart from the code under test. The adjusted p of Dunn's test
// are identical to those of scikit-posthocs 0.18.0 (posthoc_dunn, p_adjust='holm').
const SCIPY_RANK = {
  "kruskal": [
    {
      "name": "ties",
      "groups": [
        [
          12,
          15,
          15,
          18,
          20,
          22
        ],
        [
          14,
          17,
          17,
          19,
          25,
          26,
          28
        ],
        [
          10,
          11,
          13,
          15,
          15,
          16
        ]
      ],
      "H": 7.267113754270534,
      "p": 0.02642203713325936,
      "dunn": [
        {
          "a": 0,
          "b": 1,
          "z": 1.0851663105751017,
          "pRaw": 0.27784800241365293,
          "p": 0.27784800241365293
        },
        {
          "a": 0,
          "b": 2,
          "z": -1.5464465396228306,
          "pRaw": 0.12199676179094474,
          "p": 0.24399352358188947
        },
        {
          "a": 1,
          "b": 2,
          "z": -2.689989727622788,
          "pRaw": 0.007145421851712177,
          "p": 0.02143626555513653
        }
      ]
    },
    {
      "name": "four",
      "groups": [
        [
          24.4,
          21.4,
          21,
          24.2,
          23.5,
          25.3
        ],
        [
          31.2,
          33.5,
          29.8,
          35.1,
          30.4,
          32.7
        ],
        [
          27.9,
          24.6,
          30.2,
          26.8,
          29.5,
          28.1,
          25.3
        ],
        [
          23.0,
          25.9,
          22.1,
          24.8,
          26.3
        ]
      ],
      "H": 17.939061496717006,
      "p": 0.000452763364095173,
      "dunn": [
        {
          "a": 0,
          "b": 1,
          "z": 3.940452716263121,
          "pRaw": 8.132798055536386e-05,
          "p": 0.0004879678833321832
        },
        {
          "a": 0,
          "b": 2,
          "z": 2.2791771876672122,
          "pRaw": 0.022656534591494155,
          "p": 0.09062613836597662
        },
        {
          "a": 0,
          "b": 3,
          "z": 0.68912139086809,
          "pRaw": 0.4907468798432777,
          "p": 0.4907468798432777
        },
        {
          "a": 1,
          "b": 2,
          "z": -1.8100238489043732,
          "pRaw": 0.07029208886035729,
          "p": 0.21087626658107186
        },
        {
          "a": 1,
          "b": 3,
          "z": -3.067952858779972,
          "pRaw": 0.002155306155214914,
          "p": 0.010776530776074569
        },
        {
          "a": 2,
          "b": 3,
          "z": -1.4529038854252427,
          "pRaw": 0.14625044202920315,
          "p": 0.2925008840584063
        }
      ]
    }
  ],
  "mwu": [
    {
      "x": [
        12,
        15,
        15,
        18,
        20,
        22
      ],
      "y": [
        14,
        17,
        17,
        19,
        25,
        26,
        28
      ],
      "U": 13.0,
      "p": 0.28265050213731313
    },
    {
      "x": [
        24.4,
        21.4,
        21,
        24.2,
        23.5,
        25.3
      ],
      "y": [
        31.2,
        33.5,
        29.8,
        35.1,
        30.4,
        32.7
      ],
      "U": 0.0,
      "p": 0.005074868097940253
    },
    {
      "x": [
        27.9,
        24.6,
        30.2,
        26.8,
        29.5,
        28.1,
        25.3
      ],
      "y": [
        23.0,
        25.9,
        22.1,
        24.8,
        26.3
      ],
      "U": 30.0,
      "p": 0.05131990358807116
    },
    {
      "x": [
        10,
        11,
        13,
        15,
        15,
        16
      ],
      "y": [
        12,
        15,
        15,
        18,
        20,
        22
      ],
      "U": 8.0,
      "p": 0.12149461263126955
    }
  ],
  "chi2": [
    {
      "x": 0.5,
      "df": 3,
      "p": 0.9188914116546758
    },
    {
      "x": 3.2,
      "df": 1,
      "p": 0.07363827012030258
    },
    {
      "x": 10,
      "df": 4,
      "p": 0.04042768199451279
    },
    {
      "x": 25,
      "df": 7,
      "p": 0.0007588002556582502
    },
    {
      "x": 40,
      "df": 12,
      "p": 7.190884052842894e-05
    },
    {
      "x": 100,
      "df": 30,
      "p": 1.8568023365102314e-09
    },
    {
      "x": 0.05,
      "df": 2,
      "p": 0.9753099120283326
    },
    {
      "x": 7.9,
      "df": 5,
      "p": 0.16183361839504742
    }
  ]
}

describe('rank tests against SciPy', () => {
  it('chi-square tail', () => {
    SCIPY_RANK.chi2.forEach(({ x, df, p }) => expect(chi2Upper(x, df) / p).toBeCloseTo(1, 9))
  })
  it('Mann-Whitney U and p', () => {
    SCIPY_RANK.mwu.forEach(({ x, y, U, p }) => {
      const r = mannWhitney(x, y)
      expect(r.U).toBe(U)
      expect(r.p).toBeCloseTo(p, 10)
    })
  })
  it('Kruskal-Wallis H and p', () => {
    SCIPY_RANK.kruskal.forEach(({ groups, H, p }) => {
      const r = kruskal(groups)
      expect(r.H).toBeCloseTo(H, 10)
      expect(r.p).toBeCloseTo(p, 10)
    })
  })
  it("Dunn's z, p and the Holm adjustment", () => {
    SCIPY_RANK.kruskal.forEach(({ groups, dunn: expected }) => {
      const got = dunn(groups)
      expect(got).toHaveLength(expected.length)
      expected.forEach((e, i) => {
        expect([got[i].a, got[i].b]).toEqual([e.a, e.b])
        expect(got[i].z).toBeCloseTo(e.z, 10)
        expect(got[i].pRaw).toBeCloseTo(e.pRaw, 10)
        expect(got[i].p).toBeCloseTo(e.p, 10)
      })
    })
  })
})
