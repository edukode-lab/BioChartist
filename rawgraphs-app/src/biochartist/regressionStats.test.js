import { describe, expect, it } from 'vitest'
import { linearFit } from '../../../rawgraphs-charts/src/regression/stats'

// Reference values from SciPy 1.18.1 (scipy.stats.linregress) and statsmodels 0.15.0 (OLS get_prediction:
// confidence and prediction intervals at 95%).
const REF = {
  "small": {
    "x": [
      1.0,
      2.0,
      3.0,
      4.0,
      5.0,
      6.0,
      7.0
    ],
    "y": [
      2.1,
      3.9,
      6.2,
      7.8,
      10.1,
      12.2,
      13.8
    ],
    "slope": 1.9857142857142858,
    "intercept": 0.07142857142857117,
    "r": 0.9991729127558839,
    "r2": 0.9983465095850772,
    "p": 3.776936574882503e-08,
    "se": 0.03614031611621056,
    "n": 7,
    "probe": [
      {
        "x": 1.0,
        "y": 2.0571428571428543,
        "ci": 0.3349616271084289,
        "pi": 0.5948607436936023
      },
      {
        "x": 4.0,
        "y": 8.014285714285716,
        "ci": 0.18580328028496718,
        "pi": 0.5255310378248215
      },
      {
        "x": 9.0,
        "y": 17.94285714285715,
        "ci": 0.500290643020378,
        "pi": 0.7013920018408548
      }
    ]
  },
  "noisy": {
    "x": [
      4.2,
      5.1,
      6.3,
      7.7,
      8.1,
      9.4,
      10.2,
      11.8,
      12.5,
      13.9,
      15.2
    ],
    "y": [
      11.0,
      9.5,
      14.2,
      12.8,
      17.5,
      15.1,
      19.9,
      16.4,
      22.3,
      20.1,
      24.8
    ],
    "slope": 1.1999550820454514,
    "intercept": 5.302244494041352,
    "r": 0.9047425133631257,
    "r2": 0.8185590154866257,
    "p": 0.00012946391344353808,
    "se": 0.18831565861080882,
    "n": 11,
    "probe": [
      {
        "x": 4.2,
        "y": 10.342055838632245,
        "ci": 2.6864702735057335,
        "pi": 5.542878444795322
      },
      {
        "x": 9.490909090909092,
        "y": 16.69090909090909,
        "ci": 1.4618288335116603,
        "pi": 5.063923623222678
      },
      {
        "x": 17.2,
        "y": 25.941471905223118,
        "ci": 3.5947263835459147,
        "pi": 6.0355974597307025
      }
    ]
  },
  "negative": {
    "x": [
      0.5,
      1.5,
      2.2,
      3.8,
      4.4,
      5.9,
      6.1,
      7.3
    ],
    "y": [
      9.0,
      8.1,
      8.8,
      6.2,
      5.9,
      4.1,
      4.6,
      2.2
    ],
    "slope": -0.9776560252211441,
    "intercept": 9.986461999938784,
    "r": -0.9732571006561267,
    "r2": 0.94722938397757,
    "p": 4.6861237853100616e-05,
    "se": 0.094206085258907,
    "n": 8,
    "probe": [
      {
        "x": 0.5,
        "y": 9.497633987328209,
        "ci": 0.9530505919018601,
        "pi": 1.7545203773306604
      },
      {
        "x": 3.9625,
        "y": 6.112499999999997,
        "ci": 0.5208210253705241,
        "pi": 1.5624630761115732
      },
      {
        "x": 9.3,
        "y": 0.8942609653821396,
        "ci": 1.3360617302491073,
        "pi": 1.9887426356319398
      }
    ]
  }
}

describe('linear regression against SciPy and statsmodels', () => {
  Object.entries(REF).forEach(([name, ref]) => {
    it(`${name}: slope, intercept, r, R², p and standard error`, () => {
      const f = linearFit(ref.x.map((x, i) => ({ x, y: ref.y[i] })))
      expect(f.n).toBe(ref.n)
      expect(f.slope).toBeCloseTo(ref.slope, 10)
      expect(f.intercept).toBeCloseTo(ref.intercept, 10)
      expect(f.r).toBeCloseTo(ref.r, 10)
      expect(f.r2).toBeCloseTo(ref.r2, 10)
      expect(f.p / ref.p).toBeCloseTo(1, 7)
      expect(f.se).toBeCloseTo(ref.se, 10)
    })

    it(`${name}: the line and its confidence and prediction intervals`, () => {
      const f = linearFit(ref.x.map((x, i) => ({ x, y: ref.y[i] })))
      ref.probe.forEach((q) => {
        const e = f.at(q.x)
        expect(e.y).toBeCloseTo(q.y, 10)
        // the critical t of the chart is tabulated to 4 decimals
        expect(e.ci / q.ci).toBeCloseTo(1, 4)
        expect(e.pi / q.pi).toBeCloseTo(1, 4)
      })
    })
  })

  it('needs three points and some spread in x', () => {
    expect(linearFit([{ x: 1, y: 1 }, { x: 2, y: 2 }])).toBeNull()
    expect(linearFit([{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }])).toBeNull()
  })

  it('leaves out points that are not numbers', () => {
    const f = linearFit([{ x: 1, y: 1 }, { x: 2, y: 2.1 }, { x: 3, y: NaN }, { x: 4, y: 4.2 }, { x: 5, y: 4.9 }])
    expect(f.n).toBe(4)
  })

  it('a perfect line has p = 0 and R² = 1', () => {
    const f = linearFit([1, 2, 3, 4].map((x) => ({ x, y: 2 * x + 1 })))
    expect(f.p).toBe(0)
    expect(f.r2).toBeCloseTo(1, 12)
  })
})
