// The figure editor's own annotations: texts, lines, arrows and rectangles drawn over the figure.
// They are saved with the project (style.annotations, in the figure's own units), drawn into the svg
// as one last group (so they are exported with it) and each one carries a key like any other part
// (`ann:3`), which is what lets the editor move, turn, lock, restyle and reorder them.

const NS = 'http://www.w3.org/2000/svg'

export const ANN_PREFIX = 'ann:'
export const ANN_TOOLS = ['text', 'line', 'arrow', 'rect']
export const ANN_DEFAULTS = { color: '#1c3d57', width: 2.5, size: 16 }

export const isAnnotationKey = (key) => typeof key === 'string' && key.startsWith(ANN_PREFIX)
export const annotationKey = (a) => ANN_PREFIX + a.id

/**
 * A new annotation of `type`, with the next free id. `p` holds its place in figure units:
 * x1, y1 (where it starts), x2, y2 (where it ends, for a line, an arrow and a rectangle) and the text.
 */
export function newAnnotation(list, type, p) {
  const ids = (list || []).map((a) => parseInt(String(a.id).replace(/\D/g, ''), 10) || 0)
  const out = { id: String(Math.max(0, ...ids) + 1), type, x1: round(p.x1), y1: round(p.y1) }
  if (type === 'text') return { ...out, text: p.text || '' }
  return { ...out, x2: round(p.x2), y2: round(p.y2) }
}

const round = (v) => Math.round(v * 100) / 100

/** The list with one more annotation. */
export const addAnnotation = (list, ann) => [...(list || []), ann]

/** The list without the annotations of the given part keys; null when none is left. */
export function removeAnnotations(list, keys) {
  const rest = (list || []).filter((a) => !keys.includes(annotationKey(a)))
  return rest.length ? rest : null
}

/** The list with the text of one annotation changed (an empty text removes it). */
export function setAnnotationText(list, key, text) {
  if (!String(text).trim()) return removeAnnotations(list, [key])
  return (list || []).map((a) => (annotationKey(a) === key ? { ...a, text } : a))
}

/**
 * The style without what still belongs to annotations that are gone (their moves, locks and groups),
 * so a deleted annotation leaves nothing behind. `list` is the annotations that remain.
 */
export function forgetAnnotations(style, list) {
  const live = new Set((list || []).map(annotationKey))
  const gone = (k) => isAnnotationKey(k) && !live.has(k)
  const next = { ...style, annotations: list && list.length ? list : null }
  if (style.labelOffsets) {
    const kept = Object.fromEntries(Object.entries(style.labelOffsets).filter(([k]) => !gone(k)))
    next.labelOffsets = Object.keys(kept).length ? kept : null
  }
  if (style.locked) {
    const kept = style.locked.filter((k) => !gone(k))
    next.locked = kept.length ? kept : null
  }
  if (style.groups) {
    const kept = style.groups.map((g) => g.filter((k) => !gone(k))).filter((g) => g.length > 1)
    next.groups = kept.length ? kept : null
  }
  return next
}

/**
 * Where a drag from `a` ends when Shift is held: a rectangle becomes a square, a line or an arrow
 * keeps its length but snaps to the nearest 45 degrees.
 */
export function constrainDrag(kind, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (kind === 'rect') {
    const m = Math.max(Math.abs(dx), Math.abs(dy))
    return { x: a.x + (dx < 0 ? -m : m), y: a.y + (dy < 0 ? -m : m) }
  }
  const len = Math.hypot(dx, dy)
  const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4)
  return { x: a.x + len * Math.cos(ang), y: a.y + len * Math.sin(ang) }
}

// the lines of an arrow: the shaft and an open head at the end
function arrowPath(a, width) {
  const dx = a.x2 - a.x1
  const dy = a.y2 - a.y1
  const len = Math.hypot(dx, dy) || 1
  const head = Math.min(len * 0.5, Math.max(9, width * 4.5))
  const ang = Math.atan2(dy, dx)
  const side = (s) => [a.x2 - head * Math.cos(ang + s), a.y2 - head * Math.sin(ang + s)].map(round).join(' ')
  return `M${round(a.x1)} ${round(a.y1)}L${round(a.x2)} ${round(a.y2)}M${side(0.45)}L${round(a.x2)} ${round(a.y2)}L${side(-0.45)}`
}

function element(svg, name, attrs) {
  const el = svg.ownerDocument.createElementNS(NS, name)
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
  return el
}

/** Draws the annotations into a figure, on top of everything else. */
export function drawAnnotations(svg, list) {
  if (!svg) return
  const old = svg.querySelector('.ig-annotations')
  if (old) old.remove()
  if (!list || !list.length) return
  const layer = element(svg, 'g', { class: 'ig-annotations' })
  list.forEach((a) => {
    const key = annotationKey(a)
    const color = a.color || ANN_DEFAULTS.color
    const width = a.width || ANN_DEFAULTS.width
    const stroke = { stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', 'data-ig-key': key }
    let node = null
    if (a.type === 'text') {
      node = element(svg, 'text', { x: a.x1, y: a.y1, 'font-size': a.size || ANN_DEFAULTS.size, fill: color, 'data-ig-key': key })
      node.textContent = a.text || ''
    } else if (a.type === 'line') {
      node = element(svg, 'line', { x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2, ...stroke })
    } else if (a.type === 'arrow') {
      node = element(svg, 'path', { d: arrowPath(a, width), ...stroke })
    } else if (a.type === 'rect') {
      node = element(svg, 'rect', {
        x: Math.min(a.x1, a.x2),
        y: Math.min(a.y1, a.y2),
        width: Math.abs(a.x2 - a.x1),
        height: Math.abs(a.y2 - a.y1),
        ...stroke,
      })
    }
    if (node) layer.appendChild(node)
  })
  svg.appendChild(layer)
}
