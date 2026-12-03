// Same data and options must give the very same SVG, render after render, for
// every chart in the catalogue (with its shipped example, or its template table).
import fs from 'fs'
import path from 'path'
import { describe, expect, it, vi } from 'vitest'

// Some charts (beeswarm: a force simulation) are drawn four times here; under a parallel full run 5 s is too tight
vi.setConfig({ testTimeout: 30000 })
import * as d3 from 'd3'
import { inferTypes, parseDataset } from '@rawgraphs/rawgraphs-core'
import charts from '../charts'
import { renderChart } from './render'
import { DEFAULT_STYLE } from './globalStyle'
import { inferTypesWithDates } from './dataOps'
import { buildDimensionMapping } from './autoMap'
import { templateTable } from './templates'
import { SAMPLES } from './samples'

// jsdom has no canvas: charts that measure their labels get a fixed-width font
HTMLCanvasElement.prototype.getContext = function () {
  return { font: '', measureText: (s) => ({ width: String(s).length * 6 }) }
}
// ...nor SVG layout: text is 6 px a character, 12 px high
window.SVGElement.prototype.getComputedTextLength = function () {
  return (this.textContent || '').length * 6
}
window.SVGElement.prototype.getBBox = function () {
  return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
}

const DIR = path.resolve(__dirname, '../../public/sample-datasets')
const OPTS = { locale: 'en-US', decimal: '.', group: '', dateLocale: undefined }

function context(chart) {
  const id = chart.metadata.id
  const sample = SAMPLES.find((s) => s.chartId === id)
  let rows, map, src
  if (sample) {
    const text = fs.readFileSync(path.join(DIR, sample.url.replace('./sample-datasets/', '')), 'utf8')
    rows = d3.dsvFormat(sample.delimiter || ',').parse(text)
    map = sample.map
    src = 'sample'
  } else {
    const t = templateTable(id, 'en')
    if (!t) return null
    rows = t.rows
    map = t.map
    src = 'template'
  }
  const types = inferTypesWithDates(inferTypes, rows, OPTS)
  const data = parseDataset(rows, types, OPTS)
  const mapping = {}
  Object.entries(map).forEach(([dimId, cols]) => {
    const dim = chart.dimensions.find((d) => d.id === dimId)
    if (dim && cols.every((c) => c in data.dataTypes)) mapping[dimId] = buildDimensionMapping(dim, cols, data.dataTypes)
  })
  return { data, mapping, src }
}

function draw(chart, ctx, style = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  renderChart(node, { chart, data: ctx.data, mapping: ctx.mapping, visualOptions: {}, style: { ...DEFAULT_STYLE, ...style } })
  const svg = node.querySelector('svg')
  const out = svg ? svg.outerHTML : ''
  node.remove()
  return out
}

const catalogue = charts.filter((c) => c && c.metadata && !/test|empty/i.test(c.metadata.id || ''))

describe('every chart renders the same SVG twice', () => {
  it('covers the catalogue', () => {
    expect(catalogue.length).toBeGreaterThan(60)
  })

  describe.each(catalogue.map((c) => [c.metadata.id, c]))('%s', (id, chart) => {
    const ctx = context(chart)
    it.skipIf(!ctx)('plain style', () => {
      const a = draw(chart, ctx)
      const b = draw(chart, ctx)
      expect(a.length).toBeGreaterThan(200)
      expect(b).toBe(a)
    })
    it.skipIf(!ctx)('with fill patterns', () => {
      const a = draw(chart, ctx, { patterns: true })
      expect(draw(chart, ctx, { patterns: true })).toBe(a)
    })
  })
})
