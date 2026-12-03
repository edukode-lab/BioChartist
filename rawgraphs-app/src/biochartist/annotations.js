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

/**
 * The keys of the data points that have a label pinned from the point card. A pinned label (its text and
 * its line) carries the key of its point in `pin`; labels pinned before that was recorded are not known.
 */
export const pinnedPoints = (list) => new Set((list || []).filter((a) => a.pin).map((a) => a.pin))

/** The list without the labels pinned to the points `pointKeys` (their texts and their lines). */
export function unpinPoints(list, pointKeys) {
  const keys = new Set(pointKeys)
  return removeAnnotations(
    list,
    (list || []).filter((a) => a.pin && keys.has(a.pin)).map(annotationKey)
  )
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

// how each annotation is drawn: its element, its attributes and its text
function shape(a) {
  const key = annotationKey(a)
  const color = a.color || ANN_DEFAULTS.color
  const width = a.width || ANN_DEFAULTS.width
  const stroke = { stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', 'data-ig-key': key }
  if (a.type === 'text') {
    return { tag: 'text', text: a.text || '', attrs: { x: a.x1, y: a.y1, 'font-size': a.size || ANN_DEFAULTS.size, fill: color, 'data-ig-key': key } }
  }
  if (a.type === 'line') return { tag: 'line', attrs: { x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2, ...stroke } }
  if (a.type === 'arrow') return { tag: 'path', attrs: { d: arrowPath(a, width), ...stroke } }
  if (a.type === 'rect') {
    return {
      tag: 'rect',
      attrs: { x: Math.min(a.x1, a.x2), y: Math.min(a.y1, a.y2), width: Math.abs(a.x2 - a.x1), height: Math.abs(a.y2 - a.y1), ...stroke },
    }
  }
  return null
}

function element(svg, name, attrs) {
  const el = svg.ownerDocument.createElementNS(NS, name)
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v))
  return el
}

/** Puts the geometry (and text) of an annotation on the element that draws it, while it is being resized. */
export function refreshAnnotationNode(node, a) {
  const sh = shape(a)
  if (!sh || !node) return
  Object.entries(sh.attrs).forEach(([k, v]) => node.setAttribute(k, v))
  if (sh.text !== undefined) node.textContent = sh.text
}

/** Draws the annotations into a figure, on top of everything else. */
export function drawAnnotations(svg, list) {
  if (!svg) return
  const old = svg.querySelector('.ig-annotations')
  if (old) old.remove()
  if (!list || !list.length) return
  const layer = element(svg, 'g', { class: 'ig-annotations' })
  list.forEach((a) => {
    const sh = shape(a)
    if (!sh) return
    const node = element(svg, sh.tag, sh.attrs)
    if (sh.text !== undefined) node.textContent = sh.text
    layer.appendChild(node)
  })
  svg.appendChild(layer)
}

// ---------------------------------------------------------------- handles, resizing and hit testing

/**
 * The handles to resize an annotation, in its own units (the editor puts them on the screen):
 * the two ends of a line or arrow, the eight points of a rectangle, the lower right corner of a text
 * (`bbox` is the box of the written text).
 */
export function annotationHandles(a, bbox) {
  if (a.type === 'line' || a.type === 'arrow') {
    return [
      { id: 'start', end: 1, x: a.x1, y: a.y1 },
      { id: 'end', end: 2, x: a.x2, y: a.y2 },
    ]
  }
  if (a.type === 'rect') {
    const x1 = Math.min(a.x1, a.x2)
    const y1 = Math.min(a.y1, a.y2)
    const w = Math.abs(a.x2 - a.x1)
    const h = Math.abs(a.y2 - a.y1)
    return [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]].map(([fx, fy]) => ({ id: `${fx}-${fy}`, fx, fy, x: x1 + fx * w, y: y1 + fy * h }))
  }
  if (a.type === 'text' && bbox) return [{ id: 'size', x: bbox.x + bbox.width, y: bbox.y + bbox.height }]
  return []
}

/** The annotation after one of its handles is dragged to `p` (in its own units). */
export function resizeAnnotation(a, handle, p) {
  if (a.type === 'line' || a.type === 'arrow') {
    return handle.end === 1 ? { ...a, x1: round(p.x), y1: round(p.y) } : { ...a, x2: round(p.x), y2: round(p.y) }
  }
  if (a.type === 'rect') {
    let x1 = Math.min(a.x1, a.x2)
    let x2 = Math.max(a.x1, a.x2)
    let y1 = Math.min(a.y1, a.y2)
    let y2 = Math.max(a.y1, a.y2)
    if (handle.fx === 0) x1 = p.x
    else if (handle.fx === 1) x2 = p.x
    if (handle.fy === 0) y1 = p.y
    else if (handle.fy === 1) y2 = p.y
    // dragging a side past the opposite one flips the rectangle
    return { ...a, x1: round(Math.min(x1, x2)), x2: round(Math.max(x1, x2)), y1: round(Math.min(y1, y2)), y2: round(Math.max(y1, y2)) }
  }
  return a
}

/** A text resized from its corner: it grows or shrinks in the same proportion as its width. */
export function resizeText(a, bbox, p) {
  if (!bbox || !bbox.width) return a
  const width = Math.max(8, p.x - bbox.x)
  const size = Math.min(200, Math.max(6, Math.round((a.size || ANN_DEFAULTS.size) * (width / bbox.width) * 10) / 10))
  return { ...a, size }
}

/** The lines an annotation can be picked by (a line, an arrow, the four sides of a rectangle), in its own units. */
export function annotationSegments(a) {
  const p1 = { x: a.x1, y: a.y1 }
  const p2 = { x: a.x2, y: a.y2 }
  if (a.type === 'line' || a.type === 'arrow') return [[p1, p2]]
  if (a.type === 'rect') {
    const l = Math.min(a.x1, a.x2)
    const r = Math.max(a.x1, a.x2)
    const t = Math.min(a.y1, a.y2)
    const b = Math.max(a.y1, a.y2)
    return [[{ x: l, y: t }, { x: r, y: t }], [{ x: r, y: t }, { x: r, y: b }], [{ x: r, y: b }, { x: l, y: b }], [{ x: l, y: b }, { x: l, y: t }]]
  }
  return []
}

/** The distance from point `p` to the segment a-b. */
export function segmentDistance(p, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len2 = dx * dx + dy * dy
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

/**
 * The key of the annotation whose lines pass within `tolerance` of the point, the nearest one;
 * null when none does. `entries` is [{ key, segments: [[a, b], ...] }] in the same units as the point.
 * This is what makes a thin line easy to pick: you do not have to hit its few pixels exactly.
 */
export function nearestAnnotation(entries, p, tolerance) {
  let best = null
  let bestDistance = tolerance
  entries.forEach((e) => {
    e.segments.forEach(([a, b]) => {
      const d = segmentDistance(p, a, b)
      if (d <= bestDistance) {
        best = e.key
        bestDistance = d
      }
    })
  })
  return best
}
