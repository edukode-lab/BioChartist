// Whether the card of the selected data points is shown. It is off until the user turns it on, and then it
// stays on: the choice is remembered in the browser and shared by every canvas (the studio and the figure
// editor each have one), so turning it on in one turns it on in the other.
import { useSyncExternalStore } from 'react'

const KEY = 'ig-point-card'
const listeners = new Set()

const read = () => {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch (e) {
    return false // no storage here: off, as by default
  }
}
let enabled = read()

export const pointCardEnabled = () => enabled

export function setPointCardEnabled(value) {
  enabled = !!value
  try {
    window.localStorage.setItem(KEY, enabled ? '1' : '0')
  } catch (e) {
    // not remembered, still works for this visit
  }
  listeners.forEach((l) => l())
}

export const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** [enabled, setEnabled] */
export function usePointCardEnabled() {
  return [useSyncExternalStore(subscribe, pointCardEnabled), setPointCardEnabled]
}

// for the tests: forget what is held in memory and read the browser again
export const reloadPointCardFlag = () => {
  enabled = read()
  listeners.forEach((l) => l())
}
