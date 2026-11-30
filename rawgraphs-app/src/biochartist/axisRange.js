// The range an axis has now, to start from when the person turns on "set the range by hand": typing
// 0–100 over data that run from 3 to 47 would only make them fix it again.
import { findAxes } from './axesStyle'

/**
 * @param {SVGSVGElement} svg  the figure as drawn
 * @param {string} prefix      'x' (horizontal axis), 'y' (vertical) or 'value' (whichever axis holds numbers)
 * @returns {[number, number]|null}
 */
export function currentRange(svg, prefix) {
  if (!svg) return null
  const values = []
  findAxes(svg).forEach((a) => {
    if (prefix === 'x' && a.vertical) return
    if (prefix === 'y' && !a.vertical) return
    const nums = a.ticks.map((t) => t.__data__).filter((v) => typeof v === 'number' && Number.isFinite(v))
    // an axis of names (a category axis) has no numbers: it is not the value axis
    if (nums.length < 2 || nums.length < a.ticks.length) return
    values.push(...nums)
  })
  if (!values.length) return null
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  return lo === hi ? null : [lo, hi]
}

const MANUAL = /^(x|y|value)Manual$/

/** The options with min and max filled from the figure for any range that was just turned on. */
export function fillTurnedOnRanges(prev, next, svg) {
  let out = next
  Object.keys(next || {}).forEach((key) => {
    const m = MANUAL.exec(key)
    if (!m || next[key] !== true || (prev && prev[key] === true)) return
    const range = currentRange(svg, m[1])
    if (range) out = { ...out, [m[1] + 'Min']: range[0], [m[1] + 'Max']: range[1] }
  })
  return out
}
