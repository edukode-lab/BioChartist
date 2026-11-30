import { describe, expect, it } from 'vitest'
import { fromUnit, toUnit } from './SizePage'

describe('size units', () => {
  it('converts at 96 px per inch', () => {
    expect(toUnit(96, 'in')).toBe(1)
    expect(toUnit(900, 'px')).toBe(900)
    expect(toUnit(336, 'mm')).toBe(88.9)
    expect(toUnit(378, 'cm')).toBe(10)
  })
  it('round-trips to whole pixels', () => {
    ;[100, 336, 805, 900, 5000].forEach((px) => {
      ;['px', 'mm', 'cm', 'in'].forEach((u) => expect(Math.abs(fromUnit(toUnit(px, u), u) - px)).toBeLessThanOrEqual(1))
    })
  })
  it('unknown units behave as pixels', () => {
    expect(toUnit(500, 'pt?')).toBe(500)
    expect(fromUnit(500, 'pt?')).toBe(500)
  })
})
