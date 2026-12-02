import { describe, expect, it } from 'vitest'
import { hiddenKeys, hideKeys, showHidden } from './selection'

describe('hidden parts', () => {
  it('lists the parts hidden with Delete', () => {
    const offsets = hideKeys({ a: { dx: 3, dy: 0, rot: 0 } }, ['b', 'c'])
    expect(hiddenKeys(offsets).sort()).toEqual(['b', 'c'])
    expect(hiddenKeys(null)).toEqual([])
    expect(hiddenKeys({ a: { dx: 1, dy: 1, rot: 0 } })).toEqual([])
  })

  it('showing them again leaves no entry for a part that was only hidden', () => {
    expect(showHidden(hideKeys(null, ['a', 'b']))).toBeNull()
  })

  it('a part that was moved before it was hidden comes back at its place', () => {
    const offsets = hideKeys({ a: { dx: 5, dy: -2, rot: 0 }, b: { dx: 0, dy: 0, rot: 40 } }, ['a', 'b'])
    expect(showHidden(offsets)).toEqual({ a: { dx: 5, dy: -2, rot: 0 }, b: { dx: 0, dy: 0, rot: 40 } })
  })

  it('the parts that were never hidden are not touched', () => {
    const offsets = hideKeys({ a: { dx: 1, dy: 2, rot: 0 }, b: { dx: 4, dy: 0, rot: 0 } }, ['b'])
    expect(showHidden(offsets)).toEqual({ a: { dx: 1, dy: 2, rot: 0 }, b: { dx: 4, dy: 0, rot: 0 } })
  })
})
