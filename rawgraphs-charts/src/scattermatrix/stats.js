// BioChartist: Gaussian kernel density with Silverman's rule of thumb (as R's bw.nrd0)
import * as d3 from 'd3'

export function bandwidth(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const sd = d3.deviation(sorted) || 0
  const iqr = d3.quantileSorted(sorted, 0.75) - d3.quantileSorted(sorted, 0.25)
  const spread = Math.min(sd, iqr / 1.34) || sd || Math.abs(sorted[0]) || 1
  return 0.9 * spread * Math.pow(sorted.length, -0.2)
}

/** [x, density] at `steps` + 1 places of the domain; empty with fewer than 2 values. */
export function density(values, [from, to], steps = 100) {
  if (values.length < 2) return []
  const bw = bandwidth(values)
  const norm = values.length * bw * Math.sqrt(2 * Math.PI)
  return d3.range(steps + 1).map((i) => {
    const x = from + ((to - from) * i) / steps
    let sum = 0
    for (let j = 0; j < values.length; j++) {
      const u = (x - values[j]) / bw
      sum += Math.exp(-0.5 * u * u)
    }
    return [x, sum / norm]
  })
}
