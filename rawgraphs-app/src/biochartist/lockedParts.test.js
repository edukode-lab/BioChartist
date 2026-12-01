import { describe, expect, it } from 'vitest'
import { CONTENT_KEYS, DEFAULT_STYLE } from './globalStyle'
import { freeKeys, hideKeys, keepLocked, lockKeys, unlockKeys } from './selection'
import { applyTheme, themeStyle } from './themes'
import { emptyHistory, LOOK_PAUSE, pushUndo, recordNeeded, stepHistory } from './lookHistory'

describe('locked parts', () => {
  it('the locked list is saved with the project, empty by default', () => {
    expect(DEFAULT_STYLE.locked).toBeNull()
    expect(CONTENT_KEYS).toContain('locked')
  })

  it('locking adds the parts once, unlocking takes them out, and an empty list is null', () => {
    const a = lockKeys(null, ['x#1', 'y#1'])
    expect(a).toEqual(['x#1', 'y#1'])
    expect(lockKeys(a, ['y#1', 'z#1'])).toEqual(['x#1', 'y#1', 'z#1'])
    expect(unlockKeys(a, ['x#1'])).toEqual(['y#1'])
    expect(unlockKeys(a, ['x#1', 'y#1'])).toBeNull()
    expect(unlockKeys(null, ['x#1'])).toBeNull()
  })

  it('the parts that can move are the ones that are not locked', () => {
    expect(freeKeys(['a', 'b', 'c'], ['b'])).toEqual(['a', 'c'])
    expect(freeKeys(['a'], null)).toEqual(['a'])
    expect(freeKeys(['a'], ['a'])).toEqual([])
  })

  it('hiding leaves the locked parts alone when only the free ones are passed', () => {
    const offsets = { a: { dx: 1, dy: 1, rot: 0 } }
    const out = hideKeys(offsets, freeKeys(['a', 'b'], ['a']))
    expect(out.a).toEqual({ dx: 1, dy: 1, rot: 0 })
    expect(out.b.hide).toBe(true)
  })

  it('reset keeps the places of the locked parts', () => {
    const offsets = { a: { dx: 5, dy: 0, rot: 0 }, b: { dx: 2, dy: 2, rot: 30 } }
    expect(keepLocked(offsets, ['a'])).toEqual({ a: { dx: 5, dy: 0, rot: 0 } })
    expect(keepLocked(offsets, null)).toBeNull()
    // a locked part that was never moved has nothing to keep
    expect(keepLocked(offsets, ['zzz'])).toBeNull()
  })

  it('a style copied from another figure does not carry the locks, nor replace the ones here', () => {
    expect(themeStyle({ ...DEFAULT_STYLE, locked: ['a'], palette: 'okabe' }).locked).toBeUndefined()
    const here = { ...DEFAULT_STYLE, locked: ['a'], labelOffsets: { a: { dx: 3, dy: 0, rot: 0 } } }
    const next = applyTheme(here, { palette: 'okabe', locked: ['b'] })
    expect(next.palette).toBe('okabe')
    expect(next.locked).toEqual(['a'])
    expect(next.labelOffsets).toEqual(here.labelOffsets)
  })

  it('locking and unlocking can be undone, like any other edit of the figure', () => {
    let style = { ...DEFAULT_STYLE }
    let history = emptyHistory()
    history = pushUndo(history, { style, look: true })
    style = { ...style, locked: lockKeys(style.locked, ['Legend#1']) }
    expect(recordNeeded(0, LOOK_PAUSE + 1)).toBe(true)
    const back = stepHistory(history, 'undo', 'redo', { style })
    expect(back.step.style.locked).toBeNull()
    const forward = stepHistory(back.history, 'redo', 'undo', { style: back.step.style })
    expect(forward.step.style.locked).toEqual(['Legend#1'])
  })
})
