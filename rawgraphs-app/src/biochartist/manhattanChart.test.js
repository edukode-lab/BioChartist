import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { manhattan } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { SAMPLES } from './samples'
import { templateTable } from './templates'
import { autoMapChart } from './autoMap'
import { chromosomeName, compareChromosomes, manhattanLayout, thinPoints } from '../../../rawgraphs-charts/src/manhattan/stats'

const typesOf = (rows) =>
  Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'number' ? 'number' : 'string']))

function draw(rows, map, visualOptions = {}, { lang = 'en' } = {}) {
  const node = document.createElement('div')
  document.body.appendChild(node)
  const dataTypes = typesOf(rows)
  const mapping = Object.fromEntries(Object.entries(map).map(([k, v]) => [k, { value: v, mappedType: dataTypes[v[0]] }]))
  const r = renderChart(node, { chart: manhattan, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang })
  const all = (selector) => Array.from(node.querySelectorAll(selector))
  const texts = (selector) => all(selector).map((t) => t.textContent)
  return { node, r, all, texts }
}

beforeAll(() => {
  window.SVGElement.prototype.getComputedTextLength = function () {
    return (this.textContent || '').length * 6
  }
  window.SVGElement.prototype.getBBox = function () {
    return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
  }
})

const rows = [
  { snp: 'a', chr: 'chr2', pos: 500, p: 1e-9 },
  { snp: 'b', chr: 'chr2', pos: 510, p: 1e-8 },
  { snp: 'c', chr: 'chr10', pos: 100, p: 0.5 },
  { snp: 'd', chr: 'chr10', pos: 900, p: 1e-6 },
  { snp: 'e', chr: 'chr1', pos: 10, p: 0.2 },
  { snp: 'f', chr: 'chr1', pos: 1000, p: 0 },
  { snp: 'g', chr: 'chrX', pos: 50, p: 0.9 },
]
const map = { chromosome: ['chr'], position: ['pos'], pvalue: ['p'], label: ['snp'] }

describe('Manhattan layout', () => {
  it('reads and orders the chromosomes', () => {
    expect(['chr7', 'Chromosome 7', 'chr_X', '3'].map(chromosomeName)).toEqual(['7', '7', 'X', '3'])
    expect(['MT', '10', 'scaffold2', 'Y', '2', 'X', 'scaffold10'].sort(compareChromosomes)).toEqual([
      '2', '10', 'X', 'Y', 'MT', 'scaffold2', 'scaffold10',
    ])
  })

  it('lays the chromosomes end to end without overlap', () => {
    const { points, chromosomes, length } = manhattanLayout(rows.map((d) => ({ chromosome: d.chr, position: d.pos, p: d.p })))
    expect(chromosomes.map((c) => c.name)).toEqual(['1', '2', '10', 'X'])
    chromosomes.slice(1).forEach((c, i) => expect(c.start).toBeGreaterThan(chromosomes[i].end))
    points.forEach((q) => {
      expect(q.x).toBeGreaterThanOrEqual(chromosomes[q.index].start)
      expect(q.x).toBeLessThanOrEqual(chromosomes[q.index].end)
    })
    expect(length).toBeCloseTo(chromosomes[3].end, 8)
    // a p of 0 goes above the smallest positive one
    expect(points[5].y).toBeCloseTo(10, 10)
    expect(points[0].y).toBeCloseTo(9, 10)
  })

  it('leaves out unusable rows and thins only the low points', () => {
    expect(manhattanLayout([{ chromosome: '', position: 1, p: 0.1 }, { chromosome: 1, position: '', p: 0.1 }, { chromosome: 1, position: 1, p: 2 }]).points).toEqual([])
    const same = [0.5, 0.5, 8, 8].map((y) => ({ x: 1, y, index: 0 }))
    const kept = thinPoints(same, { xScale: (v) => v, yScale: (v) => v, keepAbove: 5 })
    expect(kept.map((q) => q.y)).toEqual([0.5, 8, 8])
  })
})

describe('Manhattan plot', () => {
  it('draws the markers, both thresholds, the chromosome names and one name per peak', () => {
    const { r, all, texts } = draw(rows, map)
    expect(r.error).toBeNull()
    expect(all('.ig-manhattan-point')).toHaveLength(7)
    expect(all('.ig-manhattan-hit')).toHaveLength(3)
    expect(all('.ig-manhattan-threshold')).toHaveLength(2)
    expect(texts('[id="x axis"] .tick text')).toEqual(['1', '2', '10', 'X'])
    // a and b are one peak: only the strongest is named
    expect(texts('.ig-manhattan-label')).toEqual(['f', 'a'])
  })

  it('writes in Spanish and follows the options', () => {
    const { all, texts } = draw(rows, map, { suggestiveP: 0, labelTop: 1 }, { lang: 'es' })
    expect(texts('.ig-manhattan-xlabel')).toEqual(['Cromosoma'])
    expect(all('.ig-manhattan-threshold')).toHaveLength(1)
    expect(texts('.ig-manhattan-label')).toEqual(['f'])
    expect(draw(rows, map, { showThresholds: false }).all('.ig-manhattan-threshold')).toHaveLength(0)
  })

  it('draws the example file lighter, and the templates', () => {
    const sample = SAMPLES.find((s) => s.chartId === 'igraphs.manhattan')
    const [head, ...lines] = fs
      .readFileSync(path.join(__dirname, '../../public', sample.url), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map((l) => l.split('\t'))
    const table = lines.map((l) => Object.fromEntries(head.map((k, i) => [k, Number.isFinite(Number(l[i])) ? Number(l[i]) : l[i]])))
    const light = draw(table, sample.map)
    expect(light.r.error).toBeNull()
    const full = draw(table, sample.map, { thinOverlaps: false })
    expect(full.all('.ig-manhattan-point')).toHaveLength(table.length)
    expect(light.all('.ig-manhattan-point').length).toBeLessThan(table.length)
    // thinning never drops a hit
    expect(light.all('.ig-manhattan-hit')).toHaveLength(full.all('.ig-manhattan-hit').length)

    for (const lang of ['es', 'en']) {
      const template = templateTable('igraphs.manhattan', lang)
      expect(draw(template.rows, template.map, {}, { lang }).r.error).toBeNull()
      const auto = autoMapChart(manhattan, { dataset: template.rows, dataTypes: typesOf(template.rows) })
      expect(auto.ready).toBe(true)
      ;['chromosome', 'position', 'pvalue'].forEach((d) => expect(auto.mapping[d].value).toEqual(template.map[d]))
    }
  })
})
