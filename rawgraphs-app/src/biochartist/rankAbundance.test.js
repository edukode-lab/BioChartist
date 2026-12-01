import { beforeAll, describe, expect, it } from 'vitest'
import { rankabundance } from '@rawgraphs/rawgraphs-charts'
import { renderChart } from './render'
import { rankAbundance } from '../../../rawgraphs-charts/src/rankabundance/render'

// site N: sp1 x5, sp2 x3, sp3 x1; site M: sp1 x2, sp2 x2, sp3 x2
const rows = [
  ...Array(5).fill({ g: 'N', sp: 'sp1' }),
  ...Array(3).fill({ g: 'N', sp: 'sp2' }),
  { g: 'N', sp: 'sp3' },
  ...Array(2).fill({ g: 'M', sp: 'sp1' }),
  ...Array(2).fill({ g: 'M', sp: 'sp2' }),
  ...Array(2).fill({ g: 'M', sp: 'sp3' }),
]
const dataTypes = { g: 'string', sp: 'string' }
const mapping = {
  species: { value: ['sp'], mappedType: 'string' },
  group: { value: ['g'], mappedType: 'string' },
  color: { value: ['g'], mappedType: 'string' },
}
function draw(visualOptions = {}) {
  const node = document.createElement('div')
  const r = renderChart(node, { chart: rankabundance, data: { dataset: rows, dataTypes }, mapping, visualOptions, lang: 'en' })
  return { node, r }
}

describe('rank-abundance curves', () => {
  beforeAll(() => {
    window.SVGElement.prototype.getComputedTextLength = function () {
      return (this.textContent || '').length * 6
    }
    window.SVGElement.prototype.getBBox = function () {
      return { x: 0, y: 0, width: (this.textContent || '').length * 6, height: 12 }
    }
  })

  it('ranks the species of each group from the most to the least abundant', () => {
    const curves = rankAbundance(
      rows.map((d) => ({ species: d.sp, group: d.g, color: d.g })),
      false
    )
    const n = curves.find((c) => c.group === 'N')
    expect(n.species.map((s) => [s.name, s.abundance, s.rank])).toEqual([['sp1', 5, 1], ['sp2', 3, 2], ['sp3', 1, 3]])
    expect(n.total).toBe(9)
  })

  it('uses the abundance column when there is one', () => {
    const c = rankAbundance(
      [{ species: 'a', group: 'x', count: 10 }, { species: 'b', group: 'x', count: 40 }, { species: 'a', group: 'x', count: 5 }],
      true
    )[0]
    expect(c.species.map((s) => [s.name, s.abundance])).toEqual([['b', 40], ['a', 15]])
  })

  it('draws a curve and a point per species, on a log axis by default', () => {
    const { node, r } = draw()
    expect(r.error).toBeNull()
    expect(node.querySelectorAll('.ig-rank-curve')).toHaveLength(2)
    expect(node.querySelectorAll('.ig-rank-dot')).toHaveLength(6)
    const cy = Array.from(node.querySelectorAll('.ig-rank-dot')).map((c) => Number(c.getAttribute('cy')))
    expect(cy.every(Number.isFinite)).toBe(true)
    expect(node.querySelector('.ig-rank-ylabel').textContent).toBe('Abundance')
  })

  it('shows relative abundance, linear axis and names when asked', () => {
    const { node, r } = draw({ relative: true, yLog: false, labelTop: 2 })
    expect(r.error).toBeNull()
    expect(node.querySelector('.ig-rank-ylabel').textContent).toBe('Relative abundance (%)')
    expect(node.querySelectorAll('.ig-rank-name')).toHaveLength(4)
  })
})
