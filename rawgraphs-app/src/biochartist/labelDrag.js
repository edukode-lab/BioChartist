// Moving and turning the texts of a figure by hand. A moved text is remembered as an offset
// (in svg units, plus an angle in degrees when it was turned) under a key made of its words and how many identical texts came
// before it, so the offset survives re-drawing the chart and is saved with the
// project (style.labelOffsets).

const BASE = 'data-ig-base'

/** The texts that can be moved: every <text> that is not inside another one. */
function movableTexts(svg) {
  return Array.from(svg.querySelectorAll('text')).filter((t) => (t.textContent || '').trim())
}

const KEY = 'data-ig-key'

/** @returns {Map<Element, string>} key of each movable text */
export function textKeys(svg) {
  const seen = {}
  const keys = new Map()
  const tagged = !!svg.querySelector(`[${KEY}]`)
  movableTexts(svg).forEach((t) => {
    // the key the chart's own drawing gave it (see tagParts): the style may add or take away texts
    if (t.hasAttribute(KEY)) return keys.set(t, t.getAttribute(KEY))
    const word = t.textContent.trim()
    const n = (seen[word] = (seen[word] || 0) + 1)
    keys.set(t, `${tagged ? '+' : ''}${word}#${n}`)
  })
  return keys
}

const SHAPES = 'rect, circle, ellipse, path, line, polygon, polyline'
const SKIP = 'defs, clipPath, #background, .ig-legend-back'

// a rectangle that covers the whole figure is its page, not a part (it comes and goes with the style)
function isPage(n, whole) {
  if (n.tagName !== 'rect' || !whole.w || !whole.h) return false
  return parseFloat(n.getAttribute('width')) >= whole.w * 0.95 && parseFloat(n.getAttribute('height')) >= whole.h * 0.95
}

/**
 * Gives every text and shape a stable key while the figure is just as the chart drew it, before the style
 * adds, hides or replaces anything. The offsets are saved under these keys, so changing the theme (grid
 * lines, rounded bars, a frame, other texts) no longer sends a moved part to its neighbour.
 */
export function tagParts(svg) {
  if (!svg) return
  const whole = { w: parseFloat(svg.getAttribute('width')) || 0, h: parseFloat(svg.getAttribute('height')) || 0 }
  const seen = {}
  svg.querySelectorAll(SHAPES).forEach((n) => {
    if (n.closest(SKIP) || isPage(n, whole)) return
    const tag = n.tagName.toLowerCase()
    seen[tag] = (seen[tag] || 0) + 1
    n.setAttribute(KEY, `~${tag}:${seen[tag]}`)
  })
  const words = {}
  movableTexts(svg).forEach((t) => {
    const word = t.textContent.trim()
    words[word] = (words[word] || 0) + 1
    t.setAttribute(KEY, `${word}#${words[word]}`)
  })
}

/** @returns {Map<Element, string>} key of every text and shape of the figure (shapes: ~tag:n) */
export function itemKeys(svg) {
  const keys = new Map(textKeys(svg))
  const seen = {}
  const tagged = !!svg.querySelector(`[${KEY}]`)
  const whole = { w: parseFloat(svg.getAttribute('width')) || 0, h: parseFloat(svg.getAttribute('height')) || 0 }
  svg.querySelectorAll(SHAPES).forEach((n) => {
    if (n.closest(SKIP) || isPage(n, whole)) return
    if (n.hasAttribute(KEY)) return keys.set(n, n.getAttribute(KEY))
    const tag = n.tagName.toLowerCase()
    seen[tag] = (seen[tag] || 0) + 1
    keys.set(n, `${tagged ? '+' : '~'}${tag}:${seen[tag]}`)
  })
  return keys
}

// the middle of a text where the chart drew it, in the space its parent draws in; null when the
// browser cannot measure it
function middleOf(node, base) {
  try {
    node.setAttribute('transform', base)
    const box = node.getBBox()
    const svg = node.ownerSVGElement
    const toParent = node.parentNode.getCTM().inverse().multiply(node.getCTM())
    const point = svg.createSVGPoint()
    point.x = box.x + box.width / 2
    point.y = box.y + box.height / 2
    const c = point.matrixTransform(toParent)
    return { x: c.x, y: c.y }
  } catch (e) {
    return null
  }
}

/** Moves one text by (dx, dy) from where the chart drew it, and turns it `rot` degrees around its middle. */
export function setOffset(node, dx, dy, rot = 0) {
  if (!node.hasAttribute(BASE)) node.setAttribute(BASE, node.getAttribute('transform') || '')
  const base = node.getAttribute(BASE)
  let turn = ''
  if (rot) {
    const m = middleOf(node, base)
    turn = m ? ` rotate(${rot},${m.x},${m.y})` : ` rotate(${rot})`
  }
  node.setAttribute('transform', `translate(${dx},${dy})${turn}${base ? ' ' + base : ''}`)
}

/**
 * The own look of a part (colour, outline, opacity), written on it. A field the part has no own value for is left
 * as it is (the theme painted it), unless `clear` asks to wipe it, which is what takes an own look away.
 */
export function applyLook(node, o, clear = false) {
  const has = (v) => v !== undefined && v !== null && v !== ''
  const set = (prop, v) => {
    if (has(v)) node.style[prop] = String(v)
    else if (clear) node.style[prop] = ''
  }
  set('fill', o.fill)
  set('stroke', o.stroke)
  set('strokeWidth', o.strokeWidth)
  set('opacity', has(o.opacity) ? o.opacity / 100 : undefined)
}

/**
 * Layers: a part sent to the front (z above 0) or to the back (z below 0) is moved among the other
 * parts of its own group, since the order of the figure is the order it is drawn in. The higher the
 * z, the closer to the front; the lower, the closer to the back.
 */
function applyLayers(layered) {
  const sorted = layered.filter((l) => l.node.parentNode).sort((a, b) => a.z - b.z)
  // the back ones last-first, each put first: the lowest z ends up at the very back
  sorted
    .filter((l) => l.z < 0)
    .reverse()
    .forEach((l) => l.node.parentNode.insertBefore(l.node, l.node.parentNode.firstChild))
  sorted.filter((l) => l.z > 0).forEach((l) => l.node.parentNode.appendChild(l.node))
}

/** Puts the saved offsets on a freshly drawn figure. */
export function applyOffsets(svg, offsets) {
  if (!svg || !offsets) return
  const layered = []
  itemKeys(svg).forEach((key, node) => {
    const o = offsets[key]
    if (!o) return
    if (o.dx || o.dy || o.rot) setOffset(node, o.dx, o.dy, o.rot)
    applyLook(node, o)
    if (o.hide) node.setAttribute('display', 'none')
    if (o.z) layered.push({ node, z: o.z })
  })
  applyLayers(layered)
}

/** The offset a text has now, 0 when never moved. */
function current(offsets, key) {
  return { dx: 0, dy: 0, rot: 0, ...((offsets && offsets[key]) || {}) }
}

/**
 * Starts a drag when the pointer goes down on a movable text. With Alt held the drag turns the
 * text around its middle (Shift: in steps of 15°) instead of moving it.
 * @param {PointerEvent} e
 * @param {SVGElement} svg
 * @param {number} scale        screen pixels per svg unit
 * @param {object|null} offsets saved offsets
 * @param {function} onDone     called with the new offsets when a text was really moved
 * @param {function} [onMove]   called after each step of the drag
 * @returns {boolean} whether a drag started
 */
export function startDrag(e, svg, scale, offsets, onDone, onMove = null) {
  if (e.button !== 0 || !svg) return false
  const node = e.target.closest && e.target.closest('text')
  if (!node || !svg.contains(node)) return false
  const key = textKeys(svg).get(node)
  if (!key) return false
  const start = current(offsets, key)
  const x0 = e.clientX
  const y0 = e.clientY
  let moved = false
  const turning = e.altKey
  // the middle of the text on the screen, the pivot of a turn
  const rect = node.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const angle0 = Math.atan2(y0 - cy, x0 - cx)
  const rotation = (ev) => {
    let deg = start.rot + ((Math.atan2(ev.clientY - cy, ev.clientX - cx) - angle0) * 180) / Math.PI
    if (ev.shiftKey) deg = Math.round(deg / 15) * 15
    return Math.round(deg * 10) / 10
  }

  const move = (ev) => {
    const px = ev.clientX - x0
    const py = ev.clientY - y0
    if (!moved && Math.hypot(px, py) < 3) return
    moved = true
    if (turning) setOffset(node, start.dx, start.dy, rotation(ev))
    else setOffset(node, start.dx + px / scale, start.dy + py / scale, start.rot)
    if (onMove) onMove()
  }
  const up = (ev) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
    if (!moved) return
    // the click that follows a drag must not open the panel
    const eat = (c) => c.stopPropagation()
    window.addEventListener('click', eat, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 0)
    if (turning) {
      onDone({ ...(offsets || {}), [key]: { ...start, rot: rotation(ev) } })
      return
    }
    const dx = Math.round((start.dx + (ev.clientX - x0) / scale) * 10) / 10
    const dy = Math.round((start.dy + (ev.clientY - y0) / scale) * 10) / 10
    onDone({ ...(offsets || {}), [key]: { ...start, dx, dy, rot: start.rot } })
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  return true
}

/** Alt + double-click on a text puts it back where the chart drew it. @returns whether it did */
export function resetLabel(e, svg, offsets, onDone) {
  if (!e.altKey || !svg) return false
  const node = e.target.closest && e.target.closest('text')
  const key = node && svg.contains(node) ? textKeys(svg).get(node) : null
  if (!key || !offsets || !offsets[key]) return false
  const { [key]: gone, ...rest } = offsets
  onDone(rest)
  return true
}
