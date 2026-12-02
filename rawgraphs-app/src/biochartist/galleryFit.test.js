import { describe, it, expect } from 'vitest'
import { assessMapping, CHART_FIT } from './autoMap'
import { messageOnly } from './render'

const chart = (id) => ({ metadata: { id }, dimensions: [] })
const col = (distinct, type = 'string') => ({ type, distinct })

describe('charts that need enough of what they show', () => {
  it('rank-abundance and diversity need a few species', () => {
    for (const id of ['igraphs.rankabundance', 'igraphs.diversity']) {
      const m = { species: { value: ['sp'] } }
      expect(assessMapping(chart(id), m, { sp: col(3) })).toBe('possible')
      expect(assessMapping(chart(id), m, { sp: col(12) })).toBe('good')
    }
  })

  it('the scatter plot matrix wants three variables or more', () => {
    const p = { a: col(9, 'number'), b: col(9, 'number'), c: col(9, 'number') }
    const two = { variables: { value: ['a', 'b'] } }
    const three = { variables: { value: ['a', 'b', 'c'] } }
    expect(assessMapping(chart('igraphs.scattermatrix'), two, p)).toBe('possible')
    expect(assessMapping(chart('igraphs.scattermatrix'), three, p)).toBe('good')
  })

  it('the matrix plot wants categories on both sides', () => {
    const p = { a: col(5), b: col(8), c: col(300, 'number'), d: col(1) }
    const id = 'rawgraphs.matrixplot'
    expect(assessMapping(chart(id), { x: { value: ['a'] }, y: { value: ['b'] } }, p)).toBe('good')
    expect(assessMapping(chart(id), { x: { value: ['a'] }, y: { value: ['c'] } }, p)).toBe('possible')
    expect(assessMapping(chart(id), { x: { value: ['a'] }, y: { value: ['d'] } }, p)).toBe('possible')
  })

  it('the beeswarm wants a few hundred records at most', () => {
    const id = 'rawgraphs.beeswarm'
    expect(assessMapping(chart(id), {}, {}, 120)).toBe('good')
    expect(assessMapping(chart(id), {}, {}, 781)).toBe('possible')
    expect(assessMapping(chart(id), {}, {})).toBe('good') // the count is not known
  })

  it('leaves the other charts alone', () => {
    expect(CHART_FIT['rawgraphs.barchart']).toBeUndefined()
    expect(assessMapping(chart('rawgraphs.barchart'), {}, {})).toBe('good')
  })
})

describe('messageOnly', () => {
  const NS = 'http://www.w3.org/2000/svg'
  const svg = (shapes) => {
    const s = document.createElementNS(NS, 'svg')
    s.setAttribute('width', '480')
    const bg = document.createElementNS(NS, 'rect')
    bg.setAttribute('width', '480')
    s.appendChild(bg)
    shapes.forEach((tag) => s.appendChild(document.createElementNS(NS, tag)))
    const t = document.createElementNS(NS, 'text')
    t.setAttribute('class', 'ig-volcano-message')
    t.textContent = ' The condition needs exactly two groups '
    s.appendChild(t)
    return s
  }

  it('returns the notice when nothing else was drawn', () => {
    expect(messageOnly(svg([]))).toBe('The condition needs exactly two groups')
  })

  it('returns null when the chart drew shapes besides the notice', () => {
    expect(messageOnly(svg(['path']))).toBeNull()
  })

  it('returns null for a chart without a notice', () => {
    const s = document.createElementNS(NS, 'svg')
    expect(messageOnly(s)).toBeNull()
    expect(messageOnly(null)).toBeNull()
  })
})
