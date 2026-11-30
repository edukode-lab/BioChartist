// Decorative background of the home band, one drawing per theme (see
// biochartist/homeThemes.js). Everything is aria-hidden and sits under the title.
import React from 'react'
import S from './ui.module.scss'

const W = 1440
const H = 372

const svgProps = {
  className: S.heroSvg,
  viewBox: `0 0 ${W} ${H}`,
  preserveAspectRatio: 'xMidYMid slice',
  'aria-hidden': 'true',
  focusable: 'false',
}

// small deterministic generator: the drawing is the same on every visit
const rng = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// ---------------------------------------------------------------- waves
const WAVES = [
  { d: 'M0,245 C200,220 300,172 460,222 S640,322 720,330 S1000,312 1100,232 S1340,160 1440,200', fill: 'rgba(129,140,248,.16)', stroke: 'rgba(165,180,252,.85)' },
  { d: 'M0,288 C180,272 320,236 480,266 S650,344 740,348 S1020,336 1130,274 S1340,226 1440,246', fill: 'rgba(52,211,153,.16)', stroke: 'rgba(110,231,183,.85)' },
  { d: 'M0,330 C220,318 380,298 520,318 S700,366 760,368 S1060,360 1160,326 S1340,306 1440,316', fill: 'rgba(251,191,36,.14)', stroke: 'rgba(252,211,77,.85)' },
]
const WAVE_DOTS = [
  [86, 76, 8, '#818CF8'], [150, 132, 5, '#34D399'], [228, 62, 10, '#FBBF24'], [288, 118, 6, '#FB7185'],
  [1196, 70, 10, '#22D3EE'], [1262, 126, 6, '#818CF8'], [1330, 64, 9, '#34D399'], [1386, 118, 5, '#FBBF24'],
]
function Waves() {
  return (
    <svg {...svgProps}>
      {WAVES.map((w) => (
        <g key={w.d}>
          <path d={`${w.d} L${W},${H} L0,${H} Z`} fill={w.fill} />
          <path d={w.d} fill="none" stroke={w.stroke} strokeWidth="2" />
        </g>
      ))}
      <g stroke="#fff" strokeWidth="1.75" fillOpacity=".85">
        {WAVE_DOTS.map(([x, y, r, c]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={c} />
        ))}
      </g>
    </svg>
  )
}

// ---------------------------------------------------------------- grid (graph paper)
const GRID_CURVES = [
  { d: 'M0,300 C160,250 280,150 440,190 S700,300 900,230 S1250,120 1440,170', fill: 'rgba(79,70,229,.10)', stroke: 'rgba(79,70,229,.55)' },
  { d: 'M0,340 C200,300 320,260 520,290 S900,340 1100,290 S1350,230 1440,250', fill: 'rgba(16,185,129,.10)', stroke: 'rgba(16,185,129,.55)' },
]
const GRID_DOTS = [
  [90, 86, 9, '79,70,229'], [160, 140, 6, '16,185,129'], [222, 64, 12, '245,158,11'],
  [1230, 70, 10, '244,63,94'], [1330, 130, 7, '6,182,212'], [1380, 58, 12, '79,70,229'],
]
function Grid() {
  return (
    <>
      <div className={S.heroPaper} />
      <svg {...svgProps}>
        {GRID_CURVES.map((c) => (
          <g key={c.d}>
            <path d={`${c.d} L${W},${H} L0,${H} Z`} fill={c.fill} />
            <path d={c.d} fill="none" stroke={c.stroke} strokeWidth="2" />
          </g>
        ))}
        <g strokeWidth="1.75">
          {GRID_DOTS.map(([x, y, r, c]) => (
            <circle key={x} cx={x} cy={y} r={r} fill={`rgba(${c},.16)`} stroke={`rgba(${c},.6)`} />
          ))}
        </g>
      </svg>
    </>
  )
}

// ---------------------------------------------------------------- aurora (pure CSS)
const Aurora = () => (
  <>
    <div className={S.heroDots} />
    <div className={S.heroFade} />
  </>
)

// ---------------------------------------------------------------- contour (topographic map)
const blobPath = (cx, cy, r, phase) => {
  const pts = []
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const k = 1 + 0.14 * Math.sin(3 * a + phase) + 0.07 * Math.sin(5 * a + 2 * phase) + 0.04 * Math.sin(8 * a + 3 * phase)
    pts.push(`${(cx + Math.cos(a) * r * k).toFixed(1)},${(cy + Math.sin(a) * r * 0.78 * k).toFixed(1)}`)
  }
  return `M${pts.join('L')}Z`
}
const CONTOUR_HILLS = [
  { cx: 150, cy: 250, rings: 9, step: 30, phase: 0.6 },
  { cx: 1290, cy: 110, rings: 9, step: 30, phase: 2.1 },
  { cx: 760, cy: 470, rings: 6, step: 34, phase: 4 },
]
let contourPaths
function Contour() {
  if (!contourPaths) {
    contourPaths = []
    CONTOUR_HILLS.forEach((h, hi) => {
      for (let i = 1; i <= h.rings; i++) {
        contourPaths.push({ key: `${hi}-${i}`, d: blobPath(h.cx, h.cy, 14 + i * h.step, h.phase + i * 0.06), index: i % 4 === 0 })
      }
    })
  }
  return (
    <svg {...svgProps}>
      {contourPaths.map((p) => (
        <path key={p.key} d={p.d} fill="none" stroke={p.index ? 'rgba(15,118,110,.55)' : 'rgba(15,118,110,.25)'} strokeWidth={p.index ? 1.8 : 1.1} />
      ))}
    </svg>
  )
}

// ---------------------------------------------------------------- network (constellation)
const NODE_COLORS = ['#818CF8', '#34D399', '#FBBF24', '#FB7185', '#22D3EE']
let networkGeom
const buildNetwork = () => {
  const rand = rng(7)
  const nodes = []
  let guard = 0
  while (nodes.length < 78 && guard++ < 2000) {
    const x = rand() * W
    const y = rand() * H
    // keep the middle clear: the title lives there
    if (Math.abs(x - W / 2) < 330 && y > 30 && y < 270) continue
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 46)) continue
    nodes.push({ x, y, r: 2 + rand() * 4, c: NODE_COLORS[Math.floor(rand() * NODE_COLORS.length)] })
  }
  const edges = []
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
      .filter((o) => o.j > i && o.d < 150)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach((o) => edges.push([a, nodes[o.j]]))
  })
  return { nodes, edges }
}
function Network() {
  if (!networkGeom) networkGeom = buildNetwork()
  const { nodes, edges } = networkGeom
  return (
    <svg {...svgProps}>
      <g stroke="rgba(165,180,252,.28)" strokeWidth="1">
        {edges.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ))}
      </g>
      <g strokeWidth="1.5" stroke="rgba(255,255,255,.75)">
        {nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={n.c} fillOpacity=".8" />
        ))}
      </g>
    </svg>
  )
}

// ---------------------------------------------------------------- mosaic (heat map)
let mosaicCells
function Mosaic() {
  if (!mosaicCells) {
    const rand = rng(21)
    mosaicCells = []
    const size = 28
    const pitch = 36
    for (let r = 0; r * pitch < H; r++) {
      for (let c = 0; c * pitch < W; c++) {
        const wave = 0.5 + 0.5 * Math.sin(c * 0.33 + r * 0.55)
        const a = 0.04 + 0.26 * wave * (0.4 + 0.6 * rand())
        mosaicCells.push({ x: c * pitch + 4, y: r * pitch + 4, size, a, warm: rand() > 0.96 })
      }
    }
  }
  return (
    <svg {...svgProps} className={`${S.heroSvg} ${S.heroMosaic}`}>
      {mosaicCells.map((m, i) => (
        <rect key={i} x={m.x} y={m.y} width={m.size} height={m.size} rx="7" fill={m.warm ? `rgba(253,230,138,${m.a + 0.25})` : `rgba(255,255,255,${m.a})`} />
      ))}
    </svg>
  )
}

const DRAWINGS = { waves: Waves, grid: Grid, aurora: Aurora, contour: Contour, network: Network, mosaic: Mosaic }

export default function HeroBackdrop({ theme }) {
  const Drawing = DRAWINGS[theme] || Waves
  return (
    <div className={S.heroBg} aria-hidden="true">
      <Drawing />
    </div>
  )
}
