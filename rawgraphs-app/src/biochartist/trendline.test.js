import { describe, expect, it } from 'vitest'
import { bandHalf, equationText, movingAverage, pValueText } from '../../../rawgraphs-charts/src/trendline'
import { linearFit } from '../../../rawgraphs-charts/src/regression/stats'

// Reference values from pandas 3.1.2: Series.rolling(window, center=True, min_periods=1).mean()
const CASES = [{"w": 3, "x": [1.329, 3.258, 14.341, 21.862, 24.247, 30.157, 35.804, 38.877, 43.02, 43.512, 45.769, 45.912], "y": [9.857, 17.567, 12.479, 10.833, 8.028, 14.177, 8.481, 14.71, 8.805, 10.558, 5.432, 17.03], "ma": [13.712, 13.301, 13.626333333333333, 10.446666666666667, 11.012666666666666, 10.228666666666667, 12.456000000000001, 10.665333333333335, 11.357666666666667, 8.264999999999999, 11.006666666666668, 11.231000000000002]}, {"w": 4, "x": [3.113, 4.487, 9.754, 18.507, 23.886, 27.725, 30.297, 35.41, 39.643, 44.143, 45.641, 46.162], "y": [10.065, 11.528, 10.274, 8.938, 10.084, 13.157, 9.451, 7.714, 7.09, 9.335, 7.751, 15.642], "ma": [10.7965, 10.622333333333332, 10.20125, 10.206, 10.61325, 10.407499999999999, 10.1015, 9.353, 8.3975, 7.9725, 9.9545, 10.90933333333333]}, {"w": 5, "x": [0.367, 3.73, 8.47, 8.972, 10.979, 13.373, 27.003, 29.734, 29.798, 30.835, 33.634, 36.16, 38.323, 39.102, 40.012], "y": [17.161, 10.569, 8.472, 7.318, 9.221, 10.095, 11.785, 10.017, 11.452, 5.17, 7.743, 6.98, 10.494, 11.374, 5.602], "ma": [12.067333333333332, 10.88, 10.5482, 9.135, 9.3782, 9.687199999999999, 10.514, 9.703800000000001, 9.2334, 8.272400000000001, 8.367799999999999, 8.3522, 8.4386, 8.612499999999999, 9.156666666666666]}, {"w": 1, "x": [17.101, 20.343, 24.239, 25.516, 27.827, 28.446, 32.726, 33.388, 37.422], "y": [9.168, 11.364, 10.729, 9.486, 14.131, 14.336, 12.738, 13.005, 9.835], "ma": [9.168, 11.364, 10.729, 9.486, 14.131, 14.336, 12.738, 13.005, 9.835]}, {"w": 6, "x": [0.751, 9.782, 10.867, 10.928, 15.577, 25.809, 29.081, 36.573, 38.333, 41.934], "y": [11.605, 10.524, 8.29, 10.842, 9.99, 15.7, 12.808, 5.32, 14.587, 2.88], "ma": [10.139666666666665, 10.315249999999999, 10.2502, 11.158499999999998, 11.359, 10.491666666666667, 11.541166666666667, 10.214166666666667, 10.259, 8.89875]}, {"w": 20, "x": [6.255, 24.169, 24.528, 25.046, 30.44, 42.455, 47.634, 48.851], "y": [5.619, 14.152, 7.405, 10.74, 12.43, 9.681, 10.829, 10.362], "ma": [10.15225, 10.15225, 10.15225, 10.15225, 10.15225, 10.15225, 10.15225, 10.15225]}]

describe('moving average against pandas', () => {
  CASES.forEach((c) => {
    it(`${c.x.length} points, window ${c.w}`, () => {
      const got = movingAverage(c.x.map((x, i) => ({ x, y: c.y[i] })), c.w)
      expect(got).toHaveLength(c.ma.length)
      got.forEach((p, i) => {
        expect(p.x).toBe(c.x[i])
        expect(p.y).toBeCloseTo(c.ma[i], 10)
      })
    })
  })

  it('sorts the points by x and leaves out the ones that are not numbers', () => {
    const got = movingAverage([{ x: 3, y: 30 }, { x: 1, y: 10 }, { x: 2, y: NaN }, { x: 4, y: 20 }], 1)
    expect(got.map((p) => p.x)).toEqual([1, 3, 4])
  })
})

describe('trend line bands', () => {
  const fit = linearFit([1, 2, 3, 4, 5, 6, 7].map((x, i) => ({ x, y: 2 * x + [0.3, -0.2, 0.4, -0.5, 0.1, 0.2, -0.3][i] })))
  it('the standard deviation band is the residual SD, the same all along the line', () => {
    const a = bandHalf(fit.at(1), 'sd')
    const b = bandHalf(fit.at(7), 'sd')
    expect(a).toBeCloseTo(fit.s, 12)
    expect(b).toBeCloseTo(fit.s, 12)
  })
  it('the other bands are the ones of the regression, the prediction one the widest', () => {
    const e = fit.at(4)
    expect(bandHalf(e, 'confidence')).toBe(e.ci)
    expect(bandHalf(e, 'prediction')).toBe(e.pi)
    expect(e.pi).toBeGreaterThan(e.ci)
    expect(bandHalf(e, 'prediction')).toBeGreaterThan(bandHalf(e, 'sd'))
  })
  it('writes the equation and the p value like the regression chart', () => {
    expect(equationText({ slope: -1.234, intercept: 0.5 }, 'y', 'x')).toBe('y = −1.23·x + 0.5')
    expect(pValueText(0.0004)).toBe('p < 0.001')
  })
})
