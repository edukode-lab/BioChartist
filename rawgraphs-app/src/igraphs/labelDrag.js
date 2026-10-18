// Moving the texts of a figure by hand. A moved text is remembered as an offset
// (in svg units) under a key made of its words and how many identical texts came
// before it, so the offset survives re-drawing the chart and is saved with the
// project (style.labelOffsets).

const BASE = 'data-ig-base'

/** The texts that can be moved: every <text> that is not inside another one. */
function movableTexts(svg) {
  return Array.from(svg.querySelectorAll('text')).filter((t) => (t.textContent || '').trim())
}

/** @returns {Map<Element, string>} key of each movable text */
export function textKeys(svg) {
  const seen = {}
  const keys = new Map()
  movableTexts(svg).forEach((t) => {
    const word = t.textContent.trim()
    const n = (seen[word] = (seen[word] || 0) + 1)
    keys.set(t, `${word}#${n}`)
  })
  return keys
}

/** Moves one text by (dx, dy) from where the chart drew it. */
export function setOffset(node, dx, dy) {
  if (!node.hasAttribute(BASE)) node.setAttribute(BASE, node.getAttribute('transform') || '')
  const base = node.getAttribute(BASE)
  node.setAttribute('transform', `translate(${dx},${dy})${base ? ' ' + base : ''}`)
}

/** Puts the saved offsets on a freshly drawn figure. */
export function applyOffsets(svg, offsets) {
  if (!svg || !offsets) return
  textKeys(svg).forEach((key, node) => {
    const o = offsets[key]
    if (o && (o.dx || o.dy)) setOffset(node, o.dx, o.dy)
  })
}

/** The offset a text has now, 0 when never moved. */
function current(offsets, key) {
  return (offsets && offsets[key]) || { dx: 0, dy: 0 }
}

/**
 * Starts a drag when the pointer goes down on a movable text.
 * @param {PointerEvent} e
 * @param {SVGElement} svg
 * @param {number} scale        screen pixels per svg unit
 * @param {object|null} offsets saved offsets
 * @param {function} onDone     called with the new offsets when a text was really moved
 * @returns {boolean} whether a drag started
 */
export function startDrag(e, svg, scale, offsets, onDone) {
  if (e.button !== 0 || !svg) return false
  const node = e.target.closest && e.target.closest('text')
  if (!node || !svg.contains(node)) return false
  const key = textKeys(svg).get(node)
  if (!key) return false
  const start = current(offsets, key)
  const x0 = e.clientX
  const y0 = e.clientY
  let moved = false

  const move = (ev) => {
    const px = ev.clientX - x0
    const py = ev.clientY - y0
    if (!moved && Math.hypot(px, py) < 3) return
    moved = true
    setOffset(node, start.dx + px / scale, start.dy + py / scale)
  }
  const up = (ev) => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    if (!moved) return
    // the click that follows a drag must not open the panel
    const eat = (c) => c.stopPropagation()
    window.addEventListener('click', eat, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 0)
    const dx = Math.round((start.dx + (ev.clientX - x0) / scale) * 10) / 10
    const dy = Math.round((start.dy + (ev.clientY - y0) / scale) * 10) / 10
    onDone({ ...(offsets || {}), [key]: { dx, dy } })
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  return true
}
