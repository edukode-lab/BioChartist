// Axes and numbers, for every chart that draws d3 axes (a "domain" path and
// "tick" groups): line width and colour, gridlines, tick label size, and the
// way numbers are written (decimal mark, decimals). Applied to the drawn SVG.

import { setRichText } from './richText'

const NS = 'http://www.w3.org/2000/svg'
const num = (v) => parseFloat(v) || 0

function translateOf(el) {
  const m = /translate\(\s*([-\d.e]+)(?:[\s,]+([-\d.e]+))?/.exec((el && el.getAttribute && el.getAttribute('transform')) || '')
  return m ? [num(m[1]), num(m[2])] : [0, 0]
}

/** x and y values visited by a path made of M/L/H/V commands (d3 axis domains). */
function pathPoints(d) {
  const xs = []
  const ys = []
  let x = 0
  let y = 0
  const re = /([MLHV])([^MLHVZ]*)/gi
  let m
  while ((m = re.exec(d || ''))) {
    const n = m[2].split(/[\s,]+/).filter(Boolean).map(Number)
    const c = m[1].toUpperCase()
    if (c === 'M' || c === 'L') [x, y] = [n[0], n[1]]
    else if (c === 'H') x = n[0]
    else if (c === 'V') y = n[0]
    xs.push(x)
    ys.push(y)
  }
  return { xs, ys }
}

const isTick = (c) => c.classList && c.classList.contains('tick')
const isDomain = (c) => c.classList && c.classList.contains('domain')

/** Every d3 axis in the SVG: its group, ticks, domain, orientation and extent. */
export function findAxes(svg) {
  const groups = new Set()
  svg.querySelectorAll('.tick, .domain').forEach((n) => n.parentNode && groups.add(n.parentNode))
  const axes = []
  groups.forEach((g) => {
    const kids = Array.from(g.children)
    const ticks = kids.filter(isTick)
    const domain = kids.find(isDomain)
    let vertical = null
    for (const t of ticks) {
      const [x, y] = translateOf(t)
      if (x !== 0 && y === 0) vertical = false
      else if (y !== 0 && x === 0) vertical = true
      if (vertical !== null) break
    }
    const pts = domain ? pathPoints(domain.getAttribute('d')) : { xs: [], ys: [] }
    if (vertical === null && domain) {
      const spanX = Math.max(...pts.xs) - Math.min(...pts.xs)
      const spanY = Math.max(...pts.ys) - Math.min(...pts.ys)
      vertical = spanY > spanX
    }
    if (vertical === null) return
    const along = vertical ? (domain ? pts.ys : ticks.map((t) => translateOf(t)[1])) : domain ? pts.xs : ticks.map((t) => translateOf(t)[0])
    const [tx, ty] = translateOf(g)
    axes.push({ g, ticks, domain, vertical, tx, ty, min: Math.min(...along), max: Math.max(...along) })
  })
  return axes
}

/**
 * The axis line without the small end marks d3 adds at both ends
 * ("M-6,300H0.5V0.5H-6" → "M0.5,300V0.5"), for axes drawn without tick marks.
 */
export function straightDomain(d, vertical) {
  const { xs, ys } = pathPoints(d)
  if (xs.length < 2) return d
  // with end marks the line itself runs from the 2nd to the 3rd point
  const i = xs.length >= 4 ? 1 : 0
  const j = xs.length >= 4 ? 2 : xs.length - 1
  return vertical ? `M${xs[i]},${ys[i]}V${ys[j]}` : `M${xs[i]},${ys[i]}H${xs[j]}`
}

const DASH = { solid: null, dashed: '5 4', dotted: '1 3' }

/** Gridlines behind the data, from each axis across to the end of its partner axis. */
function drawGrid(axes, s) {
  const want = s.axisGrid
  axes.forEach((a) => {
    if (want === 'none') return
    if (a.vertical && want !== 'y' && want !== 'both') return
    if (!a.vertical && want !== 'x' && want !== 'both') return
    const parent = a.g.parentNode
    const partner = axes.find((b) => b.vertical !== a.vertical && b.g.parentNode === parent)
    // a chart with only a horizontal axis (time or value, the other side is categories or
    // streams): the lines go from the axis up to the top of the plot
    if (!partner && (a.vertical || a.ty <= 0)) return
    const layer = parent.ownerDocument.createElementNS(NS, 'g')
    layer.setAttribute('class', 'ig-grid')
    layer.setAttribute('stroke', s.gridColor || '#e3e6eb')
    layer.setAttribute('stroke-width', String(Number(s.gridWidth) || 1))
    if (DASH[s.gridDash]) layer.setAttribute('stroke-dasharray', DASH[s.gridDash])
    a.ticks.forEach((t) => {
      const [x, y] = translateOf(t)
      const line = parent.ownerDocument.createElementNS(NS, 'line')
      if (a.vertical) {
        // horizontal line at this tick, across the horizontal axis
        const yy = a.ty + y
        line.setAttribute('x1', a.tx)
        line.setAttribute('x2', partner.tx + partner.max)
        line.setAttribute('y1', yy)
        line.setAttribute('y2', yy)
      } else {
        const xx = a.tx + x
        line.setAttribute('x1', xx)
        line.setAttribute('x2', xx)
        line.setAttribute('y1', a.ty)
        line.setAttribute('y2', partner ? partner.ty + partner.min : 0)
      }
      layer.appendChild(line)
    })
    // first child: drawn before (behind) everything else in that group
    parent.insertBefore(layer, parent.firstChild)
  })
}

/** @returns {number} how many axes were found */
export function applyAxesStyle(svg, s) {
  const axes = findAxes(svg)
  if (!axes.length) return 0
  const width = Number(s.axisWidth) || 0
  const color = s.axisColor || ''
  const scale = Number(s.axisFontScale) || 100
  const titleScale = Number(s.axisTitleScale) || 100
  const lineMode = s.axisLines || 'all'
  const ticksOn = s.axisTicks !== false
  axes.forEach((a) => {
    const lines = [a.domain, ...a.ticks.map((t) => t.querySelector('line'))].filter(Boolean)
    lines.forEach((l) => {
      if (width) l.style.strokeWidth = String(width)
      if (color) l.style.stroke = color
    })
    const valuesMode = s.axisValues || 'all'
    const hideValues = valuesMode === 'none' || (valuesMode === 'x' && a.vertical) || (valuesMode === 'y' && !a.vertical)
    a.ticks.forEach((t) => {
      const text = t.querySelector('text')
      if (!text) return
      if (hideValues) text.setAttribute('display', 'none')
      else text.removeAttribute('display')
    })
    if (a.domain) {
      const hide = lineMode === 'none' || (lineMode === 'x' && a.vertical) || (lineMode === 'y' && !a.vertical)
      if (hide) a.domain.setAttribute('display', 'none')
      else if (!ticksOn) a.domain.setAttribute('d', straightDomain(a.domain.getAttribute('d'), a.vertical))
    }
    // the axis title (a text of the axis group that is no tick) follows the colour of the values
    if (s.axisTextColor) {
      Array.from(a.g.children)
        .filter((c) => c.nodeName === 'text')
        .forEach((t) => {
          t.style.fill = s.axisTextColor
          t.style.fontWeight = '500'
        })
    }
    a.ticks.forEach((t) => {
      const line = t.querySelector('line:not(.ig-grid)')
      if (line && !ticksOn) line.setAttribute('display', 'none')
      const text = t.querySelector('text')
      if (text && s.axisTextColor) text.style.fill = s.axisTextColor
    })
    const own = a.vertical ? s.axisTitleY : s.axisTitleX
    if (own && own.trim()) {
      Array.from(a.g.children)
        .filter((c) => c.nodeName === 'text')
        .forEach((t) => setRichText(t, own.trim()))
    }
    if (titleScale !== 100) {
      // the axis title: a text of the axis group that is no tick
      Array.from(a.g.children)
        .filter((c) => c.nodeName === 'text')
        .forEach((t) => {
          const size = parseFloat(t.style.fontSize) || parseFloat(getComputedStyle(t).fontSize) || 10
          t.style.fontSize = `${(size * titleScale) / 100}px`
        })
    }
    if (scale !== 100) {
      a.ticks.forEach((t) => {
        const text = t.querySelector('text')
        if (!text) return
        const size = parseFloat(text.style.fontSize) || parseFloat(getComputedStyle(text).fontSize) || 10
        text.style.fontSize = `${(size * scale) / 100}px`
      })
    }
  })
  drawGrid(axes, s)
  return axes.length
}

const NUMBER = /^([-−+]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(%?)$/

/**
 * A number written in a label, rewritten with the chosen decimal mark and
 * decimals; null when the text is no number or nothing changes. Integers keep
 * their digits (years, counts), and decimals only apply to numbers that
 * already have some.
 */
// 1000-2999 written without a group separator reads as a year: it keeps its digits
const isYear = (int) => /^[12]\d{3}$/.test(int)

export function formatNumberText(text, decimalMark = 'point', decimals = 'auto', { pad = false } = {}) {
  const raw = String(text ?? '').trim()
  const m = NUMBER.exec(raw)
  if (!m) return null
  const [, sign, intPart, fracPart, pct] = m
  const grouped = intPart.includes(',')
  let int = intPart.replace(/,/g, '')
  let frac = fracPart
  if (decimals !== 'auto' && frac !== undefined) {
    const fixed = Number(`${int}.${frac}`).toFixed(Number(decimals))
    ;[int, frac] = fixed.split('.')
  } else if (pad && decimals !== 'auto' && Number(decimals) > 0 && !grouped && !isYear(int)) {
    // whole numbers on an axis get the same decimals as the rest (0.0, 0.5, 1.0)
    frac = '0'.repeat(Number(decimals))
  }
  const comma = decimalMark === 'comma'
  if (grouped) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, comma ? ' ' : ',')
  const out = sign + int + (frac ? (comma ? ',' : '.') + frac : '') + pct
  return out === raw ? null : out
}
