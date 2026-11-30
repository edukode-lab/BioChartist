// Which page of the customisation panel a click on the figure should open,
// and the colour-vision filters used to preview the figure on screen.

const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line']

/** @returns {string|null} a category of biochartist/inspectorCategories */
export function pickCategory(target, svg) {
  if (!target || !svg || !svg.contains(target)) return null
  for (let n = target; n && n !== svg; n = n.parentNode) {
    const c = n.classList
    if (c && (c.contains('tick') || c.contains('domain') || c.contains('ig-grid'))) return 'axes'
  }
  const tag = target.nodeName.toLowerCase()
  if (tag === 'text' || tag === 'tspan') return 'text'
  // the background and the border are drawn straight into the svg
  if (tag === 'rect' && target.parentNode === svg) return 'size'
  if (tag === 'svg') return 'size'
  if (SHAPES.includes(tag)) return 'colors'
  return null
}

// Machado, Oliveira & Fernandes (2009), severity 1, for linear RGB
// (SVG filters work in linearRGB by default).
export const CVD_MATRICES = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
}
export const CVD_MODES = ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'grayscale']

/** The 20 values of an feColorMatrix for a 3×3 colour matrix. */
export function colorMatrixValues(m) {
  return [m[0], m[1], m[2], 0, 0, m[3], m[4], m[5], 0, 0, m[6], m[7], m[8], 0, 0, 0, 0, 0, 1, 0].join(' ')
}
