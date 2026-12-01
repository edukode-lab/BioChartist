import { describe, expect, it } from 'vitest'
import { pool } from '../../../rawgraphs-charts/src/forestplot/meta'

// Reference values from statsmodels 0.15.0 (statsmodels.stats.meta_analysis.combine_effects with the
// DerSimonian-Laird random effects and normal intervals; a negative tau squared is cut at 0) and SciPy 1.18.1 (chi2.sf). The standard error
// of each study comes from the width of its 95% interval.
const REF = {
  "homogeneous": {
    "rows": [
      [
        0.42,
        0.1,
        0.74
      ],
      [
        0.51,
        0.2,
        0.82
      ],
      [
        0.38,
        0.02,
        0.74
      ],
      [
        0.47,
        0.15,
        0.79
      ],
      [
        0.55,
        0.12,
        0.98
      ]
    ],
    "linear": {
      "fixed": {
        "estimate": 0.4622476773220895,
        "se": 0.07775128101941448,
        "lower": 0.30985796677218436,
        "upper": 0.6146373878719946
      },
      "random": {
        "estimate": 0.4622476773220895,
        "se": 0.07775128101941448,
        "lower": 0.30985796677218436,
        "upper": 0.6146373878719946
      },
      "Q": 0.5208586518038345,
      "df": 4,
      "p": 0.9714388771169425,
      "i2": 0.0,
      "tau2": 0.0
    }
  },
  "heterogeneous": {
    "rows": [
      [
        0.1,
        -0.25,
        0.45
      ],
      [
        0.85,
        0.5,
        1.2
      ],
      [
        0.4,
        0.05,
        0.75
      ],
      [
        1.1,
        0.62,
        1.58
      ],
      [
        -0.2,
        -0.62,
        0.22
      ],
      [
        0.62,
        0.18,
        1.06
      ]
    ],
    "linear": {
      "fixed": {
        "estimate": 0.45036487405293313,
        "se": 0.08101249801444102,
        "lower": 0.291583295647006,
        "upper": 0.6091464524588602
      },
      "random": {
        "estimate": 0.47054272785260326,
        "se": 0.1856671228691045,
        "lower": 0.10664185391598535,
        "upper": 0.8344436017892212
      },
      "Q": 25.755807345193116,
      "df": 5,
      "p": 9.951160398599677e-05,
      "i2": 0.8058690246829647,
      "tau2": 0.16540318374286395
    }
  },
  "two": {
    "rows": [
      [
        0.3,
        0.0,
        0.6
      ],
      [
        0.9,
        0.4,
        1.4
      ]
    ],
    "linear": {
      "fixed": {
        "estimate": 0.4588235294117647,
        "se": 0.13125132793957606,
        "lower": 0.20157565372713981,
        "upper": 0.7160714050963896
      },
      "random": {
        "estimate": 0.5652909643306269,
        "se": 0.2979853735385383,
        "lower": -0.01874963572462318,
        "upper": 1.1493315643858768
      },
      "Q": 4.067427050784003,
      "df": 1,
      "p": 0.04371781741416016,
      "i2": 0.7541443306752733,
      "tau2": 0.13574597952154924
    }
  },
  "ratios": {
    "rows": [
      [
        1.1051709180756477,
        0.7788007830714049,
        1.568312185490169
      ],
      [
        2.3396468519259908,
        1.6487212707001282,
        3.3201169227365472
      ],
      [
        1.4918246976412703,
        1.0512710963760241,
        2.117000016612675
      ],
      [
        3.0041660239464334,
        1.858928041846342,
        4.854955811237434
      ],
      [
        0.8187307530779818,
        0.5379444375946745,
        1.2460767305873808
      ],
      [
        1.858928041846342,
        1.1972173631218102,
        2.8863709892679585
      ]
    ],
    "log": {
      "fixed": {
        "estimate": 1.568884526323363,
        "se": 0.08101249801444102,
        "lower": 1.3385451238291985,
        "upper": 1.8388611733129463
      },
      "random": {
        "estimate": 1.6008627903146209,
        "se": 0.1856671228691045,
        "lower": 1.1125357328030667,
        "upper": 2.3035320105691883
      },
      "Q": 25.755807345193116,
      "df": 5,
      "p": 9.951160398599677e-05,
      "i2": 0.8058690246829647,
      "tau2": 0.16540318374286395
    }
  }
}

const asStudies = (rows) => rows.map(([estimate, lower, upper]) => ({ estimate, lower, upper }))

describe('pooled effect against statsmodels', () => {
  ;['homogeneous', 'heterogeneous', 'two'].forEach((name) => {
    it(`${name}: fixed and random effects, Q, I squared and tau squared`, () => {
      const ref = REF[name]
      const got = pool(asStudies(ref.rows))
      const want = ref.linear
      ;['fixed', 'random'].forEach((m) => {
        ;['estimate', 'se', 'lower', 'upper'].forEach((k) => expect(got[m][k]).toBeCloseTo(want[m][k], 5))
      })
      expect(got.Q).toBeCloseTo(want.Q, 6)
      expect(got.df).toBe(want.df)
      expect(got.p / want.p).toBeCloseTo(1, 6)
      expect(got.i2).toBeCloseTo(want.i2, 6)
      expect(got.tau2).toBeCloseTo(want.tau2, 6)
    })
  })

  it('ratios are pooled on the log scale and returned as ratios', () => {
    const want = REF.ratios.log
    const got = pool(asStudies(REF.ratios.rows), { log: true })
    ;['fixed', 'random'].forEach((m) => {
      ;['estimate', 'lower', 'upper'].forEach((k) => expect(got[m][k]).toBeCloseTo(want[m][k], 5))
    })
    expect(got.Q).toBeCloseTo(want.Q, 6)
  })

  it('the random effects interval is not narrower than the fixed one when the studies disagree', () => {
    const g = pool(asStudies(REF.heterogeneous.rows))
    expect(g.tau2).toBeGreaterThan(0)
    expect(g.random.upper - g.random.lower).toBeGreaterThan(g.fixed.upper - g.fixed.lower)
  })

  it('studies that agree have no heterogeneity: both models give the same effect', () => {
    const g = pool(asStudies([[0.5, 0.1, 0.9], [0.5, 0.2, 0.8], [0.5, 0.0, 1.0]]))
    expect(g.tau2).toBe(0)
    expect(g.i2).toBe(0)
    expect(g.random.estimate).toBeCloseTo(g.fixed.estimate, 12)
  })

  it('needs two studies with an interval', () => {
    expect(pool([{ estimate: 1, lower: 0, upper: 2 }])).toBeNull()
    expect(pool([{ estimate: 1, lower: 1, upper: 1 }, { estimate: 2, lower: 2, upper: 2 }])).toBeNull()
  })
})
