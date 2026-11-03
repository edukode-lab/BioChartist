import { describe, expect, it } from 'vitest'
import { layoutFor, regionAnchors } from '../../../rawgraphs-charts/src/venn/layouts'

describe('Venn layouts', () => {
  it('has every region of the diagram for 2, 3 and 4 sets', () => {
    expect(regionAnchors(layoutFor(2)).size).toBe(3)
    expect(regionAnchors(layoutFor(3)).size).toBe(7)
    expect(regionAnchors(layoutFor(4)).size).toBe(15)
  })

  it('puts each number inside its region, with room for it', () => {
    const shapes = layoutFor(4)
    regionAnchors(shapes).forEach((a) => {
      expect(a.room).toBeGreaterThan(0.01)
      expect(Math.abs(a.x)).toBeLessThan(1)
      expect(Math.abs(a.y)).toBeLessThan(1)
    })
  })

  it('does not draw 1 or 5 sets', () => {
    expect(layoutFor(1)).toBeNull()
    expect(layoutFor(5)).toBeNull()
  })
})
