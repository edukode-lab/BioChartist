import { beforeEach, describe, expect, it, vi } from 'vitest'
import { pointCardEnabled, reloadPointCardFlag, setPointCardEnabled, subscribe } from './pointCardFlag'

beforeEach(() => {
  window.localStorage.removeItem('ig-point-card')
  reloadPointCardFlag()
})

describe('the point card switch', () => {
  it('is off until it is turned on', () => {
    expect(pointCardEnabled()).toBe(false)
  })

  it('turns on and off, and says so to whoever is listening', () => {
    const heard = []
    const stop = subscribe(() => heard.push(pointCardEnabled()))
    setPointCardEnabled(true)
    setPointCardEnabled(false)
    stop()
    setPointCardEnabled(true) // nobody listens any more
    expect(heard).toEqual([true, false])
  })

  it('is remembered for the next visit', () => {
    setPointCardEnabled(true)
    expect(window.localStorage.getItem('ig-point-card')).toBe('1')
    reloadPointCardFlag()
    expect(pointCardEnabled()).toBe(true)
    setPointCardEnabled(false)
    reloadPointCardFlag()
    expect(pointCardEnabled()).toBe(false)
  })

  it('stays off, without failing, where the browser keeps nothing', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    reloadPointCardFlag()
    expect(pointCardEnabled()).toBe(false)
    spy.mockRestore()
  })
})
