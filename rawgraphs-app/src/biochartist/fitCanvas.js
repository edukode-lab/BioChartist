// Keeps a chart inside its canvas. Some charts draw further than the area they were given
// (long arcs, wide labels, a legend that does not fit): after drawing, the real extent of the
// content is measured and, if it sticks out, the content is moved and, when needed, reduced.

const SHAPES = 'path, circle, ellipse, line, polyline, polygon, text, rect, image'
const SKIP_INSIDE = 'defs, clipPath, mask, pattern, symbol, marker'

/**
 * What to do with content that covers `box` on a canvas of width x height.
 * @param box {{left, top, right, bottom}} extent of the content, in canvas units
 * @returns {{scale, dx, dy}|null} null when the content already fits (within `tolerance`)
 */
export function fitPlan(box, width, height, { tolerance = 2, margin = 4 } = {}) {
  if (!box || !(width > 0) || !(height > 0)) return null
  const { left, top, right, bottom } = box
  if (![left, top, right, bottom].every(Number.isFinite)) return null
  if (left >= -tolerance && top >= -tolerance && right <= width + tolerance && bottom <= height + tolerance) return null
  const w = right - left
  const h = bottom - top
  if (!(w > 0) || !(h > 0)) return null
  const scale = Math.min(1, (width - 2 * margin) / w, (height - 2 * margin) / h)
  // after scaling about the origin, move it by the least that brings every side inside
  const place = (low, high, size) => {
    let d = 0
    if (low * scale < margin) d = margin - low * scale
    if (high * scale + d > size - margin) d = size - margin - high * scale
    return d
  }
  return { scale, dx: place(left, right, width), dy: place(top, bottom, height) }
}

// How the svg's units map to the screen: the browser knows (viewBox, CSS size and zoom all count);
// without it (no layout engine) the svg is taken to show its width and height as they are
function screenMap(root, W, H) {
  const m = root.getScreenCTM && root.getScreenCTM()
  if (m && m.a && m.d) return { ox: m.e, oy: m.f, kx: m.a, ky: m.d }
  const sr = root.getBoundingClientRect()
  return { ox: sr.left, oy: sr.top, kx: sr.width / W, ky: sr.height / H }
}

const isBackground = (el, W, H, map, svg) => {
  if (el.id === 'background') return true
  if (el.tagName.toLowerCase() !== 'rect') return false
  const bb = el.getBoundingClientRect()
  return bb.width / map.kx >= W * 0.98 && bb.height / map.ky >= H * 0.98 && svg === el.parentNode
}

/**
 * Extent of the drawn content, in the units of `root` (the svg, or a group that holds the chart
 * inside it) for a canvas of W x H (null if it cannot be measured).
 */
export function contentBox(root, W, H) {
  if (!(W > 0) || !(H > 0)) return null
  const sr = (root.ownerSVGElement || root).getBoundingClientRect()
  if (!sr.width || !sr.height) return null // not laid out (hidden or detached)
  const map = screenMap(root, W, H)
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
  root.querySelectorAll(SHAPES).forEach((el) => {
    if (el.closest(SKIP_INSIDE) || el.closest('[clip-path]')) return
    const bb = el.getBoundingClientRect()
    if (!bb.width && !bb.height) return
    if (isBackground(el, W, H, map, root)) return
    // the stroke is not part of the box the browser reports
    const stroked = el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none'
    const half = stroked ? (parseFloat(el.getAttribute('stroke-width')) || 0) / 2 : 0
    box.left = Math.min(box.left, (bb.left - map.ox) / map.kx - half)
    box.top = Math.min(box.top, (bb.top - map.oy) / map.ky - half)
    box.right = Math.max(box.right, (bb.right - map.ox) / map.kx + half)
    box.bottom = Math.max(box.bottom, (bb.bottom - map.oy) / map.ky + half)
  })
  return Number.isFinite(box.left) ? { ...box, W, H, map } : null
}

/**
 * Moves (and, if needed, reduces) the content of a chart svg so that it fits its canvas.
 * @param options root: the element that holds the chart (default the svg); width, height: the
 *   canvas (default the svg's); tolerance, margin: see fitPlan
 * @returns {{scale, dx, dy}|null} what was done, null if nothing was needed
 */
export function fitToCanvas(svg, options = {}) {
  if (!svg) return null
  const { root = svg, width = parseFloat(svg.getAttribute('width')), height = parseFloat(svg.getAttribute('height')), ...rest } = options
  const box = contentBox(root, width, height)
  if (!box) return null
  const plan = fitPlan(box, box.W, box.H, rest)
  if (!plan) return null
  const wrapper = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'g')
  wrapper.setAttribute('class', 'ig-fit')
  wrapper.setAttribute('transform', `translate(${+plan.dx.toFixed(2)} ${+plan.dy.toFixed(2)}) scale(${+plan.scale.toFixed(4)})`)
  Array.from(root.childNodes).forEach((n) => {
    if (n.nodeType !== 1) return
    const tag = n.tagName.toLowerCase()
    if (['defs', 'style', 'title', 'desc'].includes(tag) || isBackground(n, box.W, box.H, box.map, root)) return
    wrapper.appendChild(n)
  })
  root.appendChild(wrapper)
  return plan
}
