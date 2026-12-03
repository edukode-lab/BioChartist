// Selecting parts of a figure with a rectangle, to move them together or hide them. Every part
// (a text, or a shape such as a bar or a point) has a key made of its kind and its place among the
// parts of that kind; moves and hidden parts are saved under that key in style.labelOffsets, next
// to the moved texts (see labelDrag.js).

import { applyLook, itemKeys, setOffset } from './labelDrag'

const current = (offsets, key) => ({ dx: 0, dy: 0, rot: 0, ...((offsets && offsets[key]) || {}) })

// the parts that can be picked: shown, with a size, and not the frame of the whole plot
function pickable(svg) {
  const whole = svg.getBoundingClientRect()
  const out = []
  itemKeys(svg).forEach((key, node) => {
    if (node.getAttribute('display') === 'none' || node.closest('[display="none"]')) return
    const r = node.getBoundingClientRect()
    if (!r.width && !r.height) return
    if (r.width * r.height > 0.8 * whole.width * whole.height) return
    out.push({ key, node, r })
  })
  return out
}

const inBox = (p, box) => p.x >= box.left && p.x <= box.right && p.y >= box.top && p.y <= box.bottom

// whether the drawn shape itself (not only its bounding box) reaches into the rectangle: a curve, such as a
// flow of a Sankey diagram, has a box much bigger than itself
function shapeTouches(node, box) {
  if (typeof node.getTotalLength !== 'function' || !node.getScreenCTM) return true
  try {
    const m = node.getScreenCTM()
    const len = node.getTotalLength()
    if (!m || !len) return true
    const at = (l) => {
      const q = node.getPointAtLength(l)
      return { x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }
    }
    const steps = Math.min(400, Math.max(16, Math.ceil(len / 4)))
    for (let i = 0; i <= steps; i++) if (inBox(at((len * i) / steps), box)) return true
    // a rectangle drawn inside a filled shape, away from its outline
    const fill = getComputedStyle(node).fill
    if (fill && fill !== 'none' && typeof node.isPointInFill === 'function') {
      const inv = m.inverse()
      const cx = (box.left + box.right) / 2
      const cy = (box.top + box.bottom) / 2
      const pt = node.ownerSVGElement.createSVGPoint()
      pt.x = inv.a * cx + inv.c * cy + inv.e
      pt.y = inv.b * cx + inv.d * cy + inv.f
      if (node.isPointInFill(pt)) return true
    }
    return false
  } catch (e) {
    return true
  }
}

/**
 * The keys of the visible parts that a rectangle (screen pixels) touches, or only those wholly inside it
 * with `whole`.
 */
export function keysIn(svg, box, whole = false) {
  return pickable(svg)
    .filter(({ node, r }) => {
      if (whole) return r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom
      if (r.right < box.left || r.left > box.right || r.bottom < box.top || r.top > box.bottom) return false
      return node.tagName.toLowerCase() === 'text' ? true : shapeTouches(node, box)
    })
    .map((o) => o.key)
}

/** The keys of every visible part of the figure (Ctrl + A). */
export const allKeys = (svg) => pickable(svg).map((o) => o.key)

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
 * Pointer down on empty space (or Ctrl + pointer down anywhere): draws a rectangle and selects what ends up wholly
 * inside it, or with Alt held at the end, whatever it touches.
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
    window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
    cb.onBox(null)
    if (!moved) return cb.onSelect(extra)
    eatNextClick()
    const inside = keysIn(svg, rect(ev), !ev.altKey)
    return cb.onSelect(Array.from(new Set([...extra, ...inside])))
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  return true
}

/**
 * Moves every selected part together while the pointer drags one of them.
 * `onMove` is called after each step, so whatever is drawn around the parts can follow them.
 */
export function startGroupDrag(e, svg, scale, offsets, keys, onDone, snap = 0, onMove = null) {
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
    if (onMove) onMove()
  }
  const up = (ev) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
    if (!moved) return
    eatNextClick()
    onDone({ ...(offsets || {}), ...put(ev, true) })
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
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
 * The offsets with the given parts sent to the front or to the back ('front' | 'back') of the others
 * of their group. The parts keep their order among themselves.
 */
export function layerKeys(offsets, keys, where) {
  const out = { ...(offsets || {}) }
  const zs = Object.values(out).map((o) => (o && o.z) || 0)
  const front = where === 'front'
  let z = front ? Math.max(0, ...zs) : Math.min(0, ...zs)
  const step = front ? 1 : -1
  const list = front ? keys : [...keys].reverse()
  list.forEach((k) => {
    z += step
    out[k] = { ...current(offsets, k), z }
  })
  return out
}

/** The keys of the parts hidden with Delete. */
export const hiddenKeys = (offsets) => Object.keys(offsets || {}).filter((k) => offsets[k] && offsets[k].hide)

/**
 * The offsets with every hidden part drawn again, each where it was left. A part that had only
 * been hidden (never moved or turned) leaves no entry behind, so "Reset" is not offered for it.
 */
export function showHidden(offsets) {
  const out = {}
  Object.keys(offsets || {}).forEach((k) => {
    const { hide, ...rest } = offsets[k] || {}
    const moved = !!(rest.dx || rest.dy || rest.rot) || Object.keys(rest).some((p) => !['dx', 'dy', 'rot'].includes(p))
    if (!hide || moved) out[k] = hide ? rest : offsets[k]
  })
  return Object.keys(out).length ? out : null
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

const ALIGN_MODES = ['left', 'centerX', 'right', 'top', 'middle', 'bottom', 'distributeX', 'distributeY']
export { ALIGN_MODES }

/**
 * Lines up the selected parts by their edges or middles, or spreads them with equal gaps.
 * @param {string} mode one of ALIGN_MODES
 * @returns the new offsets
 */
export function alignKeys(svg, scale, offsets, keys, mode) {
  const nodes = new Map()
  itemKeys(svg).forEach((key, node) => keys.includes(key) && node.getAttribute('display') !== 'none' && nodes.set(key, node))
  if (nodes.size < 2) return offsets
  const origin = svg.getBoundingClientRect()
  const boxes = new Map()
  nodes.forEach((node, key) => {
    const r = node.getBoundingClientRect()
    const left = (r.left - origin.left) / scale
    const top = (r.top - origin.top) / scale
    boxes.set(key, { left, top, right: left + r.width / scale, bottom: top + r.height / scale })
  })
  const all = Array.from(boxes.values())
  const minL = Math.min(...all.map((b) => b.left))
  const maxR = Math.max(...all.map((b) => b.right))
  const minT = Math.min(...all.map((b) => b.top))
  const maxB = Math.max(...all.map((b) => b.bottom))
  const move = new Map() // key -> [dx, dy]
  if (mode === 'distributeX' || mode === 'distributeY') {
    if (nodes.size < 3) return offsets
    const x = mode === 'distributeX'
    const start = (b) => (x ? b.left : b.top)
    const size = (b) => (x ? b.right - b.left : b.bottom - b.top)
    const order = Array.from(boxes.entries()).sort((a, b) => start(a[1]) + size(a[1]) / 2 - (start(b[1]) + size(b[1]) / 2))
    const first = start(order[0][1])
    const last = start(order[order.length - 1][1]) + size(order[order.length - 1][1])
    const gap = (last - first - order.reduce((s, [, b]) => s + size(b), 0)) / (order.length - 1)
    let at = first
    order.forEach(([key, b]) => {
      const d = at - start(b)
      move.set(key, x ? [d, 0] : [0, d])
      at += size(b) + gap
    })
  } else {
    boxes.forEach((b, key) => {
      let dx = 0
      let dy = 0
      if (mode === 'left') dx = minL - b.left
      else if (mode === 'right') dx = maxR - b.right
      else if (mode === 'centerX') dx = (minL + maxR) / 2 - (b.left + b.right) / 2
      else if (mode === 'top') dy = minT - b.top
      else if (mode === 'bottom') dy = maxB - b.bottom
      else if (mode === 'middle') dy = (minT + maxB) / 2 - (b.top + b.bottom) / 2
      move.set(key, [dx, dy])
    })
  }
  const round = (v) => Math.round(v * 10) / 10
  const out = { ...(offsets || {}) }
  move.forEach(([dx, dy], key) => {
    const s = current(offsets, key)
    const next = { ...s, dx: round(s.dx + dx), dy: round(s.dy + dy) }
    setOffset(nodes.get(key), next.dx, next.dy, next.rot)
    out[key] = next
  })
  return out
}

const hex = (css) => {
  const m = /rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(css || '')
  return m ? '#' + [m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('') : null
}

/** The colours, outline and opacity a part has now (the first of the selection), as the pickers show them. */
export function looksOf(svg, key) {
  let node = null
  itemKeys(svg).forEach((k, n) => k === key && (node = n))
  if (!node) return null
  const cs = getComputedStyle(node)
  const op = parseFloat(cs.opacity)
  return {
    fill: hex(cs.fill) || '#888888',
    stroke: hex(cs.stroke) || '#ffffff',
    strokeWidth: parseFloat(cs.strokeWidth) || 0,
    opacity: Number.isFinite(op) ? Math.round(op * 100) : 100,
  }
}

const LOOK_FIELDS = ['fill', 'stroke', 'strokeWidth', 'opacity']

/**
 * Gives the selected parts their own colour, outline or opacity. A field set to null goes back to what the chart drew.
 * @param {object} patch  any of fill, stroke, strokeWidth, opacity
 * @returns the new offsets
 */
export function styleKeys(svg, offsets, keys, patch) {
  const nodes = new Map()
  itemKeys(svg).forEach((key, node) => keys.includes(key) && nodes.set(key, node))
  const out = { ...(offsets || {}) }
  nodes.forEach((node, key) => {
    const next = { ...current(offsets, key) }
    Object.entries(patch).forEach(([field, v]) => {
      if (!LOOK_FIELDS.includes(field)) return
      if (v === null) delete next[field]
      else next[field] = v
    })
    // a field taken away is wiped now; the redraw that follows paints it again as the theme says
    applyLook(node, next, true)
    out[key] = next
  })
  return out
}

// ------------------------------------------------------------------ locked parts
// A part that is already in place can be locked (style.locked, a list of part keys): it stays
// selectable and can be restyled, but it no longer moves, turns, hides or aligns by mistake.

/** The keys that are not locked. */
export const freeKeys = (keys, locked) => {
  const set = new Set(locked || [])
  return keys.filter((k) => !set.has(k))
}

/** The locked list with the keys added (null when empty). */
export const lockKeys = (locked, keys) => {
  const next = Array.from(new Set([...(locked || []), ...keys]))
  return next.length ? next : null
}

/** The locked list without the keys (null when empty). */
export const unlockKeys = (locked, keys) => {
  const drop = new Set(keys)
  const next = (locked || []).filter((k) => !drop.has(k))
  return next.length ? next : null
}

/** What "reset" leaves: the offsets of the locked parts (null when there are none). */
export const keepLocked = (offsets, locked) => {
  const keep = {}
  ;(locked || []).forEach((k) => {
    if (offsets && offsets[k]) keep[k] = offsets[k]
  })
  return Object.keys(keep).length ? keep : null
}
