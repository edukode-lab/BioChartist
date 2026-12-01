import { describe, expect, it } from 'vitest'
import { densityAt, densityCurve, quantileSorted, silvermanBandwidth } from '../../../rawgraphs-charts/src/ridgeline/density'

// Reference values from NumPy and SciPy 1.18.1: np.percentile, the rule of Silverman worked out with
// np.std and np.percentile, and scipy.stats.gaussian_kde with that bandwidth.
const REF = {
  "bimodal": {
    "values": [
      1.2,
      1.5,
      1.7,
      2.0,
      2.1,
      5.8,
      6.1,
      6.4,
      6.6,
      7.0,
      7.3
    ],
    "h": 1.4292062906089862,
    "q": [
      1.85,
      5.8,
      6.5
    ],
    "at": [
      {
        "x": -1.6584125812179724,
        "d": 0.00900460277244127
      },
      {
        "x": 0.3110582791880181,
        "d": 0.07893585957616873
      },
      {
        "x": 2.280529139594009,
        "d": 0.11712240581233556
      },
      {
        "x": 4.249999999999999,
        "d": 0.07370174944695242
      },
      {
        "x": 6.219470860405989,
        "d": 0.14124486897530739
      },
      {
        "x": 8.18894172081198,
        "d": 0.07914104622906619
      },
      {
        "x": 10.158412581217972,
        "d": 0.008278032482993991
      }
    ],
    "area": 1.0
  },
  "skewed": {
    "values": [
      0.4,
      0.5,
      0.5,
      0.7,
      0.9,
      1.2,
      1.9,
      3.3,
      6.8,
      12.5
    ],
    "h": 1.0170655702068785,
    "q": [
      0.55,
      1.05,
      2.9499999999999997
    ],
    "at": [
      {
        "x": -1.634131140413757,
        "d": 0.019467574119406576
      },
      {
        "x": 1.0605792397241616,
        "d": 0.2449690979929094
      },
      {
        "x": 3.75528961986208,
        "d": 0.046860577611855844
      },
      {
        "x": 6.449999999999999,
        "d": 0.03729559526337384
      },
      {
        "x": 9.144710380137917,
        "d": 0.002920892654075629
      },
      {
        "x": 11.839420760275836,
        "d": 0.031765912966183876
      },
      {
        "x": 14.534131140413757,
        "d": 0.005308504003563564
      }
    ],
    "area": 0.9999999999999999
  },
  "tight": {
    "values": [
      10.01,
      10.03,
      10.02,
      10.05,
      9.99,
      10.0,
      10.04
    ],
    "h": 0.013174261872479434,
    "q": [
      10.004999999999999,
      10.02,
      10.035
    ],
    "at": [
      {
        "x": 9.963651476255041,
        "d": 0.6909924186835917
      },
      {
        "x": 9.982434317503362,
        "d": 6.012365528294029
      },
      {
        "x": 10.00121715875168,
        "d": 12.806941421561241
      },
      {
        "x": 10.02,
        "d": 14.192829608364168
      },
      {
        "x": 10.03878284124832,
        "d": 12.806941421560307
      },
      {
        "x": 10.05756568249664,
        "d": 6.01236552829234
      },
      {
        "x": 10.07634852374496,
        "d": 0.6909924186832239
      }
    ],
    "area": 1.0
  }
}

describe('kernel density against SciPy', () => {
  Object.entries(REF).forEach(([name, ref]) => {
    it(`${name}: quartiles, bandwidth and density`, () => {
      const sorted = [...ref.values].sort((a, b) => a - b)
      ;[0.25, 0.5, 0.75].forEach((p, i) => expect(quantileSorted(sorted, p)).toBeCloseTo(ref.q[i], 10))
      const h = silvermanBandwidth(ref.values)
      expect(h / ref.h).toBeCloseTo(1, 10)
      ref.at.forEach(({ x, d }) => expect(densityAt(ref.values, h, x) / d).toBeCloseTo(1, 8))
    })

    it(`${name}: the curve integrates to one`, () => {
      const h = silvermanBandwidth(ref.values)
      const c = densityCurve(ref.values, h, Math.min(...ref.values) - 8 * h, Math.max(...ref.values) + 8 * h, 4000)
      let area = 0
      for (let i = 1; i < c.length; i++) area += ((c[i].d + c[i - 1].d) / 2) * (c[i].x - c[i - 1].x)
      expect(area).toBeCloseTo(1, 4)
      expect(ref.area).toBeCloseTo(1, 4)
    })
  })

  it('scales the bandwidth with the smoothing', () => {
    const v = REF.skewed.values
    expect(silvermanBandwidth(v, 200) / silvermanBandwidth(v, 100)).toBeCloseTo(2, 10)
  })

  it('needs two values', () => {
    expect(silvermanBandwidth([3])).toBeNaN()
  })
})
