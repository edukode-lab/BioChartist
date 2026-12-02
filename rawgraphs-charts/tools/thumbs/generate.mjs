// Generates modern chart thumbnails (320x160) in four styles.
//   node tools/thumbs/generate.mjs            -> docs/miniaturas/{A,B,C,S}/*.svg + index.html
//   node tools/thumbs/generate.mjs --apply S  -> copies style S over src/<chart>/<name>_thumb.svg
//   node tools/thumbs/generate.mjs --planned  -> style S of the charts not built yet, in tools/thumbs/planned/
//
// Style A "Contorno": translucent fill + strong outline, transparent background (the app's reference look).
// Style B "Sólido":   gradient solid fills on a dark rounded tile.
// Style C "Journal":  flat colour-blind-safe (Okabe-Ito) fills, thin dark outlines, L-shaped axes with ticks, white background.
// Style S "Sober":    flat opaque fills in the logo colours with one coral accent, transparent background (used by the app).
// No text is drawn, so the thumbnails do not depend on any font.
import * as d3 from 'd3'
import { sankey, sankeyLinkHorizontal } from 'd3-sankey'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '../..') // rawgraphs-charts
const OUT = path.resolve(ROOT, '../docs/miniaturas')

const W = 320
const H = 160
const L = 24
const R = 296
const T = 16
const B = 144
const CX = 160
const CY = 80

function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------- styles
const MID = ['#4F46E5', '#10B981', '#F59E0B', '#F43F5E', '#06B6D4']
const LIGHT = ['#818CF8', '#34D399', '#FBBF24', '#FB7185', '#22D3EE']

const A = {
  key: 'A',
  hue: (i) => MID[i % 5],
  line: (i) => MID[i % 5],
  grid: '#E2E8F0',
  axis: '#94A3B8',
  muted: '#CBD5E1',
  ink: '#334155',
  edge: '#FFFFFF',
  flow: 0.22,
  defs: '',
  bg: '',
  fill(i, o = {}) {
    const c = MID[i % 5]
    const op = o.k == null ? 0.2 : 0.07 + 0.43 * o.k
    return `fill="${c}" fill-opacity="${op.toFixed(2)}" stroke="${c}" stroke-width="${o.sw ?? 1.75}" stroke-linejoin="round"`
  },
  solid(i) {
    return `fill="${MID[i % 5]}"`
  },
  tint(i, k) {
    return `fill="${MID[i % 5]}" fill-opacity="${(0.1 + 0.5 * k).toFixed(2)}"`
  },
  dot(i) {
    return `fill="${MID[i % 5]}" stroke="#fff" stroke-width="1.5"`
  },
  stroke(i, w = 2.25) {
    return `fill="none" stroke="${MID[i % 5]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`
  },
}

const gradients = MID.map(
  (c, i) =>
    `<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIGHT[i]}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
).join('')

const Bs = {
  key: 'B',
  hue: (i) => LIGHT[i % 5],
  line: (i) => LIGHT[i % 5],
  grid: '#1E293B',
  axis: '#475569',
  muted: '#334155',
  ink: '#CBD5E1',
  edge: '#0F172A',
  flow: 0.38,
  defs:
    gradients +
    '<radialGradient id="bg" cx="0.25" cy="0" r="1.2"><stop offset="0" stop-color="#1E293B"/><stop offset="1" stop-color="#0B1120"/></radialGradient>',
  bg: `<rect width="${W}" height="${H}" rx="14" fill="url(#bg)"/>`,
  fill(i, o = {}) {
    const sep = o.sep ? ' stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"' : ''
    if (o.soft) return `fill="${MID[i % 5]}" fill-opacity="0.45" stroke="${LIGHT[i % 5]}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"`
    if (o.k == null) return `fill="url(#g${i % 5})"${sep}`
    return `fill="${MID[i % 5]}" fill-opacity="${(0.18 + 0.82 * o.k).toFixed(2)}"${sep}`
  },
  solid(i) {
    return `fill="url(#g${i % 5})"`
  },
  tint(i, k) {
    return `fill="${LIGHT[i % 5]}" fill-opacity="${(0.15 + 0.7 * k).toFixed(2)}"`
  },
  dot(i) {
    return `fill="${LIGHT[i % 5]}" stroke="#0F172A" stroke-width="1.5"`
  },
  stroke(i, w = 2.25) {
    return `fill="none" stroke="${LIGHT[i % 5]}" stroke-width="${w + 0.25}" stroke-linecap="round" stroke-linejoin="round"`
  },
}

const OKI = ['#0072B2', '#E69F00', '#009E73', '#D55E00', '#56B4E9']
const INK = '#1F2937'

const C = {
  key: 'C',
  axes: true,
  hue: (i) => OKI[i % 5],
  line: (i) => OKI[i % 5],
  grid: '#E5E7EB',
  axis: INK,
  muted: '#D1D5DB',
  ink: INK,
  edge: '#FFFFFF',
  flow: 0.32,
  defs: '',
  bg: `<rect width="${W}" height="${H}" fill="#fff"/>`,
  fill(i, o = {}) {
    const op = o.soft ? 0.4 : o.k == null ? 0.88 : 0.15 + 0.85 * o.k
    return `fill="${OKI[i % 5]}" fill-opacity="${op.toFixed(2)}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`
  },
  solid(i) {
    return `fill="${OKI[i % 5]}" stroke="${INK}" stroke-width="0.8"`
  },
  tint(i, k) {
    return `fill="${OKI[i % 5]}" fill-opacity="${(0.2 + 0.8 * k).toFixed(2)}"`
  },
  dot(i) {
    return `fill="${OKI[i % 5]}" stroke="${INK}" stroke-width="0.8"`
  },
  stroke(i, w = 2.25) {
    return `fill="none" stroke="${OKI[i % 5]}" stroke-width="${Math.max(1.25, w - 0.5)}" stroke-linecap="round" stroke-linejoin="round"`
  },
}

// Thin marks (trees, curves, grid) are drawn darker and thicker than the fills need,
// so that they hold up at the size of a gallery card.
const SOBER = ['#136E86', '#6CC5C0', '#A9B8C4', '#F98466', '#1C3D57']
const SOBER_LINE = ['#0D5468', '#2FA39E', '#708394', '#E0633F', '#1C3D57']

const Sb = {
  key: 'S',
  hue: (i) => SOBER[i % 5],
  line: (i) => SOBER_LINE[i % 5],
  grid: '#DFE5EA',
  axis: '#7F909E',
  muted: '#BFCAD3',
  ink: '#1C3D57',
  edge: '#FFFFFF',
  flow: 0.38,
  defs: '',
  bg: '',
  tree: { color: '#5B7083', width: 2.5, leaf: 7 },
  fill(i, o = {}) {
    const c = SOBER[i % 5]
    if (o.soft) return `fill="${c}" fill-opacity="0.3" stroke="${SOBER_LINE[i % 5]}" stroke-width="2.25" stroke-linejoin="round"`
    const sep = o.sep === false ? '' : ` stroke="#fff" stroke-width="${o.sw ?? 1.5}" stroke-linejoin="round"`
    return `fill="${c}"${o.k == null ? '' : ` fill-opacity="${(0.25 + 0.75 * o.k).toFixed(2)}"`}${sep}`
  },
  solid(i) {
    return `fill="${SOBER[i % 5]}"`
  },
  tint(i, k) {
    return `fill="${SOBER[i % 5]}" fill-opacity="${(0.25 + 0.75 * k).toFixed(2)}"`
  },
  dot(i) {
    return `fill="${SOBER_LINE[i % 5]}" stroke="#fff" stroke-width="1.25"`
  },
  stroke(i, w = 2.25) {
    return `fill="none" stroke="${SOBER_LINE[i % 5]}" stroke-width="${w + 0.75}" stroke-linecap="round" stroke-linejoin="round"`
  },
}

// ---------------------------------------------------------------- helpers
const n1 = (v) => +v.toFixed(1)
const rect = (x, y, w, h, attrs, r = 4) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(w, 0))}" height="${n1(Math.max(h, 0))}" rx="${r}" ${attrs}/>`
// A bar standing on its base: straight at the base, rounded at the free end (up, down, left or right)
const bar = (x, y, w, h, attrs, r = 4, dir = 'up') => {
  w = Math.max(w, 0)
  h = Math.max(h, 0)
  const vertical = dir === 'up' || dir === 'down'
  const k = Math.min(r, vertical ? w / 2 : h / 2, vertical ? h : w)
  const [X, Y, W, H, K] = [x, y, w, h, k].map(n1)
  const a = (sweep, ex, ey) => `A${K} ${K} 0 0 ${sweep} ${n1(ex)} ${n1(ey)}`
  const d = {
    up: `M${X} ${n1(y + h)}V${n1(y + k)}${a(1, x + k, y)}H${n1(x + w - k)}${a(1, x + w, y + k)}V${n1(y + h)}Z`,
    down: `M${X} ${Y}V${n1(y + h - k)}${a(0, x + k, y + h)}H${n1(x + w - k)}${a(0, x + w, y + h - k)}V${Y}Z`,
    right: `M${X} ${Y}H${n1(x + w - k)}${a(1, x + w, y + k)}V${n1(y + h - k)}${a(1, x + w - k, y + h)}H${X}Z`,
    left: `M${n1(x + w)} ${Y}H${n1(x + k)}${a(0, x, y + k)}V${n1(y + h - k)}${a(0, x + k, y + h)}H${n1(x + w)}Z`,
  }[dir]
  return `<path d="${d}" ${attrs}/>`
}
const circle = (x, y, r, attrs) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" ${attrs}/>`
const line = (x1, y1, x2, y2, color, w = 1) =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`
const pth = (d, attrs) => `<path d="${d}" ${attrs}/>`
const tr = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`

function yAxis(S, ys, y0 = T, y1 = B) {
  if (!S.axes) return ''
  let s = line(L, y0, L, y1, S.axis, 1)
  for (const y of ys) s += line(L - 4, y, L, y, S.axis, 1)
  return s
}

function frame(S, grid = 3, opts = {}) {
  let s = ''
  const ys = [B]
  for (let i = 1; i <= grid; i++) {
    const y = B - ((B - T) * i) / grid
    ys.push(y)
    if (!S.axes) s += line(L, y, R, y, S.grid, 1)
  }
  s += yAxis(S, ys)
  if (opts.base !== false) s += line(L, B, R, B, S.axis, 1.5)
  return s
}

function hull(points) {
  return d3.polygonHull(points)
}

// ---------------------------------------------------------------- charts
const charts = {}

charts.barchart = (S) => {
  const y = (v) => B - ((v + 50) / 110) * (B - T)
  const vals = [52, -18, 30, -42, 16, 38]
  const step = (R - L) / vals.length
  const bw = 28
  let s = ''
  if (!S.axes) for (const v of [-25, 25, 50]) s += line(L, y(v), R, y(v), S.grid)
  s += yAxis(S, [-50, -25, 0, 25, 50].map(y), y(-50), y(60))
  s += line(L, y(0), R, y(0), S.axis, 1.5)
  vals.forEach((v, i) => {
    const x = L + i * step + (step - bw) / 2
    const top = Math.min(y(v), y(0))
    s += bar(x, top, bw, Math.abs(y(v) - y(0)), S.fill(v < 0 ? 3 : 0, { sep: false }), 4, v < 0 ? 'down' : 'up')
  })
  return s
}

charts.barchartmultiset = (S) => {
  const y = (v) => B - (v / 14) * (B - T)
  const data = [
    [9, 7, 12],
    [8, 13, 6],
    [4, 10, 8],
    [2, 6, 11],
  ]
  const gw = (R - L) / data.length
  const bw = 16
  let s = frame(S, 3)
  data.forEach((g, gi) => {
    g.forEach((v, i) => {
      const x = L + gi * gw + (gw - (3 * bw + 6)) / 2 + i * (bw + 3)
      s += bar(x, y(v), bw, B - y(v), S.fill(i), 4, 'up')
    })
  })
  return s
}

charts.barchartstacked = (S) => {
  const data = [
    [8, 5, 3],
    [10, 6, 4],
    [7, 8, 5],
    [12, 7, 6],
    [9, 10, 4],
    [11, 6, 8],
  ]
  const y = (v) => (v / 28) * (B - T)
  const step = (R - L) / data.length
  const bw = 30
  let s = frame(S, 3)
  data.forEach((col, ci) => {
    let acc = 0
    col.forEach((v, i) => {
      const x = L + ci * step + (step - bw) / 2
      const h = y(v)
      s += bar(x, B - acc - h, bw, h, S.fill(i, { sep: true, sw: 1.5 }), i === col.length - 1 ? 4 : 0, 'up')
      acc += h
    })
  })
  return s
}

function flowDiagram(S, nodesDef, linksDef, { nodeWidth, nodePadding, cols }) {
  const nodes = nodesDef.map((n) => ({ ...n }))
  const links = linksDef.map((l) => ({ ...l }))
  const layout = sankey()
    .nodeId((d) => d.id)
    .nodeWidth(nodeWidth)
    .nodePadding(nodePadding)
    .nodeSort((a, b) => a.order - b.order)
    .linkSort(null)
    .nodeAlign((n) => n.col)
    .extent([
      [L, T],
      [R, B],
    ])
  const g = layout({ nodes, links })
  let s = ''
  for (const l of g.links) {
    s += pth(
      sankeyLinkHorizontal()(l),
      `fill="none" stroke="${S.hue(l.source.cat)}" stroke-opacity="${S.flow}" stroke-width="${n1(Math.max(l.width, 1))}"`
    )
  }
  for (const n of g.nodes) {
    s += rect(n.x0, n.y0, n.x1 - n.x0, n.y1 - n.y0, S.solid(n.cat), 2.5)
  }
  return s
}

charts.sankeydiagram = (S) =>
  flowDiagram(
    S,
    [
      { id: 's1', col: 0, order: 0, cat: 0 },
      { id: 's2', col: 0, order: 1, cat: 1 },
      { id: 's3', col: 0, order: 2, cat: 2 },
      { id: 'm1', col: 1, order: 0, cat: 0 },
      { id: 'm2', col: 1, order: 1, cat: 3 },
      { id: 'm3', col: 1, order: 2, cat: 4 },
      { id: 'e1', col: 2, order: 0, cat: 1 },
      { id: 'e2', col: 2, order: 1, cat: 2 },
    ],
    [
      { source: 's1', target: 'm1', value: 8 },
      { source: 's1', target: 'm2', value: 4 },
      { source: 's2', target: 'm2', value: 6 },
      { source: 's2', target: 'm3', value: 3 },
      { source: 's3', target: 'm1', value: 3 },
      { source: 's3', target: 'm3', value: 5 },
      { source: 'm1', target: 'e1', value: 7 },
      { source: 'm1', target: 'e2', value: 4 },
      { source: 'm2', target: 'e1', value: 3 },
      { source: 'm2', target: 'e2', value: 7 },
      { source: 'm3', target: 'e2', value: 8 },
    ],
    { nodeWidth: 9, nodePadding: 12 }
  )

charts.alluvialdiagram = (S) => {
  const ids = ['a', 'b', 'c']
  const nodes = []
  for (let c = 0; c < 3; c++) ids.forEach((k, i) => nodes.push({ id: k + c, col: c, order: i, cat: i }))
  const v = [
    [
      [6, 3, 1],
      [2, 5, 3],
      [1, 2, 6],
    ],
    [
      [5, 2, 2],
      [3, 6, 1],
      [1, 2, 5],
    ],
  ]
  const links = []
  v.forEach((m, c) =>
    m.forEach((row, i) => row.forEach((val, j) => links.push({ source: ids[i] + c, target: ids[j] + (c + 1), value: val })))
  )
  return flowDiagram(S, nodes, links, { nodeWidth: 12, nodePadding: 12 })
}

charts.arcdiagram = (S) => {
  const n = 12
  const base = 122
  const xs = d3.range(n).map((i) => L + 8 + (i * (R - L - 16)) / (n - 1))
  const edges = [
    [0, 3, 0],
    [1, 6, 1],
    [2, 4, 0],
    [3, 9, 2],
    [4, 11, 3],
    [5, 7, 1],
    [6, 10, 4],
    [0, 8, 2],
    [7, 11, 3],
    [8, 10, 4],
  ]
  let s = line(L, base, R, base, S.axis, 1.5)
  for (const [a, b, c] of edges) {
    const rx = (xs[b] - xs[a]) / 2
    s += pth(`M${n1(xs[a])} ${base}A${n1(rx)} ${n1(rx * 0.7)} 0 0 1 ${n1(xs[b])} ${base}`, S.stroke(c, 2) + ' opacity=".8"')
  }
  xs.forEach((x, i) => {
    s += circle(x, base, 4.5, S.dot([0, 1, 0, 2, 3, 1, 4, 1, 2, 0, 4, 3][i]))
  })
  return s
}

charts.beeswarm = (S) => {
  const rand = rng(7)
  const pts = d3
    .range(46)
    .map(() => {
      const g = Math.floor(rand() * 5)
      const x = d3.randomNormal.source(rand)([0.2, 0.5, 0.72, 0.38, 0.85][g], 0.11)()
      return { x: L + 12 + Math.min(0.99, Math.max(0.01, x)) * (R - L - 24), r: 4 + rand() * 4, g }
    })
    .sort((a, b) => a.x - b.x)
  const placed = []
  const yc = 82
  for (const p of pts) {
    for (let t = 0; t < 120; t++) {
      const dy = Math.ceil(t / 2) * (t % 2 ? 1 : -1) * 1.5
      const y = yc + dy
      if (placed.every((q) => Math.hypot(q.x - p.x, q.y - y) >= q.r + p.r + 0.8)) {
        p.y = y
        break
      }
    }
    placed.push(p)
  }
  let s = line(L, B, R, B, S.axis, 1.5)
  for (const p of placed) s += circle(p.x, p.y, p.r, S.fill(p.g, { sw: 1.5 }))
  return s
}

charts.boxplot = (S) => {
  const xs = [62, 128, 194, 260]
  const data = [
    { lo: 96, q1: 80, md: 70, q3: 58, hi: 40, out: [28] },
    { lo: 124, q1: 104, md: 90, q3: 66, hi: 40, out: [] },
    { lo: 120, q1: 106, md: 98, q3: 84, hi: 66, out: [50] },
    { lo: 130, q1: 94, md: 86, q3: 76, hi: 56, out: [] },
  ]
  let s = frame(S, 3)
  data.forEach((d, i) => {
    const x = xs[i]
    const c = S.line(i)
    s += line(x, d.lo, x, d.q1, c, 2)
    s += line(x, d.q3, x, d.hi, c, 2)
    s += line(x - 8, d.lo, x + 8, d.lo, c, 2)
    s += line(x - 8, d.hi, x + 8, d.hi, c, 2)
    s += rect(x - 19, d.q3, 38, d.q1 - d.q3, S.fill(i), 5)
    s += line(x - 19, d.md, x + 19, d.md, c, 3)
    for (const o of d.out) s += circle(x, o, 3.2, S.dot(i))
  })
  return s
}

charts.bubblechart = (S) => {
  const rand = rng(21)
  const pts = []
  for (let k = 0; k < 40 && pts.length < 17; k++) {
    const r = 4 + rand() * rand() * 15
    const x = L + 16 + rand() * (R - L - 32)
    const y = T + 14 + rand() * (B - T - 28)
    if (pts.every((q) => Math.hypot(q.x - x, q.y - y) > (q.r + r) * 0.8)) pts.push({ x, y, r, g: pts.length % 5 })
  }
  pts.sort((a, b) => b.r - a.r)
  let s = frame(S, 3)
  for (const p of pts) s += circle(p.x, p.y, p.r, S.fill(p.g, { sw: 1.5 }))
  return s
}

charts.bumpchart = (S) => {
  const cols = 5
  const xs = d3.range(cols).map((i) => 40 + (i * 240) / (cols - 1))
  const ranks = [
    [0, 1, 0, 1, 2],
    [1, 0, 2, 0, 0],
    [2, 3, 1, 2, 1],
    [3, 2, 3, 4, 3],
    [4, 4, 4, 3, 4],
  ]
  const y = (r) => 28 + r * 26
  let s = ''
  for (const x of xs) s += line(x, T, x, B, S.grid, 1)
  ranks.forEach((rs, i) => {
    let d = `M${xs[0]} ${y(rs[0])}`
    for (let c = 1; c < cols; c++) {
      const mx = (xs[c - 1] + xs[c]) / 2
      d += `C${mx} ${y(rs[c - 1])} ${mx} ${y(rs[c])} ${xs[c]} ${y(rs[c])}`
    }
    s += pth(d, S.stroke(i, 3))
  })
  ranks.forEach((rs, i) => rs.forEach((r, c) => (s += circle(xs[c], y(r), 5.5, S.dot(i)))))
  return s
}

charts.chorddiagram = (S) => {
  const m = [
    [0, 6, 3, 4, 1],
    [6, 0, 2, 3, 3],
    [3, 2, 0, 5, 2],
    [4, 3, 5, 0, 4],
    [1, 3, 2, 4, 0],
  ]
  const ch = d3.chord().padAngle(0.07)(m)
  const arc = d3.arc().innerRadius(60).outerRadius(67)
  const rib = d3.ribbon().radius(57)
  let s = ''
  for (const c of ch) s += pth(rib(c), S.fill(c.source.index, { sw: 1, sep: true }))
  for (const g of ch.groups) s += pth(arc(g), S.solid(g.index))
  return tr(CX, CY, s)
}

charts.circlepacking = (S) => {
  const group = () => ({ children: [{ v: 6 }, { v: 3 }, { v: 3 }] })
  const root = d3
    .hierarchy({ children: [group(), group(), group()] })
    .sum((d) => d.v || 0)
    .sort((a, b) => b.value - a.value)
  d3.pack().size([146, 146]).padding(5)(root)
  let s = ''
  for (const n of root.descendants()) {
    if (n.depth === 0) s += circle(n.x, n.y, n.r, `fill="none" stroke="${S.muted}" stroke-width="1.5"`)
    else if (n.depth === 1) s += circle(n.x, n.y, n.r, `fill="none" stroke="${S.axis}" stroke-width="1" stroke-dasharray="2 3"`)
  }
  root.leaves().forEach((n) => (s += circle(n.x, n.y, n.r, S.fill(root.children.indexOf(n.parent), { sw: 1.5 }))))
  return tr(CX - 73, CY - 73, s)
}

const treeLink = (S) => `fill="none" stroke="${S.tree?.color ?? S.axis}" stroke-width="${S.tree?.width ?? 1.5}" stroke-linecap="round"`

function clusterTree() {
  return {
    children: [
      { children: [{}, {}, {}] },
      { children: [{}, {}] },
      { children: [{}, {}, {}] },
    ],
  }
}

charts.circularDendrogram = (S) => {
  const color = S.tree?.color ?? S.axis
  const width = S.tree?.width ?? 1.5
  const inner = 26
  const outer = 62
  const first = 24
  const step = 39 // nine leaves, evenly spaced over 312 degrees
  const pol = (r, deg) => [(Math.sin((deg * Math.PI) / 180) * r).toFixed(2), (-Math.cos((deg * Math.PI) / 180) * r).toFixed(2)]
  const stroke = `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"`
  let links = ''
  let nodes = ''
  for (let g = 0; g < 3; g++) {
    const angles = [0, 1, 2].map((k) => first + (g * 3 + k) * step)
    const [gx, gy] = pol(inner, angles[1])
    links += pth(`M0 0L${gx} ${gy}`, stroke)
    const [ax, ay] = pol(inner, angles[0])
    const [bx, by] = pol(inner, angles[2])
    links += pth(`M${ax} ${ay}A${inner} ${inner} 0 0 1 ${bx} ${by}`, stroke)
    for (const a of angles) {
      const [x1, y1] = pol(inner, a)
      const [x2, y2] = pol(outer, a)
      links += pth(`M${x1} ${y1}L${x2} ${y2}`, stroke)
      nodes += circle(+x2, +y2, S.tree?.leaf ?? 5.5, S.fill(g, { sw: 1.75 }))
    }
    nodes += circle(+gx, +gy, 3.5, `fill="${S.muted}" stroke="${color}" stroke-width="1.5"`)
  }
  nodes += circle(0, 0, 4, `fill="${color}"`)
  return tr(CX, CY, links + nodes)
}

charts.dendrogram = (S) => {
  const root = d3.hierarchy(clusterTree())
  d3.cluster().size([B - T - 16, R - L - 40]).separation(() => 1)(root)
  const link = d3
    .linkHorizontal()
    .x((d) => d.y)
    .y((d) => d.x)
  let s = ''
  for (const l of root.links()) s += pth(link(l), treeLink(S))
  for (const n of root.descendants()) {
    if (n.depth === 0) s += circle(n.y, n.x, 4, `fill="${S.tree?.color ?? S.axis}"`)
    else if (n.children) s += circle(n.y, n.x, 3.5, `fill="${S.muted}" stroke="${S.tree?.color ?? S.axis}" stroke-width="1.5"`)
    else s += circle(n.y, n.x, S.tree?.leaf ?? 5.5, S.fill(root.children.indexOf(n.parent), { sw: 1.75 }))
  }
  return tr(L + 6, T + 8, s)
}

charts.contourPlot = (S) => {
  const gw = 160
  const gh = 80
  const sc = 2
  const tilt = (-18 * Math.PI) / 180
  const su = 26
  const sv = 12
  const [c, sn] = [Math.cos(tilt), Math.sin(tilt)]
  const vals = new Array(gw * gh)
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const x = i - gw / 2
      const y = j - gh / 2
      const u = x * c + y * sn
      const v = -x * sn + y * c
      vals[j * gw + i] = Math.exp(-((u / su) ** 2 + (v / sv) ** 2) / 2)
    }
  const levels = [0.14, 0.32, 0.52, 0.74, 0.92]
  const cont = d3.contours().size([gw, gh]).thresholds(levels)(vals)
  const geo = d3.geoPath(d3.geoTransform({ point(x, y) { this.stream.point(x * sc, y * sc) } }))
  let s = ''
  cont.forEach((ct, i) => {
    s += pth(geo(ct), S.fill(0, { k: (i + 0.6) / cont.length, sw: 1.5 }))
  })
  const rand = rng(5)
  for (let i = 0; i < 18; i++) {
    const u = d3.randomNormal.source(rand)(0, su * 0.7)()
    const v = d3.randomNormal.source(rand)(0, sv * 0.7)()
    s += circle((gw / 2 + u * c - v * sn) * sc, (gh / 2 + u * sn + v * c) * sc, 2.2, S.dot(0))
  }
  return s
}

charts.convexHull = (S) => {
  const rand = rng(11)
  const clusters = [
    { c: [92, 92], s: [46, 28], g: 2 },
    { c: [218, 70], s: [44, 34], g: 0 },
  ]
  let s = frame(S, 3)
  clusters.forEach(({ c, s: sp, g }) => {
    const pts = d3.range(9).map(() => [c[0] + (rand() - 0.5) * sp[0] * 2, c[1] + (rand() - 0.5) * sp[1] * 2])
    const h = hull(pts)
    s += pth('M' + h.map((p) => p.map(n1).join(' ')).join('L') + 'Z', S.fill(g, { sw: 2, soft: S.key === 'S' }))
    for (const p of pts) s += circle(p[0], p[1], 3.2, S.dot(g))
  })
  return s
}

charts.ganttChart = (S) => {
  const rows = [
    [0.04, 0.3],
    [0.2, 0.52],
    [0.34, 0.48],
    [0.46, 0.86],
    [0.6, 0.94],
    [0.1, 0.38],
    [0.5, 0.72],
  ]
  const rh = (B - T) / rows.length
  let s = ''
  for (let i = 1; i <= 4; i++) s += line(L + ((R - L) * i) / 5, T, L + ((R - L) * i) / 5, B, S.grid)
  s += line(L, B, R, B, S.axis, 1.5)
  rows.forEach(([a, b], i) => {
    s += rect(L + a * (R - L), T + i * rh + 4, (b - a) * (R - L), rh - 8, S.fill([0, 1, 2, 3, 4, 0, 1][i], { sw: 1.5 }), (rh - 8) / 2)
  })
  return s
}

charts.hexagonalBinning = (S) => {
  const r = 15
  const w = Math.sqrt(3) * r
  const rand = rng(3)
  let s = ''
  const cx0 = CX
  const cy0 = CY
  for (let row = -4; row <= 4; row++) {
    for (let col = -8; col <= 8; col++) {
      const x = cx0 + col * w + (row % 2 ? w / 2 : 0)
      const y = cy0 + row * r * 1.5
      if (x < L + 2 || x > R - 2 || y < T + 2 || y > B - 2) continue
      const d = Math.hypot((x - 150) / 110, (y - 78) / 62)
      const k = Math.exp(-d * d * 1.6) * (0.75 + 0.25 * rand())
      if (k < 0.12) continue
      const pts = d3.range(6).map((i) => {
        const a = (Math.PI / 3) * i + Math.PI / 6
        return [x + (r - 1.2) * Math.cos(a), y + (r - 1.2) * Math.sin(a)]
      })
      s += pth('M' + pts.map((p) => p.map(n1).join(' ')).join('L') + 'Z', S.fill(1, { k, sw: 1.25, sep: false }))
    }
  }
  return s
}

charts.horizongraph = (S) => {
  const rows = 4
  const rh = (B - T - (rows - 1) * 4) / rows
  const rand = rng(9)
  const n = 14
  let s = ''
  for (let r = 0; r < rows; r++) {
    const top = T + r * (rh + 4)
    const v = d3.range(n).map((i) => 0.5 + 0.5 * Math.sin(i * (0.5 + 0.15 * r) + r * 1.7) * (0.6 + 0.4 * rand()))
    const x = d3.scaleLinear([0, n - 1], [L, R])
    const mk = (f) =>
      d3
        .area()
        .x((_, i) => x(i))
        .y0(top + rh)
        .y1((d) => top + rh - f(d) * rh)
        .curve(d3.curveMonotoneX)(v)
    s += `<clipPath id="hz${r}"><rect x="${L}" y="${top}" width="${R - L}" height="${rh}" rx="5"/></clipPath>`
    s += `<g clip-path="url(#hz${r})">${rect(L, top, R - L, rh, `fill="${S.grid}"`, 0)}`
    s += pth(mk((d) => Math.min(d * 2, 1) * 0.9), S.tint(r % 5, 0.35))
    s += pth(mk((d) => Math.max(d * 2 - 1, 0)), S.tint(r % 5, 1))
    s += '</g>'
  }
  return s
}

// Three logistic growth curves, computed (not hand-placed) so they are smooth at any size
charts.linechart = (S) => {
  const logistic = (top, mid, k) => (t) => top / (1 + Math.exp(-(t - mid) / k))
  const series = [logistic(0.94, 0.36, 0.075), logistic(0.68, 0.5, 0.085), logistic(0.42, 0.62, 0.09)]
  const order = [0, 1, 3]
  const x = (t) => L + 8 + t * (R - L - 16)
  const y = (v) => B - 4 - v * (B - T - 26)
  const ts = d3.range(0, 1.0001, 0.005)
  const path = (f) => d3.line().x(x).y((t) => y(f(t)))(ts)
  let s = frame(S, 3)
  s += pth(`${path(series[0])}L${x(1)} ${B}L${x(0)} ${B}Z`, `fill="${S.hue(order[0])}" fill-opacity="${S.key === 'B' ? 0.18 : 0.1}"`)
  series.forEach((f, i) => {
    s += pth(path(f), S.stroke(order[i], 2.5))
    s += circle(x(1), y(f(1)), 4.5, S.dot(order[i]))
  })
  return s
}

charts.matrixplot = (S) => {
  const cols = 9
  const rows = 4
  const gap = 4
  const cw = (R - L - gap * (cols - 1)) / cols
  const ch = (B - T - gap * (rows - 1)) / rows
  let s = ''
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = 0.5 + 0.5 * Math.sin(c * 0.9 + r * 1.7) * Math.cos(c * 0.35 - r * 0.8)
      s += rect(L + c * (cw + gap), T + r * (ch + gap), cw, ch, S.fill(0, { k: Math.max(0.05, k), sw: 1.25, sep: false }), 4)
    }
  return s
}

charts.calendarHeatmap = (S) => {
  const weeks = 20
  const size = 10
  const gap = 2
  const groupGap = 8
  const rand = rng(23)
  const w = weeks * (size + gap) + 3 * groupGap
  const x0 = (W - w) / 2
  const y0 = (H - 7 * (size + gap)) / 2 + 1
  let s = ''
  for (let c = 0; c < weeks; c++)
    for (let r = 0; r < 7; r++) {
      const wave = 0.5 + 0.5 * Math.sin(c * 0.55 + 1)
      const k = Math.min(1, Math.max(0, (r >= 5 ? 0.25 : 0.55) * wave + 0.45 * rand() * (r >= 5 ? 0.5 : 1)))
      const x = x0 + c * (size + gap) + Math.floor(c / 5) * groupGap
      s += rect(x, y0 + r * (size + gap), size, size, S.fill(S.key === 'C' ? 2 : 1, { k: Math.max(0.06, k), sw: 1, sep: false }), 2.5)
    }
  return s
}

charts.meanerror = (S) => {
  const xs = [80, 160, 240]
  const tops = [96, 66, 82]
  const err = [14, 12, 15]
  let s = line(L, B, R, B, S.axis, 1.5) + yAxis(S, [B, 112, 80, 48, 16])
  xs.forEach((x, i) => {
    s += bar(x - 28, tops[i], 56, B - tops[i], S.fill(i), 4, 'up')
  })
  const rand = rng(4)
  xs.forEach((x, i) => {
    const c = S.ink
    s += line(x, tops[i] - err[i], x, tops[i] + err[i], c, 2)
    s += line(x - 8, tops[i] - err[i], x + 8, tops[i] - err[i], c, 2)
    s += line(x - 8, tops[i] + err[i], x + 8, tops[i] + err[i], c, 2)
    for (let k = 0; k < 3; k++) s += circle(x - 14 + k * 14, tops[i] + (rand() - 0.5) * err[i] * 2.4 + 2, 3, S.dot(i))
  })
  const yb = 40
  s += pth(`M${xs[0]} ${tops[0] - err[0] - 6}V${yb}H${xs[2]}V${tops[2] - err[2] - 6}`, `fill="none" stroke="${S.ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`)
  const mx = (xs[0] + xs[2]) / 2
  for (let k = -1; k <= 1; k++) {
    const x = mx + k * 11
    const y = yb - 8
    for (const a of [0, 60, 120]) {
      const dx = Math.cos((a * Math.PI) / 180) * 3.6
      const dy = Math.sin((a * Math.PI) / 180) * 3.6
      s += line(x - dx, y - dy, x + dx, y + dy, S.ink, 1.4)
    }
  }
  return s
}

charts.parallelcoordinates = (S) => {
  const xs = [40, 120, 200, 280]
  const rand = rng(17)
  let s = ''
  const lines = []
  for (let i = 0; i < 18; i++) {
    const g = i % 3
    const prof = [
      [0.3, 0.78, 0.4, 0.72],
      [0.62, 0.4, 0.7, 0.3],
      [0.82, 0.62, 0.22, 0.52],
    ][g]
    const v = prof.map((b) => Math.min(0.95, Math.max(0.05, b + (rand() - 0.5) * 0.24)))
    lines.push({ g, v })
  }
  for (const l of lines) {
    const d = xs.map((x, k) => `${k ? 'L' : 'M'}${x} ${n1(T + 6 + (1 - l.v[k]) * (B - T - 12))}`).join('')
    s += pth(d, S.stroke([0, 1, 3][l.g], 1.75) + ' opacity=".62"')
  }
  for (const x of xs) s = line(x, T, x, B, S.axis, 2) + s
  return s
}

charts.piechart = (S) => {
  const mk = (cx, cy, r, vals, rot) => {
    const arcs = d3.pie().sort(null).padAngle(0.012).startAngle(rot).endAngle(rot + 2 * Math.PI)(vals)
    const arc = d3.arc().innerRadius(0).outerRadius(r)
    return tr(cx, cy, arcs.map((a, i) => pth(arc(a), S.fill(i, { sw: 1.75, sep: true }))).join(''))
  }
  return mk(102, CY, 60, [38, 27, 20, 15], 0.2) + mk(240, CY + 6, 40, [30, 34, 36], 1.6)
}

charts.radarchart = (S) => {
  const n = 5
  const ang = (i) => (i / n) * 2 * Math.PI
  const pt = (i, v) => [Math.sin(ang(i)) * v * 62, -Math.cos(ang(i)) * v * 62]
  const poly = (vals) => 'M' + vals.map((v, i) => pt(i, v).map(n1).join(' ')).join('L') + 'Z'
  let s = ''
  for (const lv of [0.33, 0.66, 1]) s += pth(poly(d3.range(n).map(() => lv)), `fill="none" stroke="${S.grid}" stroke-width="1.25" stroke-linejoin="round"`)
  for (let i = 0; i < n; i++) s += line(0, 0, pt(i, 1)[0], pt(i, 1)[1], S.grid, 1.25)
  const a = [0.9, 0.55, 0.8, 0.45, 0.7]
  const b = [0.5, 0.85, 0.4, 0.8, 0.35]
  s += pth(poly(b), S.fill(1, { sw: 2, soft: true }))
  s += pth(poly(a), S.fill(0, { sw: 2, soft: true }))
  a.forEach((v, i) => (s += circle(pt(i, v)[0], pt(i, v)[1], 3.6, S.dot(0))))
  b.forEach((v, i) => (s += circle(pt(i, v)[0], pt(i, v)[1], 3.6, S.dot(1))))
  return tr(CX, CY + 2, s)
}

// Concentric rings drawn as exact SVG arcs: constant stroke, square ends, one track per ring and
// a hairline at the start angle, so every mark sits on a precise radius and angle
charts.radialbarchart = (S) => {
  const vals = [0.95, 0.78, 0.62, 0.46, 0.3]
  const sweep = 270
  const outer = 67
  const step = 11
  const width = 7.5
  const at = (r, deg) => {
    const a = (deg * Math.PI) / 180
    return [r * Math.sin(a), -r * Math.cos(a)]
  }
  const arc = (r, deg) => {
    const [x, y] = at(r, deg)
    return `M0 ${-r}A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`
  }
  const ring = (r, deg, color, opacity = 1) =>
    pth(arc(r, deg), `fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="butt"`)
  let s = ''
  vals.forEach((v, i) => (s += ring(outer - i * step, sweep, S.muted, 0.45)))
  vals.forEach((v, i) => (s += ring(outer - i * step, sweep * v, S.hue(i))))
  // start line, from the innermost ring to the outermost
  s += line(0, -(outer - 4 * step - width / 2 - 2), 0, -(outer + width / 2 + 2), S.ink, 1.25)
  return tr(CX, CY, s)
}

charts.slopechart = (S) => {
  const xl = 100
  const xr = 220
  const pairs = [
    [30, 40],
    [48, 30],
    [64, 96],
    [86, 70],
    [106, 124],
    [128, 104],
  ]
  let s = line(xl, T, xl, B, S.axis, 1.5) + line(xr, T, xr, B, S.axis, 1.5)
  pairs.forEach(([a, b], i) => {
    const c = [0, 1, 2, 3, 4, 0][i]
    s += pth(`M${xl} ${a}L${xr} ${b}`, S.stroke(c, 2.25))
    s += circle(xl, a, 4.8, S.dot(c)) + circle(xr, b, 4.8, S.dot(c))
  })
  return s
}

charts.streamgraph = (S) => {
  const n = 60
  const waves = [
    [0.5, 0.35, 1.1, 0.0],
    [0.7, 0.4, 1.0, 1.4],
    [0.45, 0.3, 1.3, 2.6],
    [0.35, 0.25, 0.9, 4.0],
  ]
  const keys = waves.map((_, k) => k)
  const data = d3.range(n).map((i) => {
    const t = i / (n - 1)
    return Object.fromEntries(waves.map(([base, amp, freq, phase], k) => [k, base + amp * Math.sin(2 * Math.PI * freq * t + phase)]))
  })
  const stack = d3.stack().keys(keys).offset(d3.stackOffsetSilhouette)(data)
  const lo = d3.min(stack, (l) => d3.min(l, (p) => p[0]))
  const hi = d3.max(stack, (l) => d3.max(l, (p) => p[1]))
  const x = d3.scaleLinear([0, n - 1], [L, R])
  const y = d3.scaleLinear([lo, hi], [B - 4, T + 4])
  const area = d3
    .area()
    .x((_, i) => x(i))
    .y0((d) => y(d[0]))
    .y1((d) => y(d[1]))
    .curve(d3.curveBasis)
  return stack.map((l, i) => pth(area(l), S.fill(i, { sw: 1.5, sep: true }))).join('')
}

charts.sunburst = (S) => {
  const data = {
    children: [
      { children: [{ v: 5 }, { v: 3 }, { v: 2 }] },
      { children: [{ v: 4 }, { v: 4 }] },
      { children: [{ v: 3 }, { v: 2 }, { v: 2 }] },
      { children: [{ v: 3 }, { v: 2 }] },
    ],
  }
  const root = d3.hierarchy(data).sum((d) => d.v || 0)
  d3.partition().size([2 * Math.PI, 3])(root)
  const rings = [
    [0, 0],
    [18, 40],
    [43, 66],
  ]
  const arc = d3
    .arc()
    .startAngle((d) => d.x0)
    .endAngle((d) => d.x1)
    .padAngle(0.02)
    .innerRadius((d) => rings[d.depth][0])
    .outerRadius((d) => rings[d.depth][1])
  let s = ''
  for (const n of root.descendants()) {
    if (n.depth === 0) continue
    const g = n.depth === 1 ? root.children.indexOf(n) : root.children.indexOf(n.parent)
    s += pth(arc(n), n.depth === 1 ? S.fill(g, { sw: 1.5, sep: true }) : S.fill(g, { k: S.key === 'B' ? 0.6 : 0.3, sw: 1.5, sep: true }))
  }
  return tr(CX, CY, s)
}

charts.treemap = (S) => {
  const data = {
    children: [
      { children: [{ v: 30 }, { v: 18 }, { v: 12 }, { v: 8 }] },
      { children: [{ v: 22 }, { v: 14 }, { v: 9 }] },
      { children: [{ v: 16 }, { v: 10 }, { v: 6 }, { v: 4 }] },
    ],
  }
  const root = d3
    .hierarchy(data)
    .sum((d) => d.v || 0)
    .sort((a, b) => b.value - a.value)
  d3.treemap().size([R - L, B - T]).paddingInner(4).tile(d3.treemapSquarify)(root)
  return tr(
    L,
    T,
    root
      .leaves()
      .map((n) => {
        const g = root.children.indexOf(n.parent)
        const k = 0.25 + 0.75 * (n.value / 30)
        return rect(n.x0, n.y0, n.x1 - n.x0, n.y1 - n.y0, S.fill(g, { k: S.key === 'B' ? Math.min(1, k + 0.2) : undefined, sw: 1.5 }), 5)
      })
      .join('')
  )
}

charts.violinplot = (S) => {
  const xs = [66, 160, 254]
  const specs = [
    [[0.35, 0.12, 1]],
    [
      [0.3, 0.09, 0.8],
      [0.65, 0.1, 1],
    ],
    [
      [0.55, 0.16, 1],
      [0.2, 0.06, 0.4],
    ],
  ]
  const yAt = (t) => T + 6 + t * (B - T - 12)
  let s = line(L, B, R, B, S.axis, 1.5) + yAxis(S, [B, 112, 80, 48, 16])
  xs.forEach((cx, i) => {
    const prof = (t) => specs[i].reduce((a, [m, sd, w]) => a + w * Math.exp(-((t - m) ** 2) / (2 * sd * sd)), 0)
    const ts = d3.range(0, 1.0001, 0.04)
    const mx = d3.max(ts, prof)
    const hw = (t) => 3 + (prof(t) / mx) * 30
    const area = d3
      .area()
      .x0((t) => cx - hw(t))
      .x1((t) => cx + hw(t))
      .y((t) => yAt(t))
      .curve(d3.curveCatmullRom)
    s += pth(area(ts), S.fill(i))
    s += rect(cx - 3.5, yAt(0.38), 7, yAt(0.72) - yAt(0.38), S.line(i) ? `fill="${S.line(i)}"` : '', 3)
    s += circle(cx, yAt(0.56), 2.6, `fill="#fff"`)
  })
  return s
}

function voronoiPoints(cols, rows, x0, y0, x1, y1, seed, jitter = 0.8) {
  const rand = rng(seed)
  const pts = []
  const cw = (x1 - x0) / cols
  const ch = (y1 - y0) / rows
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      pts.push([x0 + (c + 0.5 + (rand() - 0.5) * jitter) * cw, y0 + (r + 0.5 + (rand() - 0.5) * jitter) * ch])
  return pts
}

charts.voronoidiagram = (S) => {
  const pts = voronoiPoints(8, 4, 14, 14, 306, 146, 31)
  const vor = d3.Delaunay.from(pts).voronoi([14, 14, 306, 146])
  let s = `<clipPath id="vc"><rect x="14" y="14" width="292" height="132" rx="12"/></clipPath><g clip-path="url(#vc)">`
  pts.forEach((p, i) => {
    const g = Math.floor(p[0] / 70 + p[1] / 55 + 0.3 * Math.sin(i)) % 5
    s += pth(vor.renderCell(i), S.fill(g, { sw: 1.5, sep: false }))
  })
  s += '</g>'
  pts.forEach((p, i) => {
    const g = Math.floor(p[0] / 70 + p[1] / 55 + 0.3 * Math.sin(i)) % 5
    s += circle(p[0], p[1], 2.4, S.dot(g))
  })
  return s
}

charts.voronoitreemap = (S) => {
  const pts = voronoiPoints(11, 7, CX - 70, CY - 70, CX + 70, CY + 70, 19, 0.95).filter((p) => Math.hypot(p[0] - CX, p[1] - CY) < 66)
  const centers = [
    [CX - 30, CY - 22],
    [CX + 32, CY - 26],
    [CX - 10, CY + 36],
    [CX + 40, CY + 22],
  ]
  const vor = d3.Delaunay.from(pts).voronoi([CX - 70, CY - 70, CX + 70, CY + 70])
  const group = (p) => d3.minIndex(centers, (c) => Math.hypot(c[0] - p[0], c[1] - p[1]))
  let s = `<clipPath id="vt"><circle cx="${CX}" cy="${CY}" r="68"/></clipPath><g clip-path="url(#vt)">`
  pts.forEach((p, i) => {
    const g = group(p)
    s += pth(vor.renderCell(i), S.fill([0, 1, 2, 3][g], { k: 0.3 + 0.7 * (((i * 37) % 10) / 10), sw: 1.25, sep: true }))
  })
  s += '</g>'
  s += circle(CX, CY, 68, `fill="none" stroke="${S.axis}" stroke-width="1.5"`)
  return s
}

charts.histogram = (S) => {
  const hs = [10, 22, 44, 74, 108, 120, 98, 66, 38, 20, 8]
  const w = (R - L - 8) / hs.length
  let s = frame(S, 3)
  hs.forEach((h, i) => (s += bar(L + 4 + i * w, B - h, S.axes ? w : w - 2, h, S.fill(0, { sep: false }), 3, 'up')))
  return s
}

// Interpolated part as a solid line, extrapolated part dashed, confidence band behind
charts.rarefaction = (S) => {
  const curves = [
    { top: 122, k: 70, end: 200, g: 0 },
    { top: 88, k: 55, end: 175, g: 1 },
    { top: 56, k: 40, end: 150, g: 3 },
  ]
  let s = frame(S, 3)
  for (const { top, k, end, g } of curves) {
    const y = (x) => B - top * (1 - Math.exp(-(x - L) / k))
    const path = (a, b) => d3.line((x) => x, y)([...d3.range(a, b, 4), b])
    const band = d3
      .area()
      .x((x) => x)
      .y0((x) => y(x) + (x - L) / 24)
      .y1((x) => y(x) - (x - L) / 24)([...d3.range(L, R, 4), R])
    s += pth(band, `fill="${S.hue(g)}" fill-opacity="0.2"`)
    s += pth(path(L, end), S.stroke(g, 2.25))
    s += pth(path(end, R), S.stroke(g, 2.25).replace('stroke-linecap="round" ', '') + ' stroke-dasharray="6 4"')
    s += circle(end, y(end), 5, S.dot(g))
  }
  return s
}

charts.venn = (S) =>
  [
    [132, 60, 0],
    [188, 60, 1],
    [160, 104, 3],
  ]
    .map(([x, y, g]) => circle(x, y, 48, `fill="${S.hue(g)}" fill-opacity="0.5" stroke="${S.line(g)}" stroke-width="2"`))
    .join('')

// Combination bars on top, the dot matrix under them and the size of each set on the left
charts.upset = (S) => {
  const cols = [[0], [1], [0, 1], [1, 2], [0, 1, 2], [2]]
  const heights = [66, 52, 40, 30, 20, 12]
  const rows = [98, 116, 134]
  const x0 = 124
  const step = 30
  const totals = [78, 62, 44]
  let s = ''
  cols.forEach((m, i) => {
    const x = x0 + i * step
    s += bar(x - 9, 82 - heights[i], 18, heights[i], m.length === 1 ? S.solid(m[0]) : S.solid(4), 3, 'up')
    rows.forEach((y, r) => (s += circle(x, y, 5, `fill="${S.muted}"`)))
    if (m.length > 1) s += line(x, rows[m[0]], x, rows[m[m.length - 1]], S.ink, 2.5)
    m.forEach((r) => (s += circle(x, rows[r], 5, `fill="${S.ink}"`)))
  })
  rows.forEach((y, r) => (s += bar(L + 2 + (78 - totals[r]), y - 5, totals[r], 10, S.solid(r), 3, 'left')))
  return s
}

// Three curves: a steep one (a few species dominate), a medium one and an even one
charts.rankabundance = (S) => {
  const curve = (a, k, n) => Array.from({ length: n }, (_, i) => [L + 14 + i * ((R - L - 40) / (n - 1)), T + 6 + (B - T - 14) * (1 - Math.exp(-k * i)) * a])
  let s = frame(S, 3)
  ;[
    { a: 0.95, k: 0.45, n: 9, g: 0 },
    { a: 0.7, k: 0.22, n: 12, g: 1 },
    { a: 0.4, k: 0.12, n: 14, g: 3 },
  ].forEach(({ a, k, n, g }) => {
    const pts = curve(a, k, n)
    s += pth('M' + pts.map((p) => p.map(n1).join(' ')).join('L'), S.stroke(g, 2.25))
    pts.forEach((p) => (s += circle(p[0], p[1], 3.2, S.dot(g))))
  })
  return s
}

// Points around a line with its confidence band
charts.regression = (S) => {
  const x0 = L + 16
  const x1 = R - 16
  const ya = (x) => B - 22 - ((x - x0) / (x1 - x0)) * 84
  let s = frame(S, 3)
  const band = (x) => 6 + 14 * Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2)
  const xs = Array.from({ length: 21 }, (_, i) => x0 + ((x1 - x0) * i) / 20)
  const top = xs.map((x) => `${n1(x)} ${n1(ya(x) - band(x))}`)
  const bottom = xs.map((x) => `${n1(x)} ${n1(ya(x) + band(x))}`).reverse()
  s += pth(`M${top.join('L')}L${bottom.join('L')}Z`, `fill="${S.hue(0)}" fill-opacity="0.22"`)
  s += pth(`M${n1(x0)} ${n1(ya(x0))}L${n1(x1)} ${n1(ya(x1))}`, S.stroke(0, 2.25))
  const off = [-9, 6, -3, 10, -12, 4, -6, 11, -2, 7, -10, 3]
  off.forEach((o, i) => {
    const x = x0 + 6 + (i * (x1 - x0 - 12)) / (off.length - 1)
    s += circle(x, ya(x) + o, 3.6, S.dot(1))
  })
  return s
}

// Two groups of points, each inside a tilted confidence ellipse
charts.ordination = (S) => {
  let s = frame(S, 0)
  const blob = (cx, cy, a, b, deg, g, pts) => {
    const r = (deg * Math.PI) / 180
    s += `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${a}" ry="${b}" transform="rotate(${deg} ${n1(cx)} ${n1(cy)})" fill="${S.hue(g)}" fill-opacity="0.22" stroke="${S.line(g)}" stroke-width="2"/>`
    pts.forEach(([u, v]) => {
      s += circle(cx + u * Math.cos(r) - v * Math.sin(r), cy + u * Math.sin(r) + v * Math.cos(r), 4, S.dot(g))
    })
    s += line(cx - 6, cy, cx + 6, cy, S.ink, 2) + line(cx, cy - 6, cx, cy + 6, S.ink, 2)
  }
  const pts = [[-30, -6], [-14, 8], [0, -10], [16, 6], [30, -4], [-4, 10], [22, -9]]
  blob(112, 62, 56, 28, -22, 0, pts)
  blob(208, 104, 52, 26, 18, 3, pts)
  return s
}

// Four rows of density curves, each one overlapping the row above
charts.ridgeline = (S) => {
  let s = frame(S, 0)
  const rows = [
    { y: 50, m: 110, w: 34, h: 30, g: 0 },
    { y: 78, m: 150, w: 40, h: 34, g: 1 },
    { y: 106, m: 190, w: 36, h: 32, g: 2 },
    { y: 134, m: 220, w: 30, h: 28, g: 3 },
  ]
  rows.forEach(({ y, m, w, h, g }) => {
    const pts = Array.from({ length: 41 }, (_, i) => {
      const x = L + 8 + ((R - L - 16) * i) / 40
      return [x, y - h * Math.exp(-0.5 * ((x - m) / w) ** 2)]
    })
    const top = pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')
    s += pth(`M${n1(pts[0][0])} ${y}L${top}L${n1(pts[40][0])} ${y}Z`, `fill="${S.hue(g)}" fill-opacity="0.75" stroke="${S.line(g)}" stroke-width="2" stroke-linejoin="round"`)
  })
  return s
}

// Rows of squares with their intervals around a dashed null line, and a diamond at the end
charts.forestplot = (S) => {
  let s = frame(S, 0)
  const nullX = 168
  s += `<line x1="${nullX}" y1="${T}" x2="${nullX}" y2="${B - 6}" stroke="${S.axis}" stroke-width="1.5" stroke-dasharray="5 4"/>`
  const rows = [
    { c: 196, w: 52, q: 9 },
    { c: 140, w: 40, q: 12 },
    { c: 212, w: 64, q: 7 },
    { c: 176, w: 34, q: 13 },
    { c: 150, w: 56, q: 8 },
  ]
  rows.forEach(({ c, w, q }, i) => {
    const y = T + 8 + i * 20
    s += line(c - w / 2, y, c + w / 2, y, S.line(0), 2.5) + line(c - w / 2, y - 4, c - w / 2, y + 4, S.line(0), 2.5) + line(c + w / 2, y - 4, c + w / 2, y + 4, S.line(0), 2.5)
    s += rect(c - q / 2, y - q / 2, q, q, S.solid(0), 1)
  })
  const y = B - 12
  s += pth(`M${nullX + 6} ${y}L${nullX + 28} ${y - 8}L${nullX + 50} ${y}L${nullX + 28} ${y + 8}Z`, `fill="${S.ink}"`)
  return s
}

// A grid of cells with a dendrogram on top and another on the left
charts.clustermap = (S) => {
  let s = frame(S, 0)
  const gx = 96
  const gy = 56
  const cw = 26
  const ch = 17
  const levels = [
    [3, 0, 1, 0, 2, 0],
    [0, 3, 0, 2, 0, 1],
    [1, 0, 3, 0, 1, 0],
    [0, 2, 0, 3, 0, 2],
    [2, 0, 1, 0, 3, 0],
  ]
  levels.forEach((row, y) => row.forEach((v, x) => (s += rect(gx + x * cw + 1, gy + y * ch + 1, cw - 2, ch - 2, S.tint(0, 0.12 + v * 0.3), 1.5))))
  const tree = S.axis
  // top dendrogram over the six columns
  const cx = (i) => gx + (i + 0.5) * cw
  s += `<path d="M${cx(0)} ${gy - 4}V${gy - 18}H${cx(2)}V${gy - 4}M${cx(1)} ${gy - 18}V${gy - 30}H${cx(4.5)}V${gy - 18}M${cx(3)} ${gy - 4}V${gy - 12}H${cx(5)}V${gy - 4}" fill="none" stroke="${tree}" stroke-width="2" stroke-linejoin="round"/>`
  const ry = (i) => gy + (i + 0.5) * ch
  s += `<path d="M${gx - 4} ${ry(0)}H${gx - 20}V${ry(2)}H${gx - 4}M${gx - 20} ${ry(1)}H${gx - 34}V${ry(3.5)}H${gx - 14}V${ry(4)}H${gx - 4}M${gx - 14} ${ry(3)}H${gx - 4}" fill="none" stroke="${tree}" stroke-width="2" stroke-linejoin="round"/>`
  return s
}

// ---------------------------------------------------------------- output
// ---------------------------------------------------------------- planned charts (see docs/ROADMAP.md)
const dash = (x1, y1, x2, y2, color, w = 1.5) =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${color}" stroke-width="${w}" stroke-dasharray="5 4"/>`
const gauss = (r) => Math.sqrt(-2 * Math.log(r() || 1e-6)) * Math.cos(2 * Math.PI * r())
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const poly = (pts) => 'M' + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')

charts.volcano = (S) => {
  const r = rng(5)
  let s = frame(S, 3)
  for (let i = 0; i < 90; i++) {
    const x = clamp(gauss(r) * 1.2, -3.5, 3.5)
    const y = Math.min(7.6, Math.abs(x * gauss(r) * 1.3) + r())
    const g = y > 2 && Math.abs(x) > 1 ? (x > 0 ? 3 : 0) : 2
    s += circle(CX + x * 36, B - 8 - y * 15, 3.2, S.dot(g))
  }
  s += dash(CX - 36, T, CX - 36, B, S.axis) + dash(CX + 36, T, CX + 36, B, S.axis) + dash(L, B - 38, R, B - 38, S.axis)
  return s
}

charts.blandaltman = (S) => {
  const r = rng(9)
  let s = frame(S, 0)
  s += line(L, 74, R, 74, S.line(3), 2.5) + dash(L, 34, R, 34, S.ink, 2) + dash(L, 116, R, 116, S.ink, 2)
  for (let i = 0; i < 34; i++) s += circle(L + 14 + r() * 244, clamp(74 + gauss(r) * 19, 22, 136), 3.8, S.dot(0))
  return s
}

charts.qqplot = (S) => {
  const r = rng(4)
  const x = (z) => CX + z * 52
  const y = (z) => CY - z * 24
  let s = frame(S, 3)
  s += pth(
    poly([[x(-2.5), y(-2.7)], [x(0), y(-0.45)], [x(2.5), y(2.1)], [x(2.5), y(2.7)], [x(0), y(0.45)], [x(-2.5), y(-2.1)]]) + 'Z',
    `fill="${S.hue(2)}" fill-opacity="0.35"`
  )
  s += line(x(-2.5), y(-2.5), x(2.5), y(2.5), S.line(3), 2.5)
  const q = d3.scaleLinear([0, 23], [-2.2, 2.2])
  for (let i = 0; i < 24; i++) {
    const z = q(i)
    const v = Math.sign(z) * Math.pow(Math.abs(z), 1.12) * 0.98
    s += circle(x(v), y(v + gauss(r) * 0.13), 3.8, S.dot(0))
  }
  return s
}

charts.roccurve = (S) => {
  const x = (v) => L + v * (R - L)
  const y = (v) => B - v * (B - T)
  const curve = (k) => Array.from({ length: 41 }, (_, i) => [x(i / 40), y(Math.pow(i / 40, k))])
  let s = frame(S, 3)
  s += pth(poly([...curve(0.2), [x(1), B], [L, B]]) + 'Z', `fill="${S.hue(0)}" fill-opacity="0.14"`)
  s += dash(L, B, R, T, S.axis)
  s += pth(poly(curve(0.2)), S.stroke(0)) + pth(poly(curve(0.52)), S.stroke(3))
  return s
}

charts.kaplanmeier = (S) => {
  let s = frame(S, 3)
  const steps = (drops, g) => {
    let xv = L
    let yv = T + 4
    let d = `M${xv} ${yv}`
    let ticks = ''
    drops.forEach(([dx, dy], i) => {
      if (i % 2) ticks += line(xv + dx / 2, yv - 5, xv + dx / 2, yv + 5, S.line(g), 2)
      xv += dx
      d += `H${n1(xv)}`
      yv += dy
      d += `V${n1(yv)}`
    })
    return pth(d + `H${R}`, S.stroke(g)) + ticks
  }
  s += steps([[44, 8], [38, 10], [30, 7], [42, 11], [34, 6], [36, 9]], 0)
  s += steps([[22, 14], [24, 18], [28, 20], [30, 22], [34, 16], [40, 14]], 3)
  return s
}

charts.biplot = (S) => {
  const r = rng(21)
  const cx = 104
  const cy = 80
  let s = line(L, cy, 188, cy, S.grid) + line(cx, T, cx, B, S.grid)
  ;[[66, 56, 0], [146, 68, 3], [100, 116, 1]].forEach(([x, y, g]) => {
    for (let i = 0; i < 12; i++) s += circle(x + gauss(r) * 12, y + gauss(r) * 9, 3.4, S.dot(g))
  })
  ;[[172, 38], [44, 32], [162, 126], [52, 132]].forEach(([x, y]) => {
    const a = Math.atan2(y - cy, x - cx)
    const head = [[x, y], [x - 9 * Math.cos(a - 0.45), y - 9 * Math.sin(a - 0.45)], [x - 9 * Math.cos(a + 0.45), y - 9 * Math.sin(a + 0.45)]]
    s += line(cx, cy, x - 5 * Math.cos(a), y - 5 * Math.sin(a), S.ink, 1.75) + pth(poly(head) + 'Z', `fill="${S.ink}"`)
  })
  ;[104, 54, 32, 20, 13].forEach((h, i) => (s += bar(210 + i * 18, B - h, 13, h, S.fill(0), 3, 'up')))
  s += line(204, B, R, B, S.axis, 1.5)
  return s
}

charts.doseresponse = (S) => {
  let s = frame(S, 3)
  const f = (x, mid) => B - 8 - 116 / (1 + Math.exp((mid - x) / 20))
  ;[[128, 0], [196, 3]].forEach(([mid, g]) => {
    s += pth(poly(Array.from({ length: 69 }, (_, i) => [L + i * 4, f(L + i * 4, mid)])), S.stroke(g))
    ;[-9, 7, -5, 6, -7, 4, -3].forEach((o, i) => {
      const x = L + 18 + i * 39 + g * 3
      const y = clamp(f(x, mid) + o, T + 8, B - 8)
      s += line(x, y - 8, x, y + 8, S.line(g), 1.75) + circle(x, y, 4, S.dot(g))
    })
    s += dash(mid, f(mid, mid), mid, B, S.line(g))
  })
  return s
}

charts.manhattan = (S) => {
  const r = rng(33)
  let s = frame(S, 0)
  let x0 = L + 6
  ;[52, 46, 40, 36, 30, 26, 20, 12].forEach((w, j) => {
    for (let i = 0; i < w; i++) {
      const peak = j === 2 && i < 9
      const v = peak ? 64 + r() * 54 : -Math.log(r() || 1e-6) * 15
      s += circle(x0 + r() * (w - 4), B - 6 - Math.min(v, 122), 2.6, S.dot(v > 80 ? 3 : j % 2 ? 2 : 0))
    }
    x0 += w + 1
  })
  s += dash(L, B - 86, R, B - 86, S.line(3))
  return s
}

// A schematic tile map (not real geography): one color per region, with record points on top
charts.choroplethmap = (S) => {
  const r = rng(17)
  const size = 17
  let s = ''
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      if ((row === 0 && (col < 1 || col > 4)) || (row === 4 && (col < 2 || col > 5)) || (row === 1 && col === 6)) continue
      const cx = 66 + col * 29.5 + (row % 2) * 14.7
      const cy = 28 + row * 26
      const hex = Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI / 6 + (i * Math.PI) / 3
        return [cx + size * Math.cos(a), cy + size * Math.sin(a)]
      })
      const k = clamp(1 - Math.hypot(col - 3, row - 2) / 4 + gauss(r) * 0.1, 0, 1)
      s += pth(poly(hex) + 'Z', `${S.tint(0, k)} stroke="#fff" stroke-width="1.5"`)
    }
  }
  for (let i = 0; i < 18; i++) s += circle(CX + gauss(r) * 38, CY + gauss(r) * 24, 3.6, S.dot(3))
  return s
}

// Thumbnails drawn ahead of their charts: move each entry to FILES (as '<id>/<id>_thumb.svg')
// when the chart exists.
const PLANNED = ['choroplethmap']

charts.correlation = (S) => {
  const m = [
    [1, 0.8, 0.45, -0.3, -0.7],
    [0.8, 1, 0.3, -0.5, -0.4],
    [0.45, 0.3, 1, 0.2, -0.25],
    [-0.3, -0.5, 0.2, 1, 0.6],
    [-0.7, -0.4, -0.25, 0.6, 1],
  ]
  const color = d3.scaleLinear([-1, 0, 1], [S.hue(3), '#F1F3F5', S.hue(0)])
  let s = ''
  m.forEach((row, j) => row.forEach((v, i) => (s += rect(CX - 70 + i * 28, CY - 70 + j * 28, 26, 26, `fill="${color(v)}"`, 3))))
  return s
}

charts.scattermatrix = (S) => {
  const r = rng(31)
  let s = ''
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3; i++) {
      const x = 52 + i * 74
      const y = 8 + j * 50
      s += rect(x, y, 68, 44, `fill="none" stroke="${S.grid}" stroke-width="1.5"`, 3)
      if (i === j) {
        ;[8, 18, 32, 26, 14, 6].forEach((h, k) => (s += bar(x + 5 + k * 10, y + 42 - h, 8.5, h, S.fill(2, { sep: false }), 2, 'up')))
        continue
      }
      const slope = (i + j) % 2 ? 1 : -0.8
      for (let k = 0; k < 14; k++) {
        const u = r()
        const v = clamp(0.5 + slope * (u - 0.5) + gauss(r) * 0.12, 0.04, 0.96)
        s += circle(x + 5 + u * 58, y + 40 - v * 36, 2.6, S.dot(k % 2 ? 0 : 3))
      }
    }
  }
  return s
}

charts.diversity = (S) => {
  let s = frame(S, 3)
  ;[[112, 0.9, 62, 0], [90, 0.6, 38, 3], [66, 1.4, 22, 1]].forEach(([top, k, low, g]) => {
    const pts = Array.from({ length: 41 }, (_, i) => [L + (i / 40) * (R - L), B - low - (top - low) * Math.exp((-i / 40) * 3 * k)])
    s += pth(poly(pts), S.stroke(g))
    ;[0, 13, 27].forEach((i) => (s += circle(pts[i][0], pts[i][1], 4, S.dot(g))))
  })
  return s
}

charts.activity = (S) => {
  const bump = (h, mu, k) => Math.exp(k * (Math.cos(((h - mu) / 24) * 2 * Math.PI) - 1))
  const curve = (f) => Array.from({ length: 49 }, (_, i) => [L + (i / 48) * (R - L), B - f(i / 2)])
  const a = curve((h) => 6 + 100 * bump(h, 6, 9) + 62 * bump(h, 18, 11))
  const b = curve((h) => 6 + 96 * bump(h, 22, 3.5))
  let s = rect(L, T, 68, B - T, `fill="${S.muted}" fill-opacity="0.28"`, 0) + rect(R - 68, T, 68, B - T, `fill="${S.muted}" fill-opacity="0.28"`, 0)
  s += frame(S, 0)
  ;[[a, 0], [b, 3]].forEach(([pts, g]) => {
    s += pth(poly([...pts, [R, B], [L, B]]) + 'Z', `fill="${S.hue(g)}" fill-opacity="0.2"`) + pth(poly(pts), S.stroke(g))
  })
  return s
}

charts.rose = (S) => {
  let s = ''
  ;[24, 44, 66].forEach((r) => (s += circle(CX, CY, r, `fill="none" stroke="${S.grid}" stroke-width="1.5"`)))
  const arc = d3.arc()
  ;[[20, 10], [34, 18], [58, 34], [66, 40], [44, 24], [26, 12], [16, 8], [14, 6], [18, 10], [24, 12], [30, 16], [22, 10]].forEach(([r, inner], i) => {
    const angles = { startAngle: ((i * 30 + 1.5) * Math.PI) / 180, endAngle: ((i * 30 + 28.5) * Math.PI) / 180 }
    s += tr(CX, CY, pth(arc({ innerRadius: 0, outerRadius: inner, ...angles }), S.solid(0)) + pth(arc({ innerRadius: inner, outerRadius: r, ...angles }), S.solid(1)))
  })
  s += line(CX, CY, CX + 40, CY - 4, S.line(3), 3.5) + pth(`M${CX + 50} ${CY - 5}L${CX + 38} ${CY - 10}L${CX + 39} ${CY + 2}Z`, `fill="${S.line(3)}"`)
  return s
}

charts.climograph = (S) => {
  const rain = [22, 30, 62, 96, 84, 40, 24, 20, 46, 104, 88, 44]
  const temp = [70, 72, 74, 70, 66, 62, 60, 62, 66, 68, 68, 70]
  const x = (i) => L + ((i + 0.5) * (R - L)) / 12
  let s = frame(S, 3)
  rain.forEach((h, i) => (s += bar(x(i) - 7, B - h, 14, h, S.fill(0), 3, 'up')))
  s += pth(poly(temp.map((v, i) => [x(i), B - v])), S.stroke(3))
  temp.forEach((v, i) => (s += circle(x(i), B - v, 3.5, S.dot(3))))
  return s
}

charts.pyramid = (S) => {
  let s = line(CX, T, CX, B, S.axis, 1)
  const left = [22, 40, 58, 78, 96, 108, 118]
  const right = [20, 36, 56, 80, 92, 112, 122]
  left.forEach((w, i) => {
    const y = T + 2 + i * 18
    s += bar(CX - 4 - w, y, w, 15, S.fill(0), 3, 'left') + bar(CX + 4, y, right[i], 15, S.fill(3), 3, 'right')
  })
  return s
}

charts.funnel = (S) => {
  const r = rng(113)
  let s = line(L, B, R, B, S.axis, 1.5) + line(L, T, L, B, S.axis, 1.5)
  s += pth(`M${CX} ${T + 4}L${CX - 104} ${B - 6}H${CX + 104}Z`, `fill="${S.hue(2)}" fill-opacity="0.25"`)
  s += line(CX, T + 4, CX - 104, B - 6, S.axis, 1.75) + line(CX, T + 4, CX + 104, B - 6, S.axis, 1.75)
  s += dash(CX, T + 4, CX, B - 6, S.ink)
  for (let i = 0; i < 24; i++) {
    const depth = 0.08 + 0.88 * Math.sqrt(r())
    s += circle(CX + gauss(r) * depth * 50, T + 4 + depth * 112, 4.2, S.dot(0))
  }
  return s
}

charts.subpies = (S) => {
  const arc = d3.arc()
  const pie = (cx, cy, r, values, tint) => {
    let s = ''
    d3.pie().sort(null)(values).forEach((p, i) => {
      s += tr(cx, cy, pth(arc({ innerRadius: 0, outerRadius: r, startAngle: p.startAngle, endAngle: p.endAngle }), tint(i)))
    })
    return s
  }
  let s = pth(`M${CX} 56V68M52 68H268M52 68V84M${CX} 68V84M268 68V84`, `fill="none" stroke="${S.axis}" stroke-width="2.5"`)
  s += pie(CX, 32, 26, [40, 25, 20, 15], (i) => S.solid(i))
  ;[[52, [55, 25, 20], 0, 22], [CX, [30, 22, 10], 1, 19], [268, [26, 12], 3, 16]].forEach(([x, values, g, r]) => {
    s += rect(x - 30, 84, 60, 12, S.tint(g, 0.35), 6)
    s += pie(x, 124, r, values, (i) => S.tint(g, 1 - i * 0.32))
  })
  return s
}

charts.confusion = (S) => {
  const side = 38
  const x0 = CX - 1.5 * side - 26
  const y0 = CY - 1.5 * side
  const share = [[0.9, 0.06, 0.04], [0.12, 0.78, 0.1], [0.05, 0.15, 0.8]]
  let s = ''
  share.forEach((row, i) => row.forEach((v, j) => (s += rect(x0 + j * side, y0 + i * side, side - 3, side - 3, S.tint(0, 0.1 + 0.9 * v), 3))))
  // the recall of every class, as bars beside the rows
  share.forEach((row, i) => (s += rect(x0 + 3 * side + 10, y0 + i * side + 8, 18 + row[i] * 56, side - 19, S.solid(3), 2)))
  return s
}

charts.maplot = (S) => {
  const r = rng(12)
  let s = frame(S, 3)
  s += line(L, 80, R, 80, S.axis, 1.5) + dash(L, 50, R, 50, S.axis) + dash(L, 110, R, 110, S.axis)
  for (let i = 0; i < 110; i++) {
    const x = L + 6 + r() * (R - L - 12)
    // the spread of the change is larger where the average is low
    const spread = 34 - ((x - L) / (R - L)) * 18
    const y = clamp(80 + gauss(r) * spread * 0.55, 18, 142)
    const g = Math.abs(y - 80) > 30 ? (y < 80 ? 3 : 0) : 2
    s += circle(x, y, 3.2, S.dot(g))
  }
  return s
}

charts.raincloud = (S) => {
  const r = rng(21)
  let s = frame(S, 0)
  ;[[0, 0, 0.0], [1, 3, 0.5], [2, 2, 1.0]].forEach(([k, g, shift]) => {
    const base = 52 + k * 44 - 8
    const mid = 120 + shift * 50 - 20
    const bump = Array.from({ length: 41 }, (_, i) => {
      const x = L + 20 + (i / 40) * (R - L - 40)
      return [x, base - 30 * Math.exp(-(((x - mid) / 44) ** 2) / 2) - 1]
    })
    s += pth(poly([[L + 20, base], ...bump, [R - 20, base]]) + 'Z', `fill="${S.hue(g)}" fill-opacity="0.55"`)
    s += rect(mid - 20, base + 4, 40, 8, `fill="#fff" fill-opacity="0.9" stroke="${S.ink}" stroke-width="1.5"`, 0) + line(mid, base + 4, mid, base + 12, S.ink, 2.5)
    for (let i = 0; i < 18; i++) s += circle(mid + gauss(r) * 34, base + 17 + r() * 8, 2.1, S.dot(g))
  })
  return s
}

charts.dumbbell = (S) => {
  let s = frame(S, 3)
  ;[[40, 150], [88, 214], [30, 112], [120, 236], [66, 178]].forEach(([a, b], i) => {
    const y = 24 + i * 28
    s += line(L + a, y, L + b, y, S.axis, 3) + circle(L + a, y, 7, S.dot(0)) + circle(L + b, y, 7, S.dot(3))
  })
  return s
}

const FILES = {
  raincloud: 'raincloud/raincloud_thumb.svg',
  dumbbell: 'dumbbell/dumbbell_thumb.svg',
  maplot: 'maplot/maplot_thumb.svg',
  confusion: 'confusion/confusion_thumb.svg',
  subpies: 'subpies/subpies_thumb.svg',
  pyramid: 'pyramid/pyramid_thumb.svg',
  funnel: 'funnel/funnel_thumb.svg',
  correlation: 'correlation/correlation_thumb.svg',
  scattermatrix: 'scattermatrix/scattermatrix_thumb.svg',
  diversity: 'diversity/diversity_thumb.svg',
  activity: 'activity/activity_thumb.svg',
  rose: 'rose/rose_thumb.svg',
  climograph: 'climograph/climograph_thumb.svg',
  manhattan: 'manhattan/manhattan_thumb.svg',
  kaplanmeier: 'kaplanmeier/kaplanmeier_thumb.svg',
  biplot: 'biplot/biplot_thumb.svg',
  doseresponse: 'doseresponse/doseresponse_thumb.svg',
  volcano: 'volcano/volcano_thumb.svg',
  blandaltman: 'blandaltman/blandaltman_thumb.svg',
  qqplot: 'qqplot/qqplot_thumb.svg',
  roccurve: 'roccurve/roccurve_thumb.svg',
  alluvialdiagram: 'alluvialdiagram/alluvialdiagram_thumb.svg',
  arcdiagram: 'arcdiagram/arcdiagram_thumb.svg',
  barchart: 'barchart/barchart_thumb.svg',
  barchartmultiset: 'barchartmultiset/barchartmultiset_thumb.svg',
  barchartstacked: 'barchartstacked/barchartstacked_thumb.svg',
  beeswarm: 'beeswarm/beeswarm_thumb.svg',
  boxplot: 'boxplot/boxplot_thumb.svg',
  bubblechart: 'bubblechart/bubblechart_thumb.svg',
  bumpchart: 'bumpchart/bumpchart_thumb.svg',
  chorddiagram: 'chorddiagram/chorddiagram_thumb.svg',
  circlepacking: 'circlepacking/circlepacking_thumb.svg',
  circularDendrogram: 'circularDendrogram/circulardendrogram_thumb.svg',
  contourPlot: 'contourPlot/contourPlot_thumb.svg',
  clustermap: 'clustermap/clustermap_thumb.svg',
  convexHull: 'convexHull/convexHull_thumb.svg',
  dendrogram: 'dendrogram/dendrogram_thumb.svg',
  ganttChart: 'ganttChart/ganttChart_thumb.svg',
  hexagonalBinning: 'hexagonalBinning/hexagonalBinning_thumb.svg',
  histogram: 'histogram/histogram_thumb.svg',
  horizongraph: 'horizongraph/horizongraph_thumb.svg',
  linechart: 'linechart/linechart_thumb.svg',
  matrixplot: 'matrixplot/heatmap_thumb.svg',
  meanerror: 'meanerror/meanerror_thumb.svg',
  // Not in rawgraphs-charts: the calendar heatmap comes from its own package, so its thumbnail
  // is applied through an override in rawgraphs-app/src/charts.js.
  calendarHeatmap: '../../rawgraphs-app/src/biochartist/calendarheatmap_thumb.svg',
  parallelcoordinates: 'parallelcoordinates/parallelcoordinates_thumb.svg',
  piechart: 'piechart/piechart_thumb.svg',
  radarchart: 'radarchart/radarchart_thumb.svg',
  radialbarchart: 'radialbarchart/radialbarchart_thumb.svg',
  rankabundance: 'rankabundance/rankabundance_thumb.svg',
  ordination: 'ordination/ordination_thumb.svg',
  forestplot: 'forestplot/forestplot_thumb.svg',
  rarefaction: 'rarefaction/rarefaction_thumb.svg',
  ridgeline: 'ridgeline/ridgeline_thumb.svg',
  regression: 'regression/regression_thumb.svg',
  sankeydiagram: 'sankeydiagram/sankeydiagram_thumb.svg',
  slopechart: 'slopechart/slopechart_thumb.svg',
  streamgraph: 'streamgraph/streamgraph_thumb.svg',
  sunburst: 'sunburst/sunburst_thumb.svg',
  treemap: 'treemap/treemap_thumb.svg',
  upset: 'upset/upset_thumb.svg',
  venn: 'venn/venn_thumb.svg',
  violinplot: 'violinplot/violinplot_thumb.svg',
  voronoidiagram: 'voronoidiagram/voronoidiagram_thumb.svg',
  voronoitreemap: 'voronoitreemap/voronoitreemap_thumb.svg',
}

const roundPaths = (svg) =>
  svg.replace(/ d="([^"]*)"/g, (_, d) => ' d="' + d.replace(/-?\d+\.\d+/g, (m) => String(+Number(m).toFixed(1))) + '"')

export function render(style, id) {
  const body = charts[id](style)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${
    style.defs ? `<defs>${style.defs}</defs>` : ''
  }${style.bg}${body}</svg>\n`
  return roundPaths(svg)
}

const styles = { A, B: Bs, C, S: Sb }
const arg = process.argv.indexOf('--apply')

if (process.argv.includes('--planned')) {
  const dir = path.join(HERE, 'planned')
  fs.mkdirSync(dir, { recursive: true })
  for (const id of PLANNED) fs.writeFileSync(path.join(dir, `${id}_thumb.svg`), render(Sb, id))
  console.log(`Wrote ${PLANNED.length} planned thumbnails to ${dir}`)
} else if (arg > -1) {
  const key = process.argv[arg + 1]
  if (!styles[key]) throw new Error('--apply A|B|C|S')
  // --only <id>: touch a single thumbnail (a new chart) and leave the others as they are
  const only = process.argv.indexOf('--only')
  const ids = only > -1 ? [process.argv[only + 1]] : Object.keys(FILES)
  for (const id of ids) {
    if (!FILES[id]) throw new Error(`--only: unknown chart ${id}`)
    const dest = path.join(ROOT, 'src', FILES[id])
    fs.writeFileSync(dest, render(styles[key], id))
  }
  console.log(`Applied style ${key} to ${ids.length} thumbnails`)
} else {
  for (const key of Object.keys(styles)) {
    fs.mkdirSync(path.join(OUT, key), { recursive: true })
    for (const id of Object.keys(FILES)) fs.writeFileSync(path.join(OUT, key, path.basename(FILES[id])), render(styles[key], id))
  }
  const cards = Object.keys(FILES)
    .map((id) => {
      const f = path.basename(FILES[id])
      return `<section><h3>${id}</h3><div class="row"><div class="a"><img src="A/${f}"></div><div><img src="B/${f}"></div><div class="c"><img src="C/${f}"></div><div><img src="S/${f}"></div></div></section>`
    })
    .join('\n')
  fs.writeFileSync(
    path.join(OUT, 'index.html'),
    `<!doctype html><meta charset="utf-8"><title>Miniaturas</title><style>body{margin:0;padding:20px;font:13px system-ui;background:#f1f5f9;color:#334155}
h1{font-size:18px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(900px,1fr));gap:14px}
section{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px}h3{margin:0 0 8px;font-size:13px}
.row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.row img{width:100%;display:block}.a{background:linear-gradient(180deg,#f4f8fb,#fff)}</style>
<h1>Miniaturas — A (contorno) · B (sólido) · C (journal) · S (sobrio)</h1><main>${cards}</main>`
  )
  console.log('Wrote', OUT)
}
