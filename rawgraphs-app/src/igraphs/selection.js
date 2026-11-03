// Selecting parts of a figure with a rectangle, to move them together or hide them. Every part
// (a text, or a shape such as a bar or a point) has a key made of its kind and its place among the
// parts of that kind; moves and hidden parts are saved under that key in style.labelOffsets, next
// to the moved texts (see labelDrag.js).

import { itemKeys, setOffset } from './labelDrag'

const current = (offsets, key) => ({ dx: 0, dy: 0, rot: 0, ...((offsets && offsets[key]) || {}) })

/** The keys of the visible parts that lie wholly inside a rectangle (screen pixels). */
export function keysIn(svg, box) {
  const whole = svg.getBoundingClientRect()
  const out = []
  itemKeys(svg).forEach((key, node) => {
    if (node.getAttribute('display') === 'none') return
    const r = node.getBoundingClientRect()
    if (!r.width && !r.height) return
    // the frame of the whole plot is not a part to pick
    if (r.width * r.height > 0.8 * whole.width * whole.height) return
    if (r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom) out.push(key)
  })
  return out
}

/** The screen rectangles of some parts, for drawing the selection. */
export function rectsOf(svg, keys) {
  const wanted = new Set(keys)
  const out = []
  itemKeys(svg).forEach((key, node) => {
    if (!wanted.has(key) || node.getAttribute('display') === 'none') return
    const r = node.getBoundingClientRect()
    out.push({ key, left: r.left, top: r.top, width: r.width, height: r.height })
  })
  return out
}

const eatNextClick = () => {
  const eat = (c) => c.stopPropagation()
  window.addEventListener('click', eat, { capture: true, once: true })
  setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 0)
}

/**
 * Pointer down on empty space: draws a rectangle and selects what ends up inside.
 * @param {PointerEvent} e
 * @param {{onBox: function, onSelect: function}} cb  onBox(rect|null) while dragging; onSelect(keys) at the end
 * @returns {boolean} whether it started
 */
export function startMarquee(e, svg, previous, cb) {
  if (e.button !== 0 || !svg) return false
  const x0 = e.clientX
  const y0 = e.clientY
  const extra = e.shiftKey ? previous || [] : []
  let moved = false
  const rect = (ev) => ({
    left: Math.min(x0, ev.clientX),
    top: Math.min(y0, ev.clientY),
    right: Math.max(x0, ev.clientX),
    bottom: Math.max(y0, ev.clientY),
  })
  const move = (ev) => {
    if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return
    moved = true
    cb.onBox(rect(ev))
  }
  const up = (ev) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    cb.onBox(null)
    if (!moved) return cb.onSelect(extra)
    eatNextClick()
    const inside = keysIn(svg, rect(ev))
    return cb.onSelect(Array.from(new Set([...extra, ...inside])))
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  return true
}

/** Moves every selected part together while the pointer drags one of them. */
export function startGroupDrag(e, svg, scale, offsets, keys, onDone, snap = 0) {
  if (e.button !== 0 || !svg) return false
  const nodes = new Map()
  itemKeys(svg).forEach((key, node) => keys.includes(key) && nodes.set(key, node))
  if (!nodes.size) return false
  const starts = new Map(Array.from(nodes.keys()).map((k) => [k, current(offsets, k)]))
  const x0 = e.clientX
  const y0 = e.clientY
  let moved = false
  // the top-left corner of the selection, in svg units: it is the one that sticks to the grid
  let corner = null
  if (snap > 0) {
    const origin = svg.getBoundingClientRect()
    const boxes = Array.from(nodes.values()).map((n) => n.getBoundingClientRect())
    corner = {
      x: (Math.min(...boxes.map((b) => b.left)) - origin.left) / scale,
      y: (Math.min(...boxes.map((b) => b.top)) - origin.top) / scale,
    }
  }
  const put = (ev, round) => {
    let px = (ev.clientX - x0) / scale
    let py = (ev.clientY - y0) / scale
    if (corner) {
      px = Math.round((corner.x + px) / snap) * snap - corner.x
      py = Math.round((corner.y + py) / snap) * snap - corner.y
    }
    const fix = (v) => (round ? Math.round(v * 10) / 10 : v)
    const out = {}
    nodes.forEach((node, key) => {
      const s = starts.get(key)
      const dx = fix(s.dx + px)
      const dy = fix(s.dy + py)
      setOffset(node, dx, dy, s.rot)
      out[key] = { ...s, dx, dy }
    })
    return out
  }
  const move = (ev) => {
    if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return
    moved = true
    put(ev, false)
  }
  const up = (ev) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    if (!moved) return
    eatNextClick()
    onDone({ ...(offsets || {}), ...put(ev, true) })
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  return true
}

/** The offsets with the given parts hidden (they are drawn again by "Reset"). */
export function hideKeys(offsets, keys) {
  const out = { ...(offsets || {}) }
  keys.forEach((k) => {
    out[k] = { ...current(offsets, k), hide: true }
  })
  return out
}

/**
 * Turns the selected parts by `delta` degrees around the middle of the selection (a single part
 * turns around its own middle). Each part keeps its own move and angle, so it is saved like a move.
 * @returns the new offsets
 */
export function rotateKeys(svg, scale, offsets, keys, delta) {
  const nodes = new Map()
  itemKeys(svg).forEach((key, node) => keys.includes(key) && node.getAttribute('display') !== 'none' && nodes.set(key, node))
  if (!nodes.size || !delta) return offsets
  const origin = svg.getBoundingClientRect()
  const centers = new Map()
  nodes.forEach((node, key) => {
    const r = node.getBoundingClientRect()
    centers.set(key, { x: (r.left + r.width / 2 - origin.left) / scale, y: (r.top + r.height / 2 - origin.top) / scale })
  })
  const all = Array.from(nodes.values()).map((n) => n.getBoundingClientRect())
  const pivot = {
    x: (Math.min(...all.map((b) => b.left)) / 2 + Math.max(...all.map((b) => b.right)) / 2 - origin.left) / scale,
    y: (Math.min(...all.map((b) => b.top)) / 2 + Math.max(...all.map((b) => b.bottom)) / 2 - origin.top) / scale,
  }
  const rad = (delta * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const out = { ...(offsets || {}) }
  nodes.forEach((node, key) => {
    const s = current(offsets, key)
    const c = centers.get(key)
    const moved = {
      x: pivot.x + (c.x - pivot.x) * cos - (c.y - pivot.y) * sin,
      y: pivot.y + (c.x - pivot.x) * sin + (c.y - pivot.y) * cos,
    }
    const round = (v) => Math.round(v * 10) / 10
    let rot = (s.rot + delta) % 360
    if (rot > 180) rot -= 360
    if (rot <= -180) rot += 360
    const next = { ...s, dx: round(s.dx + moved.x - c.x), dy: round(s.dy + moved.y - c.y), rot: round(rot) }
    setOffset(node, next.dx, next.dy, next.rot)
    out[key] = next
  })
  return out
}
