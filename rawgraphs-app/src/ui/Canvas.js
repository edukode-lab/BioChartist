import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import { renderChart } from '../biochartist/render'
import { missingDimensions } from '../biochartist/autoMap'
import { dimensionName } from '../biochartist/dimensionHelp'
import { applyOffsets, itemKeys, resetLabel, setOffset, startDrag } from '../biochartist/labelDrag'
import { ALIGN_MODES, alignKeys, allKeys, freeKeys, hiddenKeys, hideKeys, keepLocked, layerKeys, lockKeys, looksOf, rectsOf, rotateKeys, showHidden, styleKeys, startGroupDrag, startMarquee, unlockKeys } from '../biochartist/selection'
import { findAxes } from '../biochartist/axesStyle'
import { candidateRows, labelText, rowsOfPoints } from '../biochartist/pointRows'
import { usePointCardEnabled } from '../biochartist/pointCardFlag'
import PointCard from './PointCard'
import { addAnnotation, ANN_TOOLS, annotationHandles, annotationKey, annotationSegments, constrainDrag, isAnnotationKey, nearestAnnotation, newAnnotation, pinnedPoints, refreshAnnotationNode, removeAnnotations, resizeAnnotation, resizeText, setAnnotationText, unpinPoints } from '../biochartist/annotations'
import { colorMatrixValues, CVD_MATRICES, pickCategory } from '../biochartist/figurePick'

// The chart is drawn at its real size and scaled down with a CSS transform to
// fit the pane, so the exported SVG is never touched.
const PAPER_PAD = 12
const HELP_ROWS = 19 // rows of the shortcuts panel (canvas.help.1 ...), a row starting with # is a heading
// the point the overlays placed inside the paper are measured from: its padding box, so not its border
const originOf = (p) => {
  const r = p.getBoundingClientRect()
  return { left: r.left + p.clientLeft, top: r.top + p.clientTop }
}
const STEPS = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6]
const nextStep = (scale, dir) =>
  dir > 0 ? STEPS.find((z) => z > scale * 1.01) || STEPS[STEPS.length - 1] : [...STEPS].reverse().find((z) => z < scale / 1.01) || STEPS[0]

// one cell of the alignment grid: dotted grey lines on its top and left edges
const gridTile = (size) => {
  const line = 'stroke="#9aa3af" stroke-opacity="0.7" stroke-width="1" stroke-dasharray="1.5 3"'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><line x1="0.5" y1="0" x2="0.5" y2="${size}" ${line}/><line x1="0" y1="0.5" x2="${size}" y2="0.5" ${line}/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

// Icons of the buttons: one outline style (24 grid, 1.75 stroke, round ends) so they read as a set
const ICONS = {
  left: 'M4 4v16 M8 6h12v4H8z M8 14h7v4H8z',
  centerX: 'M12 3v18 M5 6h14v4H5z M7 14h10v4H7z',
  right: 'M20 4v16 M4 6h12v4H4z M9 14h7v4H9z',
  top: 'M4 4h16 M6 8h4v12H6z M14 8h4v7h-4z',
  middle: 'M3 12h18 M6 5h4v14H6z M14 7h4v10h-4z',
  bottom: 'M4 20h16 M6 4h4v12H6z M14 9h4v7h-4z',
  distributeX: 'M4 4v16 M20 4v16 M9 7h6v10H9z',
  distributeY: 'M4 4h16 M4 20h16 M7 9h10v6H7z',
  align: 'M4 4v16 M8 6h12v4H8z M8 14h7v4H8z',
  group: 'M10 14H4V4h10v6 M10 10h10v10H10z',
  ungroup: 'M4 4h7v7H4z M13 13h7v7h-7z',
  lock: 'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
  unlock: 'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z M8 11V7a4 4 0 0 1 7.5-1.9 M12 15v2',
  turnLeft: 'M15 4.55a8 8 0 0 0 -6 14.9m0 -4.45v5h-5 M18.37 7.16v.01 M13 19.94v.01 M16.84 18.37v.01 M19.37 15.1v.01 M19.94 11v.01',
  turnRight: 'M9 4.55a8 8 0 0 1 6 14.9m0 -4.45v5h5 M5.63 7.16v.01 M11 19.94v.01 M7.16 18.37v.01 M4.63 15.1v.01 M4.06 11v.01',
  clear: 'M19 20h-10.5l-4.21 -4.3a1 1 0 0 1 0 -1.41l10 -10a1 1 0 0 1 1.41 0l5 5a1 1 0 0 1 0 1.41l-9.2 9.3 M18 13.3l-6.3 -6.3',
  minus: 'M5 12h14',
  plus: 'M5 12h14 M12 5v14',
  toolText: 'M6 6h12 M12 6v13 M9.5 19h5',
  toolLine: 'M5 19L19 5',
  toolArrow: 'M5 19L19 5 M10 5h9v9',
  toolRect: 'M5 6h14v12H5z',
  reset: 'M4 4v5h5 M5.6 15a7 7 0 1 0 1.1 -7.4L4 9',
  help: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 17v.01 M12 13.5a1.5 1.5 0 0 1 1 -1.5a2.6 2.6 0 1 0 -3 -4',
  info: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M12 9h.01 M11 12h1v4h1',
  eyeOff: 'M10.585 10.587a2 2 0 0 0 2.829 2.828 M16.681 16.67a8.717 8.717 0 0 1 -4.681 1.33c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87 M3 3l18 18',
  eye: 'M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6',
  undo: 'M9 14l-4 -4l4 -4 M5 10h11a4 4 0 1 1 0 8h-1',
  redo: 'M15 14l4 -4l-4 -4 M19 10h-11a4 4 0 1 0 0 8h1',
  layers: 'M12 4l-8 4l8 4l8 -4l-8 -4 M4 12l8 4l8 -4 M4 16l8 4l8 -4',
  front: ['M9 9h11v11H9z M4 15V4h11v5 M4 15h5', 'M9 9h11v11H9z'],
  back: ['M4 4h11v5 M4 4v11h5 M9 9h11v11H9z', 'M4 4h11v5H9v6H4z'],
}
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {Array.isArray(ICONS[name]) ? (
      <>
        <path d={ICONS[name][0]} />
        <path d={ICONS[name][1]} fill="currentColor" fillOpacity="0.25" />
      </>
    ) : (
      <path d={ICONS[name]} />
    )}
  </svg>
)

// a button that opens a small list of actions under it
function MenuButton({ icon, label, disabled, open, onOpen, children }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className={`${S.toolBtn} ${S.toolBtnMenu}`}
        disabled={disabled}
        title={label}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onOpen}
      >
        <Icon name={icon} />
        <span aria-hidden="true" style={{ fontSize: 9 }}>▾</span>
      </button>
      {open && (
        <div
          role="menu"
          onPointerDown={(e) => e.stopPropagation()}
          style={{ position: 'absolute', top: '100%', right: 0, zIndex: 20, marginTop: 4, minWidth: 220, padding: 4, background: '#fff', border: '1px solid #cfd5dd', borderRadius: 6, boxShadow: '0 6px 20px rgba(0,0,0,0.15)' }}
        >
          {children}
        </div>
      )}
    </span>
  )
}
const MenuItem = ({ icon, label, disabled, onClick }) => (
  <button
    type="button"
    role="menuitem"
    disabled={disabled}
    onClick={onClick}
    style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '5px 8px', border: 0, background: 'transparent', textAlign: 'left', fontSize: 12, color: disabled ? '#9aa3af' : '#1f2937', cursor: disabled ? 'default' : 'pointer', borderRadius: 4 }}
    onMouseEnter={(e) => !disabled && (e.currentTarget.style.background = '#eef2f7')}
    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    onFocus={(e) => !disabled && (e.currentTarget.style.background = '#eef2f7')}
    onBlur={(e) => (e.currentTarget.style.background = 'transparent')}
  >
    <Icon name={icon} size={16} />
    {label}
  </button>
)

export const EDITOR_ICON = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
  </svg>
)

/**
 * @param {number[]} zoomLevels  fixed zooms offered next to "Fit" (1 = 100%)
 * @param {function} onOpenEditor  shows a button that opens the figure editor
 * @param {function} onPick  called with a panel category when a part of the figure is clicked
 * @param {function} onMoveLabels  called with the new style.labelOffsets after a text is dragged; enables dragging
 * @param {function} onRenameText  called with {orig, axis, text} when a text is edited on the canvas (double-click)
 * @param {function} onGroups  called with the new style.groups (lists of part keys that move together)
 * @param {boolean} fitUp  Fit may enlarge a small figure to fill the pane (the full-window editor)
 * @param {number} grid  step of the alignment grid in figure units (0 = none); screen only, never exported
 * @param {boolean} rotate  shows the turn controls for the selection (the figure editor)
 * @param {boolean} snap  a selection moved with the pointer sticks to the grid
 * @param {string} vision  colour-vision preview (figurePick CVD_MODES); screen only, never exported
 */
export function Canvas({ chart, data, mapping, visualOptions, style, onRendered, zoomLevels = [1], onOpenEditor, onPick, onMoveLabels, onRenameText, onGroups, onLock, onAnnotations, fitUp = false, vision = 'none', grid = 0, snap = false, rotate = false }) {
  const t = useT()
  const lang = useLang()
  const ref = useRef(null)
  const area = useRef(null)
  const [error, setError] = useState(null)
  const [svgSize, setSvgSize] = useState(null)
  const [box, setBox] = useState(null)
  const [zoom, setZoom] = useState('fit') // 'fit' or a fixed scale
  const [palette, setPalette] = useState(null)
  const missing = missingDimensions(chart, mapping)
  const paper = useRef(null)
  const skipPick = useRef(false) // a Shift + click only selects: the panel stays where it is
  const [selected, setSelected] = useState([])
  const lockedList = (style && style.locked) || [] // parts in place: they do not move, turn, hide or align
  const lockedKeys = (keys) => freeKeys(keys, lockedList)
  const [marquee, setMarquee] = useState(null) // screen rectangle while dragging
  const [marks, setMarks] = useState([]) // boxes around the selected parts, relative to the paper
  const [panning, setPanning] = useState(false)
  const [cardOn, setCardOn] = usePointCardEnabled() // the card of the selected data points: off until turned on
  const [points, setPoints] = useState([]) // the selected parts that are data points, with their rows: [{ key, index, ambiguous }]
  const [cardPos, setCardPos] = useState(null) // where the user dragged the card (screen pixels); null = it places itself
  const [autoPos, setAutoPos] = useState(null) // where it placed itself
  const cardRef = useRef(null)
  const [hot, setHot] = useState(null) // the point the pointer is over in the card's list
  const [hotBox, setHotBox] = useState(null)
  const [dots, setDots] = useState([]) // the ends of the selected lines and arrows, relative to the paper
  const [handles, setHandles] = useState(null) // the resize handles of the selected annotation, relative to the paper
  const [help, setHelp] = useState(false) // the shortcuts panel over the zoom pill
  const [helpPos, setHelpPos] = useState({ right: 0, bottom: 0, maxHeight: 400 })
  const pill = useRef(null)
  const [hover, setHover] = useState(null) // what the pointer is over: 'move' = a selected part, 'pick' = a line that can be picked
  const [tool, setTool] = useState(null) // the drawing tool in use: 'text' | 'line' | 'arrow' | 'rect'
  const [drawing, setDrawing] = useState(null) // the shape being drawn, in paper pixels
  const pendingEdit = useRef(null) // a text just added: it opens for writing once it is drawn
  const [menu, setMenu] = useState(null) // which toolbar menu is open: 'align' | 'group'
  const [editing, setEditing] = useState(null) // a text being written over the figure
  const [sheet, setSheet] = useState(null) // where the figure sits inside the paper (for the grid)
  const [whole, setWhole] = useState(null) // one box around a selection of too many parts to box one by one

  useEffect(() => {
    if (missing.length) {
      onRendered(null)
      return undefined
    }
    const id = setTimeout(() => {
      const node = ref.current
      if (!node) return
      const result = renderChart(node, { chart, data, mapping, visualOptions, style, lang })
      const svg = node.querySelector('svg')
      if (svg && !result.error) applyOffsets(svg, style && style.labelOffsets)
      let size = null
      if (svg) {
        const w = parseFloat(svg.getAttribute('width'))
        const h = parseFloat(svg.getAttribute('height'))
        if (w && h) {
          if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
          size = { w, h }
        }
      }
      setSvgSize(size)
      setError(result.error)
      setPalette(result.palette)
      onRendered(result.error ? null : result)
    }, 120)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, data, mapping, visualOptions, style, lang, missing.length])

  useEffect(() => {
    const el = area.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Ctrl + wheel zooms (a plain wheel scrolls); it needs a non-passive listener
  const scaleNow = useRef(1)
  useEffect(() => {
    const el = area.current
    if (!el) return undefined
    const onWheel = (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom(nextStep(scaleNow.current, e.deltaY < 0 ? 1 : -1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const hidden = missing.length || error
  const fit = zoom === 'fit'
  let scale = fit ? 1 : zoom
  if (fit && svgSize && box) {
    const pad = 2 * (PAPER_PAD + 20)
    // room kept for the tool bar (taller in the figure editor) and for the zoom pill over the lower corner
    const reserve = (rotate ? 68 : 30) + 34
    scale = Math.min(fitUp ? STEPS[STEPS.length - 1] : 1, (box.w - pad) / svgSize.w, (box.h - pad - reserve) / svgSize.h)
    scale = Math.max(0.1, scale)
  }

  scaleNow.current = scale
  const offsets = style && style.labelOffsets
  const svgNow = () => ref.current && ref.current.querySelector('svg')

  // boxes around the selected parts, measured again after every drawing
  useEffect(() => {
    const svg = svgNow()
    const p = paper.current
    if (!svg || !p) return setSheet(null)
    const a = svg.getBoundingClientRect()
    const o = originOf(p)
    setSheet({ left: a.left - o.left, top: a.top - o.top, width: a.width, height: a.height })
  }, [svgSize, scale, box]) // eslint-disable-line react-hooks/exhaustive-deps

  // the box of each selected part (a line or an arrow shows its two ends instead: its box would be its whole
  // diagonal). `keys` is for a selection that is not in the state yet, like the one a drag has just started.
  const MAX_BOXES = 150
  const measureMarks = (keys = selected, dragging = false) => {
    const svg = svgNow()
    const p = paper.current
    if (!svg || !p || !keys.length) {
      setMarks([])
      setDots([])
      setWhole(null)
      return
    }
    const o = originOf(p)
    const lines = new Set(((style && style.annotations) || []).filter((a) => a.type === 'line' || a.type === 'arrow').map(annotationKey))
    const boxes = rectsOf(svg, keys).map((r) => ({ key: r.key, left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height }))
    if (!boxes.length) {
      setMarks([])
      setDots([])
      setWhole(null)
      return
    }
    const l = Math.min(...boxes.map((b) => b.left))
    const tp = Math.min(...boxes.map((b) => b.top))
    const r = Math.max(...boxes.map((b) => b.left + b.width))
    const bt = Math.max(...boxes.map((b) => b.top + b.height))
    // one box around them all, only when there are too many parts to tell apart (never while a part is dragged,
    // or for a line or arrow, which show no box of their own)
    setWhole(boxes.length > MAX_BOXES ? { left: l - 4, top: tp - 4, width: r - l + 8, height: bt - tp + 8 } : null)
    const own = boxes.filter((b) => !lines.has(b.key))
    setMarks(boxes.length > MAX_BOXES ? [] : own)
    // the one annotation being edited shows real handles instead
    const ends = []
    keys
      .filter((k) => lines.has(k) && k !== annSel)
      .forEach((k) => {
        const a = ((style && style.annotations) || []).find((x) => annotationKey(x) === k)
        const node = nodeOf(k)
        if (!a || !node || node.getAttribute('display') === 'none' || !node.getScreenCTM()) return
        annotationHandles(a).forEach((h) => {
          const sp = screenPoint(svg, node, h)
          ends.push({ id: k + h.id, x: sp.x - o.left, y: sp.y - o.top })
        })
      })
    setDots(dragging || boxes.length > MAX_BOXES ? [] : ends)
  }
  useEffect(measureMarks, [selected, svgSize, scale]) // eslint-disable-line react-hooks/exhaustive-deps

  // the selected parts that are data points: their row of the table is found from the values they carry
  const measurePoints = () => {
    const svg = svgNow()
    const rows = data && data.dataset
    if (!cardOn || !svg || !selected.length || !rows || !onMoveLabels) return setPoints([])
    const byKey = new Map(Array.from(itemKeys(svg), ([n, k]) => [k, n]))
    const found = selected.map((k) => ({ key: k, datum: (byKey.get(k) || {}).__data__ })).filter((o) => o.datum && typeof o.datum === 'object' && !Array.isArray(o.datum))
    const match = rowsOfPoints(found.map((o) => o.datum), rows, mapping)
    return setPoints(found.map((o, i) => (match[i] ? { key: o.key, ...match[i] } : null)).filter(Boolean))
  }
  useEffect(measurePoints, [selected, svgSize, data, mapping, cardOn]) // eslint-disable-line react-hooks/exhaustive-deps
  // whether the chart draws any part that is a row of the table (a point, a bar of a row...): the data card only
  // works on those, so its button is off in charts made of sums, flows or densities
  const [cardFits, setCardFits] = useState(false)
  useEffect(() => {
    const svg = svgNow()
    const rows = data && data.dataset
    if (!svg || !rows) return setCardFits(false)
    let tried = 0
    for (const node of itemKeys(svg).keys()) {
      const d = node.__data__
      if (!d || typeof d !== 'object' || Array.isArray(d)) continue
      if (candidateRows(d, rows, mapping).length) return setCardFits(true)
      if (++tried >= 300) break
    }
    return setCardFits(false)
  }, [svgSize, data, mapping]) // eslint-disable-line react-hooks/exhaustive-deps
  const cardTitle = !cardFits ? t('canvas.cardNone') : cardOn ? t('canvas.cardOff') : t('canvas.cardOn')
  useEffect(() => {
    const node = hot && nodeOf(hot)
    const o = paper.current && originOf(paper.current)
    if (!node || !o) return setHotBox(null)
    const r = node.getBoundingClientRect()
    return setHotBox({ x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, size: Math.max(r.width, r.height) + 12 })
  }, [hot, svgSize, scale]) // eslint-disable-line react-hooks/exhaustive-deps
  // ---- the card floats over the canvas: it keeps clear of the selected points and the user can drag it elsewhere
  const clampCard = (left, top) => {
    const a = area.current.getBoundingClientRect()
    const el = cardRef.current
    const w = el ? el.offsetWidth : 270
    const h = el ? el.offsetHeight : 200
    return { left: Math.round(Math.min(Math.max(left, a.left + 4), a.right - w - 4)), top: Math.round(Math.min(Math.max(top, a.top + 4), a.bottom - h - 4)) }
  }
  const placeCard = () => {
    const a = area.current && area.current.getBoundingClientRect()
    const el = cardRef.current
    const svg = svgNow()
    if (!a || !el || !svg) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const topY = a.top + (rotate ? 112 : 40) // below the tool bar
    const corners = [
      clampCard(a.right - w - 12, topY),
      clampCard(a.left + 12, topY),
      clampCard(a.right - w - 12, a.bottom - h - 56), // clear of the zoom pill
      clampCard(a.left + 12, a.bottom - h - 12),
    ]
    const boxes = rectsOf(svg, selected)
    // how much of the selected parts (with a margin) a card put at `c` would cover
    const covered = (c) =>
      boxes.reduce((sum, r) => {
        const ox = Math.min(c.left + w, r.left + r.width + 14) - Math.max(c.left, r.left - 14)
        const oy = Math.min(c.top + h, r.top + r.height + 14) - Math.max(c.top, r.top - 14)
        return sum + (ox > 0 && oy > 0 ? ox * oy : 0)
      }, 0)
    // it stays where it is while it does not cover anything, so it does not jump about
    if (autoPos && covered(autoPos) === 0) return
    const best = corners.find((c) => covered(c) === 0) || corners.reduce((b, c) => (covered(c) < covered(b) ? c : b))
    if (!autoPos || best.left !== autoPos.left || best.top !== autoPos.top) setAutoPos(best)
  }
  useEffect(() => {
    if (cardOn && points.length && !cardPos) placeCard()
  }, [points, svgSize, scale, box, cardOn, cardPos]) // eslint-disable-line react-hooks/exhaustive-deps
  // a card the user placed stays inside the canvas when the canvas changes size
  useEffect(() => {
    if (cardPos && area.current) setCardPos((p) => clampCard(p.left, p.top))
  }, [box]) // eslint-disable-line react-hooks/exhaustive-deps
  const grabCard = (e) => {
    const el = cardRef.current
    if (e.button !== 0 || !el) return
    e.preventDefault()
    const r = el.getBoundingClientRect()
    const dx = e.clientX - r.left
    const dy = e.clientY - r.top
    const move = (ev) => setCardPos(clampCard(ev.clientX - dx, ev.clientY - dy))
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  }
  // pins a label for each point: a text with the chosen columns of its row, and a line to the point; the two move together
  const pinLabels = (items, columns) => {
    const svg = svgNow()
    const rows = data && data.dataset
    if (!svg || !rows || !onAnnotations) return
    const r = svg.getBoundingClientRect()
    const byKey = new Map(Array.from(itemKeys(svg), ([n, k]) => [k, n]))
    let list = (style && style.annotations) || []
    const joined = []
    items.forEach((it) => {
      const node = byKey.get(it.key)
      if (!node) return
      const b = node.getBoundingClientRect()
      const px = (b.left + b.width / 2 - r.left) / scale
      const py = (b.top + b.height / 2 - r.top) / scale
      const tx = px + 28
      const ty = py - 22
      const text = { ...newAnnotation(list, 'text', { x1: tx, y1: ty, text: labelText(rows[it.index], columns) }), size: 12, pin: it.key }
      list = addAnnotation(list, text)
      const line = { ...newAnnotation(list, 'line', { x1: px + 4, y1: py - 4, x2: tx - 3, y2: ty - 4 }), width: 1.2, pin: it.key }
      list = addAnnotation(list, line)
      joined.push([annotationKey(text), annotationKey(line)])
    })
    if (!joined.length) return
    onAnnotations(list)
    if (onGroups) onGroups([...((style && style.groups) || []), ...joined])
  }
  // removes the labels pinned to these points: their texts and lines, and with them their group, moves and locks
  const unpinLabels = (pointKeys) => {
    const list = (style && style.annotations) || []
    const next = unpinPoints(list, pointKeys)
    if ((next || []).length !== list.length) onAnnotations(next)
  }

  // ---- annotations: handles to resize them, and picking a thin line without hitting its few pixels
  const nodeOf = (key) => {
    const svg = svgNow()
    return svg ? svg.querySelector(`[data-ig-key="${key}"]`) : null
  }
  const screenPoint = (svg, node, p) => {
    const pt = svg.createSVGPoint()
    pt.x = p.x
    pt.y = p.y
    const q = pt.matrixTransform(node.getScreenCTM())
    return { x: q.x, y: q.y }
  }
  // the one annotation selected (and free to change): it shows handles instead of a box
  const annSel = onAnnotations && selected.length === 1 && isAnnotationKey(selected[0]) && !lockedList.includes(selected[0]) ? selected[0] : null
  const handlesFor = (a, node) => {
    let bbox = null
    if (a.type === 'text') {
      try {
        bbox = node.getBBox()
      } catch (err) {
        bbox = null
      }
    }
    const o = originOf(paper.current)
    const svg = svgNow()
    return annotationHandles(a, bbox).map((h) => {
      const s = screenPoint(svg, node, h)
      return { ...h, x: s.x - o.left, y: s.y - o.top }
    })
  }
  const measureHandles = (key = annSel) => {
    const a = key && ((style && style.annotations) || []).find((x) => annotationKey(x) === key)
    const node = a && nodeOf(key)
    if (!a || !node || !paper.current || !node.getScreenCTM()) return setHandles(null)
    return setHandles({ kind: a.type, items: handlesFor(a, node) })
  }
  useEffect(measureHandles, [annSel, svgSize, scale, style && style.annotations, style && style.labelOffsets]) // eslint-disable-line react-hooks/exhaustive-deps

  // a handle dragged: the figure follows the pointer at once, the change is saved when it is released
  const startHandle = (e, h) => {
    const svg = svgNow()
    const node = annSel && nodeOf(annSel)
    const list = (style && style.annotations) || []
    const a0 = list.find((x) => annotationKey(x) === annSel)
    if (!svg || !node || !a0) return
    e.stopPropagation()
    e.preventDefault()
    const inverse = node.getScreenCTM().inverse()
    const bbox0 = a0.type === 'text' ? node.getBBox() : null
    const toLocal = (ev) => {
      const pt = svg.createSVGPoint()
      pt.x = ev.clientX
      pt.y = ev.clientY
      const q = pt.matrixTransform(inverse)
      return { x: q.x, y: q.y }
    }
    let cur = a0
    const move = (ev) => {
      const p = toLocal(ev)
      cur = a0.type === 'text' ? resizeText(a0, bbox0, p) : resizeAnnotation(a0, h, p)
      refreshAnnotationNode(node, cur)
      setHandles({ kind: cur.type, items: handlesFor(cur, node) })
      measureMarks()
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
      if (cur !== a0) onAnnotations(list.map((x) => (annotationKey(x) === annSel ? cur : x)))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  }
  // the annotation whose line passes close to the pointer (8 screen pixels)
  const nearAnnotation = (cx, cy) => {
    const svg = svgNow()
    const list = style && style.annotations
    if (!svg || !list || !list.length) return null
    const entries = []
    list.forEach((a) => {
      const key = annotationKey(a)
      const node = nodeOf(key)
      const segments = annotationSegments(a)
      if (!node || !segments.length || node.getAttribute('display') === 'none' || !node.getScreenCTM()) return
      entries.push({ key, segments: segments.map(([p, q]) => [screenPoint(svg, node, p), screenPoint(svg, node, q)]) })
    })
    return nearestAnnotation(entries, { x: cx, y: cy }, 8)
  }
  // the cursor: "move" over a part that is selected (it can be dragged), a hand near a line that can be picked
  const onHover = (e) => {
    if (e.buttons) return
    let next = null
    const svg = svgNow()
    if (svg && !tool) {
      const node = e.target.closest && e.target.closest('text, rect, circle, ellipse, path, line, polygon, polyline')
      let key = null
      if (node && svg.contains(node)) key = node.getAttribute('data-ig-key') || itemKeys(svg).get(node)
      const near = !key && onAnnotations ? nearAnnotation(e.clientX, e.clientY) : null
      if (key || near) next = selected.includes(key || near) ? 'move' : near ? 'pick' : null
    }
    if (next !== hover) setHover(next)
  }
  // hides the selected parts (an annotation too); nothing is deleted, the Hidden group shows them again
  const hideSelected = () => {
    const free = lockedKeys(selected)
    if (!free.length || !onMoveLabels) return
    onMoveLabels(hideKeys(style && style.labelOffsets, free))
    setSelected([])
  }

  // the offsets after the last key press, before the state (and the redraw that follows) catches up
  const live = useRef(null)
  useEffect(() => {
    live.current = null
  }, [style && style.labelOffsets])

  // the shortcuts panel is fixed to the screen, over the pill, so no pane cuts it off
  const toggleHelp = () => {
    if (!help && pill.current) {
      const r = pill.current.getBoundingClientRect()
      setHelpPos({ right: Math.round(window.innerWidth - r.right), bottom: Math.round(window.innerHeight - r.top + 8), maxHeight: Math.max(160, Math.round(r.top - 8 - 70)) })
    }
    setHelp(!help)
  }
  // the shortcuts panel closes with a click elsewhere or Escape
  useEffect(() => {
    if (!help) return undefined
    const close = () => setHelp(false)
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      setHelp(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [help])
  // Escape puts the drawing tool away (in the capture phase, so the editor does not close with it)
  useEffect(() => {
    if (!tool) return undefined
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      setTool(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [tool])
  // a text just added opens for writing as soon as the figure has been drawn with it
  useEffect(() => {
    const key = pendingEdit.current
    const svg = svgNow()
    if (!key || !svg) return
    const node = svg.querySelector(`[data-ig-key="${key}"]`)
    if (node) {
      pendingEdit.current = null
      startEdit(node)
    }
  }, [svgSize]) // eslint-disable-line react-hooks/exhaustive-deps

  // Ctrl + A selects every visible part of the figure (only in the figure editor)
  useEffect(() => {
    if (!rotate || !onMoveLabels) return undefined
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || (e.key !== 'a' && e.key !== 'A')) return
      const el = e.target
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      const svg = svgNow()
      if (!svg) return
      e.preventDefault()
      setSelected(expand(allKeys(svg)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rotate, onMoveLabels, svgSize]) // eslint-disable-line react-hooks/exhaustive-deps

  // Delete hides the selected parts, Escape drops the selection
  useEffect(() => {
    if (!selected.length || !onMoveLabels) return undefined
    const onKey = (e) => {
      const el = e.target
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return
      const step = e.shiftKey ? 10 : 1
      const arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
      if (e.key === 'Escape') setSelected([])
      else if (arrows[e.key]) {
        // the arrow keys move the selection a pixel at a time (Shift: ten)
        e.preventDefault()
        const [mx, my] = arrows[e.key]
        const next = { ...(live.current || (style && style.labelOffsets)) }
        const nodes = itemKeys(svgNow())
        const byKey = new Map(Array.from(nodes, ([node, k]) => [k, node]))
        const movable = lockedKeys(selected)
        if (!movable.length) return
        movable.forEach((k) => {
          const c = { dx: 0, dy: 0, rot: 0, ...(next[k] || {}) }
          next[k] = { ...c, dx: c.dx + mx, dy: c.dy + my }
          // show it now; the chart is drawn again a moment later with the saved offsets
          if (byKey.get(k)) setOffset(byKey.get(k), next[k].dx, next[k].dy, next[k].rot)
        })
        live.current = next
        measureMarks()
        onMoveLabels(next)
      } else if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // H hides the selection without deleting anything: the Hidden group of the tool bar shows it again
        e.preventDefault()
        hideSelected()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        const hideable = lockedKeys(selected)
        if (!hideable.length) return
        // an annotation is drawn by the user: Delete removes it, the others are only hidden
        const own = onAnnotations ? hideable.filter(isAnnotationKey) : []
        const rest = hideable.filter((k) => !own.includes(k))
        if (own.length) onAnnotations(removeAnnotations(style && style.annotations, own))
        if (rest.length) onMoveLabels(hideKeys(style && style.labelOffsets, rest))
        setSelected([])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, onMoveLabels, style]) // eslint-disable-line react-hooks/exhaustive-deps

  // a zoomed figure larger than the pane is dragged by hand
  const room = 2 * (PAPER_PAD + 20)
  const overflowing = !!svgSize && !!box && (svgSize.w * scale + room > box.w + 1 || svgSize.h * scale + room + 30 > box.h + 1)

  const startPan = (e) => {
    const el = area.current
    const x0 = e.clientX
    const y0 = e.clientY
    const left = el.scrollLeft
    const top = el.scrollTop
    setPanning(true)
    const move = (ev) => {
      el.scrollLeft = left - (ev.clientX - x0)
      el.scrollTop = top - (ev.clientY - y0)
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
      setPanning(false)
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) setSelected([]) // a click on empty space
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  }

  // turns the selection (the angle is the one of its first part)
  const angle = selected.length ? Math.round(((offsets && offsets[selected[0]]) || {}).rot || 0) : 0
  const angleNow = () => Math.round(((live.current || offsets || {})[selected[0]] || {}).rot || 0)
  const [draft, setDraft] = useState(null) // what is being typed in the angle box
  useEffect(() => setDraft(null), [selected])
  const turn = (delta) => {
    const svg = svgNow()
    const keys = lockedKeys(selected)
    if (!svg || !keys.length || !delta) return
    const next = rotateKeys(svg, scale, live.current || offsets, keys, delta)
    live.current = next
    measureMarks()
    onMoveLabels(next)
  }

  const startEdit = (node) => {
    const svg = svgNow()
    const p = paper.current
    if (!svg || !p || !svg.contains(node)) return
    // a number written on a tick is no name to edit
    if (node.closest('.tick') && /^[-−+]?[\d.,%\s]+$/.test(node.textContent.trim())) return
    // an annotation is written where it is drawn: only the figure editor can change it
    const annotation = isAnnotationKey(node.getAttribute('data-ig-key')) ? node.getAttribute('data-ig-key') : null
    if (annotation && !onAnnotations) return
    const r = node.getBoundingClientRect()
    const o = originOf(p)
    const axis = findAxes(svg).find((a) => a.g === node.parentNode)
    const size = (parseFloat(getComputedStyle(node).fontSize) || 12) * scale
    setEditing({
      left: r.left - o.left - 4,
      top: r.top - o.top - 2,
      width: Math.max(90, r.width + 24),
      height: Math.max(r.height + 4, size * 1.5),
      size,
      orig: node.getAttribute('data-ig-orig') || node.textContent.trim(),
      axis: axis && !node.closest('.tick') ? (axis.vertical ? 'y' : 'x') : null,
      value: node.textContent.trim(),
      annotation,
    })
  }
  const finishEdit = (save) => {
    const ed = editing
    setEditing(null)
    if (!save || !ed || ed.value === undefined) return
    if (ed.annotation) onAnnotations(setAnnotationText((style && style.annotations) || [], ed.annotation, ed.value))
    else onRenameText({ orig: ed.orig, axis: ed.axis, text: ed.value })
  }

  const restyle = (patch) => {
    const svg = svgNow()
    if (!svg || !selected.length) return
    const next = styleKeys(svg, live.current || offsets, selected, patch)
    live.current = next
    onMoveLabels(next)
  }
  const look = selected.length && rotate ? looksOf(svgNow(), selected[0]) : null

  // the groups: lists of part keys that are selected and moved as one
  const groups = (style && style.groups) || []
  const expand = (keys) => {
    const out = new Set(keys)
    groups.forEach((g) => g.some((k) => out.has(k)) && g.forEach((k) => out.add(k)))
    return Array.from(out)
  }
  const inGroup = selected.some((k) => groups.some((g) => g.includes(k)))
  const oneGroup = groups.some((g) => g.length === selected.length && selected.every((k) => g.includes(k)))
  const group = () => {
    if (selected.length < 2 || !onGroups) return
    // a part belongs to one group: it leaves the others, and a group left with one part is dissolved
    const rest = groups.map((g) => g.filter((k) => !selected.includes(k))).filter((g) => g.length > 1)
    onGroups([...rest, selected.slice()])
    setMenu(null)
  }
  const ungroup = () => {
    if (!onGroups) return
    const rest = groups.filter((g) => !g.some((k) => selected.includes(k)))
    onGroups(rest.length ? rest : null)
    setMenu(null)
  }
  // lock the selection (and the groups it belongs to), or unlock it when it is all locked
  const lockTargets = expand(selected)
  const allLocked = lockTargets.length > 0 && lockTargets.every((k) => lockedList.includes(k))
  const toggleLock = () => {
    if (!onLock || !selected.length) return
    onLock(allLocked ? unlockKeys(lockedList, lockTargets) : lockKeys(lockedList, lockTargets))
  }
  useEffect(() => {
    if (!menu) return undefined
    const close = () => setMenu(null)
    const onKey = (e) => e.key === 'Escape' && setMenu(null)
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const align = (mode) => {
    const svg = svgNow()
    const keys = lockedKeys(selected)
    if (!svg || keys.length < 2) return
    setMenu(null)
    const next = alignKeys(svg, scale, live.current || offsets, keys, mode)
    live.current = next
    measureMarks()
    onMoveLabels(next)
  }

  // draws with the tool in use: a text is put where the pointer goes down, the rest are dragged out
  const startDraw = (e) => {
    const svg = svgNow()
    const sheetBox = paper.current && originOf(paper.current)
    if (!svg || !sheetBox) return
    e.preventDefault()
    skipPick.current = true // this click draws, it does not pick a panel
    const r = svg.getBoundingClientRect()
    const toFigure = (cx, cy) => {
      const x = (cx - r.left) / scale
      const y = (cy - r.top) / scale
      return snap && grid > 0 ? { x: Math.round(x / grid) * grid, y: Math.round(y / grid) * grid } : { x, y }
    }
    const list = (style && style.annotations) || []
    const kind = tool
    const from = toFigure(e.clientX, e.clientY)
    const finish = (a) => {
      setTool(null)
      setSelected([annotationKey(a)])
      onAnnotations(addAnnotation(list, a))
    }
    if (kind === 'text') {
      const a = newAnnotation(list, 'text', { x1: from.x, y1: from.y, text: t('annot.defaultText') })
      pendingEdit.current = annotationKey(a)
      finish(a)
      return
    }
    const pointAt = (ev) => {
      const p = toFigure(ev.clientX, ev.clientY)
      return ev.shiftKey ? constrainDrag(kind, from, p) : p
    }
    const toPaper = (p) => ({ x: r.left - sheetBox.left + p.x * scale, y: r.top - sheetBox.top + p.y * scale })
    const move = (ev) => {
      const a = toPaper(from)
      const b = toPaper(pointAt(ev))
      setDrawing({ kind, x1: a.x, y1: a.y, x2: b.x, y2: b.y })
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
      setDrawing(null)
      const to = pointAt(ev)
      // a click without a drag draws nothing: the tool stays for another try
      if (Math.hypot(to.x - from.x, to.y - from.y) * scale < 5) return
      finish(newAnnotation(list, kind, { x1: from.x, y1: from.y, x2: to.x, y2: to.y }))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up) // BioChartist: a cancelled pointer ends the drag too
  }

  const onDown = (e) => {
    const svg = svgNow()
    if (!svg) return
    if (tool && onAnnotations && e.button === 0) {
      startDraw(e)
      return
    }
    const node = e.target.closest && e.target.closest('text, rect, circle, ellipse, path, line, polygon, polyline')
    let key = node && svg.contains(node) ? itemKeys(svg).get(node) : null
    // a thin line is picked from near it, not only from its few pixels
    if (!key && !tool && onAnnotations) key = nearAnnotation(e.clientX, e.clientY)
    // Ctrl + drag draws the selection rectangle even when it starts on a part
    const boxOnPart = e.ctrlKey || e.metaKey
    if (key && e.button === 0 && !boxOnPart) {
      // Shift + click adds the part to the selection or takes it out
      if (e.shiftKey) {
        skipPick.current = true
        const whole = expand([key])
        setSelected((cur) => (cur.includes(key) ? cur.filter((k) => !whole.includes(k)) : Array.from(new Set([...cur, ...whole]))))
        return
      }
      // Alt + drag turns a text
      if (e.altKey) {
        if (!lockedList.includes(key)) startDrag(e, svg, scale, offsets, onMoveLabels, () => {
          setHandles(null)
          measureMarks(selected, true)
        })
        return
      }
      // a click selects the part; dragging moves it, or the whole selection when it belongs to it
      // (the locked parts stay where they are)
      const keys = selected.includes(key) ? selected : expand([key])
      if (keys !== selected) setSelected(keys)
      const free = lockedKeys(keys)
      if (free.length) startGroupDrag(e, svg, scale, offsets, free, onMoveLabels, snap ? grid : 0, () => {
        // while it moves, the points to resize it are out of the way; they come back when it is dropped
        setHandles(null)
        measureMarks(keys, true)
      })
      return
    }
    // empty space (the background, the paper): a rectangle selects what it covers
    if (overflowing && !key && !e.ctrlKey && e.button === 0) {
      e.preventDefault()
      startPan(e)
      return
    }
    // (when the figure overflows, the rectangle needs Ctrl: a plain drag pans)
    if (!key || boxOnPart) {
      if (key) e.preventDefault()
      const p = originOf(paper.current)
      startMarquee(e, svg, selected, {
        onBox: (r) => setMarquee(r && { left: r.left - p.left, top: r.top - p.top, width: r.right - r.left, height: r.bottom - r.top }),
        onSelect: (keys) => setSelected(expand(keys)),
      })
    }
  }
  const moved = !!offsets && Object.keys(offsets).some((k) => !lockedList.includes(k))
  const hiddenCount = hiddenKeys(offsets).length
  const layer = (where) => {
    const free = lockedKeys(selected)
    if (!free.length) return
    onMoveLabels(layerKeys(style && style.labelOffsets, free, where))
    setMenu(null)
  }

  return (
    <div ref={area} className={`${S.canvasArea} ${S.canvasFit}`}>
      {cardOn && cardFits && points.length > 0 && data && data.dataset && (
        // floats over the canvas, fixed to the screen: it takes no room and the user can place it where it does not cover the points
        <div ref={cardRef} className={S.infoFloat} style={cardPos || autoPos || { left: 0, top: 0, visibility: 'hidden' }}>
          <PointCard
            items={points}
            rows={data.dataset}
            types={data.dataTypes}
            mapping={mapping}
            onPin={onAnnotations ? pinLabels : null}
            pinned={pinnedPoints(style && style.annotations)}
            onUnpin={onAnnotations ? unpinLabels : null}
            onHot={setHot}
            onClose={() => setSelected([])}
            onGrab={grabCard}
            onResetPos={() => setCardPos(null)}
          />
        </div>
      )}
      {svgSize && !hidden && (
        <div className={`${S.zoomBar} ${rotate && onMoveLabels ? S.zoomBarTools : ''}`}>
          {onMoveLabels && !rotate && (
            // always in its place (hidden until something is moved), so the other buttons never shift under the pointer
            <button
              type="button"
              className={S.zoomBtn}
              style={{ marginRight: 'auto', visibility: moved ? 'visible' : 'hidden' }}
              tabIndex={moved ? 0 : -1}
              onClick={() => onMoveLabels(keepLocked(offsets, lockedList))}
            >
              {t('canvas.resetLabels')}
            </button>
          )}
          {rotate && onMoveLabels && (
            <div className={S.toolBar} role="toolbar" aria-label={t('editor.title')}>
              <div className={S.toolGroup}>
                <div className={S.toolRow}>
                  <button type="button" className={S.toolBtn} disabled={!selected.length} title={t('canvas.turnLeft')} aria-label={t('canvas.turnLeft')} onClick={() => turn(-90)}>
                    <Icon name="turnLeft" />
                  </button>
                  <button type="button" className={S.toolBtn} disabled={!selected.length} title={t('canvas.turnRight')} aria-label={t('canvas.turnRight')} onClick={() => turn(90)}>
                    <Icon name="turnRight" />
                  </button>
                  <input
                    type="number"
                    className={`${S.turnInput} ${S.toolInput}`}
                    disabled={!selected.length}
                    value={draft !== null ? draft : selected.length ? angle : ''}
                    title={t('canvas.turnAngle')}
                    aria-label={t('canvas.turnAngle')}
                    onChange={(e) => {
                      // the figure follows every keystroke
                      setDraft(e.target.value)
                      const v = parseFloat(e.target.value)
                      if (Number.isFinite(v)) turn(v - angleNow())
                    }}
                    onBlur={() => setDraft(null)}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                  <span className={S.toolUnit}>°</span>
                </div>
                <span className={S.toolCap}>{t('canvas.sec.turn')}</span>
              </div>
              <span className={S.toolSep} />
              <div className={S.toolGroup}>
                <div className={S.toolRow}>
                  <MenuButton icon="align" label={t('canvas.align')} disabled={selected.length < 2} open={menu === 'align'} onOpen={() => setMenu(menu === 'align' ? null : 'align')}>
                    {ALIGN_MODES.map((m) => (
                      <MenuItem key={m} icon={m} label={t('canvas.align.' + m)} disabled={selected.length < (m.startsWith('distribute') ? 3 : 2)} onClick={() => align(m)} />
                    ))}
                  </MenuButton>
                  {onGroups && (
                    <MenuButton icon="group" label={t('canvas.group')} disabled={selected.length < 2 && !inGroup} open={menu === 'group'} onOpen={() => setMenu(menu === 'group' ? null : 'group')}>
                      <MenuItem icon="group" label={t('canvas.group.make')} disabled={selected.length < 2 || oneGroup} onClick={group} />
                      <MenuItem icon="ungroup" label={t('canvas.group.break')} disabled={!inGroup} onClick={ungroup} />
                    </MenuButton>
                  )}
                  <MenuButton icon="layers" label={t('canvas.layer')} disabled={!lockedKeys(selected).length} open={menu === 'layer'} onOpen={() => setMenu(menu === 'layer' ? null : 'layer')}>
                    <MenuItem icon="front" label={t('canvas.layer.front')} onClick={() => layer('front')} />
                    <MenuItem icon="back" label={t('canvas.layer.back')} onClick={() => layer('back')} />
                  </MenuButton>
                  {onLock && (
                    <button
                      type="button"
                      className={`${S.toolBtn} ${allLocked ? S.toolOn : ''}`}
                      disabled={!selected.length}
                      title={allLocked ? t('canvas.unlock') : t('canvas.lock')}
                      aria-label={allLocked ? t('canvas.unlock') : t('canvas.lock')}
                      aria-pressed={allLocked}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={toggleLock}
                    >
                      <Icon name={allLocked ? 'unlock' : 'lock'} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={S.toolBtn}
                    disabled={!moved}
                    title={t('canvas.resetLabels')}
                    aria-label={t('canvas.resetLabels')}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onMoveLabels(keepLocked(offsets, lockedList))}
                  >
                    <Icon name="reset" />
                  </button>
                </div>
                <span className={S.toolCap}>{t('canvas.sec.arrange')}</span>
              </div>
              {onAnnotations && (
                <>
                  <span className={S.toolSep} />
                  <div className={S.toolGroup}>
                    <div className={S.toolRow}>
                      {ANN_TOOLS.map((k) => (
                        <button
                          key={k}
                          type="button"
                          className={`${S.toolBtn} ${tool === k ? S.toolOn : ''}`}
                          title={t('canvas.tool.' + k)}
                          aria-label={t('canvas.tool.' + k)}
                          aria-pressed={tool === k}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => setTool(tool === k ? null : k)}
                        >
                          <Icon name={'tool' + k[0].toUpperCase() + k.slice(1)} />
                        </button>
                      ))}
                    </div>
                    <span className={S.toolCap}>{t('canvas.sec.annotate')}</span>
                  </div>
                </>
              )}
              <span className={S.toolSep} />
              <div className={S.toolGroup}>
                <div className={S.toolRow}>
                  <label className={S.toolSwatch} title={t('canvas.look.fill')}>
                    <input type="color" disabled={!look} value={look ? look.fill : '#888888'} onChange={(e) => restyle({ fill: e.target.value })} />
                    {t('canvas.look.fillShort')}
                  </label>
                  <label className={S.toolSwatch} title={t('canvas.look.stroke')}>
                    <input type="color" disabled={!look} value={look ? look.stroke : '#ffffff'} onChange={(e) => restyle({ stroke: e.target.value, strokeWidth: look && look.strokeWidth ? look.strokeWidth : 1 })} />
                    {t('canvas.look.strokeShort')}
                  </label>
                  <input
                    type="number"
                    className={`${S.turnInput} ${S.toolInput}`}
                    min={0}
                    max={20}
                    step={0.5}
                    disabled={!look}
                    value={look ? look.strokeWidth : ''}
                    title={t('canvas.look.width')}
                    aria-label={t('canvas.look.width')}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value)
                      if (Number.isFinite(v)) restyle({ strokeWidth: v, ...(look && !look.strokeWidth ? { stroke: look.stroke } : {}) })
                    }}
                  />
                  <span className={S.toolUnit}>px</span>
                  <input
                    type="number"
                    className={`${S.turnInput} ${S.toolInput}`}
                    min={0}
                    max={100}
                    step={5}
                    disabled={!look}
                    value={look ? look.opacity : ''}
                    title={t('canvas.look.opacity')}
                    aria-label={t('canvas.look.opacity')}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value)
                      if (Number.isFinite(v)) restyle({ opacity: Math.max(0, Math.min(100, v)) })
                    }}
                  />
                  <span className={S.toolUnit}>%</span>
                  <button
                    type="button"
                    className={S.toolBtn}
                    disabled={!look}
                    title={t('canvas.look.reset')}
                    aria-label={t('canvas.look.reset')}
                    onClick={() => restyle({ fill: null, stroke: null, strokeWidth: null, opacity: null })}
                  >
                    <Icon name="clear" />
                  </button>
                </div>
                <span className={S.toolCap}>{t('canvas.sec.style')}</span>
              </div>
              <span className={S.toolSep} />
              <div className={S.toolGroup}>
                <div className={S.toolRow}>
                  <button
                    type="button"
                    className={S.toolBtn}
                    disabled={!lockedKeys(selected).length}
                    title={t('canvas.hide')}
                    aria-label={t('canvas.hide')}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={hideSelected}
                  >
                    <Icon name="eyeOff" />
                  </button>
                  <button
                    type="button"
                    className={`${S.toolBtn} ${S.toolBtnCount}`}
                    disabled={!hiddenCount}
                    title={t('canvas.showHidden')}
                    aria-label={t('canvas.showHidden')}
                    onClick={() => onMoveLabels(showHidden(offsets))}
                  >
                    <Icon name="eye" />
                    <span>{hiddenCount}</span>
                  </button>
                </div>
                <span className={S.toolCap}>{t('canvas.sec.hidden')}</span>
              </div>
              <span className={S.toolSep} />
              <div className={S.toolGroup}>
                <div className={S.toolRow}>
                  <button
                    type="button"
                    className={`${S.toolBtn} ${cardOn && cardFits ? S.toolOn : ''}`}
                    disabled={!cardFits}
                    title={cardTitle}
                    aria-label={cardTitle}
                    aria-pressed={cardOn && cardFits}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setCardOn(!cardOn)}
                  >
                    <Icon name="info" />
                  </button>
                </div>
                <span className={S.toolCap}>{t('canvas.sec.data')}</span>
              </div>
            </div>
          )}
          {onMoveLabels && !rotate && (
            <button
              type="button"
              className={`${S.zoomBtn} ${cardOn && cardFits ? S.zoomOn : ''}`}
              // stretched to the height of the row, which the Figure editor button (icon and text) sets
              style={{ display: 'inline-flex', alignItems: 'center', alignSelf: 'stretch' }}
              disabled={!cardFits}
              title={cardTitle}
              aria-label={cardTitle}
              aria-pressed={cardOn && cardFits}
              onClick={() => setCardOn(!cardOn)}
            >
              <Icon name="info" size={14} />
            </button>
          )}
          {onOpenEditor && (
            <button type="button" className={`${S.zoomBtn} ${S.editorBtn}`} onClick={onOpenEditor} title={t('editor.openHint')}>
              {EDITOR_ICON}
              {t('editor.open')}
            </button>
          )}
        </div>
      )}
      {missing.length > 0 && (
        <div className={`${S.canvasPaper} ${S.canvasEmpty}`}>
          {t('edit.missing', { dims: missing.map((d) => dimensionName(d, lang)).join(', ') })}
        </div>
      )}
      {error && <div className={`${S.notice} ${S.error}`}>{t('edit.error', { msg: error })}</div>}
      {!hidden && palette && palette.status === 'extended' && (
        <div className={`${S.notice} ${S.warn}`}>{t('style.paletteTooMany', { colors: palette.colors, n: palette.categories })}</div>
      )}
      {!hidden && palette && palette.status === 'continuous' && (
        <div className={`${S.notice} ${S.warn}`}>{t('style.paletteContinuous')}</div>
      )}
      {CVD_MATRICES[vision] && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id={`ig-cvd-${vision}`}>
            <feColorMatrix type="matrix" values={colorMatrixValues(CVD_MATRICES[vision])} />
          </filter>
        </svg>
      )}
      <div
        ref={paper}
        className={`${S.canvasPaper} ${S.canvasSheet} ${onPick ? S.pickable : ''} ${onMoveLabels ? S.draggable : ''}`}
        style={{
          position: 'relative',
          userSelect: onMoveLabels ? 'none' : undefined, // dragging selects parts of the figure, not the browser's text
          cursor: tool ? 'crosshair' : panning ? 'grabbing' : hover === 'move' ? 'move' : hover === 'pick' ? 'pointer' : overflowing ? 'grab' : 'default',
          display: hidden ? 'none' : 'block',
          width: svgSize ? svgSize.w * scale + 2 * PAPER_PAD : undefined,
          height: svgSize ? svgSize.h * scale + 2 * PAPER_PAD : undefined,
          filter: vision === 'grayscale' ? 'grayscale(1)' : CVD_MATRICES[vision] ? `url(#ig-cvd-${vision})` : undefined,
        }}
        onPointerDown={onMoveLabels ? onDown : undefined}
        onPointerMove={onMoveLabels ? onHover : undefined}
        onPointerLeave={onMoveLabels ? () => setHover(null) : undefined}
        onDoubleClick={(e) => {
          // on a text: Alt resets its place, otherwise it is edited; elsewhere it toggles Fit / 100%
          const textNode = e.target.closest && e.target.closest('text')
          if (textNode) {
            const textKey = itemKeys(svgNow()).get(textNode)
            if (onMoveLabels && e.altKey) {
              if (!lockedList.includes(textKey)) resetLabel(e, ref.current && ref.current.querySelector('svg'), offsets, onMoveLabels)
            }
            else if (onRenameText) startEdit(textNode)
            return
          }
          setZoom(fit && (fitUp ? scale !== 1 : scale < 1) ? 1 : 'fit')
        }}
        onClick={
          onPick
            ? (e) => {
                if (skipPick.current) {
                  skipPick.current = false
                  return
                }
                const cat = pickCategory(e.target, ref.current && ref.current.querySelector('svg'))
                if (cat) onPick(cat)
              }
            : undefined
        }
      >
        <div
          ref={ref}
          style={{
            // the real size, so a zoomed-in figure adds no empty scroll space
            width: svgSize ? svgSize.w : undefined,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
            transformOrigin: '0 0',
          }}
        />
        {grid > 0 && sheet && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: sheet.left,
              top: sheet.top,
              width: sheet.width,
              height: sheet.height,
              pointerEvents: 'none',
              // a soft grey dotted line along the top and left edge of each cell
              backgroundImage: gridTile(grid * scale),
              backgroundSize: `${grid * scale}px ${grid * scale}px`,
            }}
          />
        )}
        {/* each selected part shows its own box, like a slide editor; with too many to tell apart, one box around them */}
        {whole && (
          <div
            style={{ position: 'absolute', left: whole.left, top: whole.top, width: whole.width, height: whole.height, border: '1px solid rgba(37,99,235,0.6)', pointerEvents: 'none' }}
          />
        )}
        {marks.map((m) => {
          const locked = lockedList.includes(m.key)
          // a small part, like a data point, gets a square about two and a half times its size, centred on it;
          // a bigger one gets its own outline a little apart from it
          const small = Math.max(m.width, m.height) < 20
          const side = Math.max(m.width, m.height) + 14
          const w = small ? side : Math.max(m.width + 6, 18)
          const h = small ? side : Math.max(m.height + 6, 18)
          return (
            <div
              key={m.key}
              style={{
                position: 'absolute',
                left: m.left + m.width / 2 - w / 2,
                top: m.top + m.height / 2 - h / 2,
                width: w,
                height: h,
                border: `1.5px solid ${locked ? '#b45309' : '#2563eb'}`,
                borderRadius: 2,
                boxSizing: 'border-box',
                pointerEvents: 'none',
              }}
            />
          )
        })}
        {hotBox && (
          <div
            style={{ position: 'absolute', left: hotBox.x - hotBox.size / 2, top: hotBox.y - hotBox.size / 2, width: hotBox.size, height: hotBox.size, borderRadius: '50%', border: '2.5px solid #2563eb', boxShadow: '0 0 0 2px rgba(255,255,255,0.9)', boxSizing: 'border-box', pointerEvents: 'none' }}
          />
        )}
        {dots.map((d) => (
          <div
            key={d.id}
            style={{ position: 'absolute', left: d.x - 4, top: d.y - 4, width: 8, height: 8, boxSizing: 'border-box', background: '#fff', border: '1.5px solid #2563eb', borderRadius: '50%', pointerEvents: 'none' }}
          />
        ))}
        {handles &&
          handles.items.map((h) => (
            <div
              key={h.id}
              onPointerDown={(e) => startHandle(e, h)}
              style={{
                position: 'absolute',
                left: h.x - 6,
                top: h.y - 6,
                width: 12,
                height: 12,
                boxSizing: 'border-box',
                background: '#fff',
                border: '1.5px solid #2563eb',
                borderRadius: handles.kind === 'rect' || handles.kind === 'text' ? 2 : '50%',
                cursor: handles.kind === 'rect' ? (h.fy === 0.5 ? 'ew-resize' : h.fx === 0.5 ? 'ns-resize' : h.fx === h.fy ? 'nwse-resize' : 'nesw-resize') : handles.kind === 'text' ? 'nwse-resize' : 'crosshair',
                touchAction: 'none',
                zIndex: 3,
              }}
            />
          ))}
        {editing && (
          <input
            autoFocus
            value={editing.value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            onBlur={() => finishEdit(true)}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter') finishEdit(true)
              else if (e.key === 'Escape') finishEdit(false)
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            style={{ position: 'absolute', left: editing.left, top: editing.top, width: editing.width, height: editing.height, fontSize: editing.size, padding: '0 4px', border: '1.5px solid #2563eb', borderRadius: 3, outline: 'none', background: '#fff', color: '#111', boxSizing: 'border-box', userSelect: 'text' }}
          />
        )}
        {drawing && (
          <svg aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
            {drawing.kind === 'rect' ? (
              <rect
                x={Math.min(drawing.x1, drawing.x2)}
                y={Math.min(drawing.y1, drawing.y2)}
                width={Math.abs(drawing.x2 - drawing.x1)}
                height={Math.abs(drawing.y2 - drawing.y1)}
                fill="rgba(37,99,235,0.08)"
                stroke="#2563eb"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
            ) : (
              <line x1={drawing.x1} y1={drawing.y1} x2={drawing.x2} y2={drawing.y2} stroke="#2563eb" strokeWidth="1.5" strokeDasharray="5 3" strokeLinecap="round" />
            )}
          </svg>
        )}
        {marquee && (
          <div
            style={{ position: 'absolute', left: marquee.left, top: marquee.top, width: marquee.width, height: marquee.height, border: '1px solid #2563eb', background: 'rgba(37,99,235,0.1)', pointerEvents: 'none' }}
          />
        )}
      </div>
      {svgSize && !hidden && (
        // a floating pill over the lower corner: it takes no room, and stays in view while the figure scrolls
        <div className={S.zoomDock}>
          <div ref={pill} className={S.zoomPill} role="group" aria-label={t('canvas.zoomGroup')}>
            {onMoveLabels && (
              <>
                <button
                  type="button"
                  className={`${S.pillIcon} ${help ? S.zoomOn : ''}`}
                  title={t('canvas.help')}
                  aria-label={t('canvas.help')}
                  aria-expanded={help}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={toggleHelp}
                >
                  <Icon name="help" />
                </button>
                {help && (
                  <div className={S.helpPanel} style={helpPos} role="dialog" aria-label={t('canvas.help')} onPointerDown={(e) => e.stopPropagation()}>
                    {Array.from({ length: HELP_ROWS }, (_, i) => t('canvas.help.' + (i + 1))).map((row, i) =>
                      row.startsWith('#') ? (
                        <p key={i} className={S.helpGroup}>
                          {row.slice(1)}
                        </p>
                      ) : (
                        <p key={i} className={S.helpRow}>
                          <kbd className={S.helpKeys}>{row.split('|')[0]}</kbd>
                          <span>{row.split('|')[1]}</span>
                        </p>
                      )
                    )}
                  </div>
                )}
              </>
            )}
            <span className={S.pillSize}>
              {svgSize.w} × {svgSize.h} px
            </span>
            <span className={S.pillSep} />
            <button type="button" className={S.pillIcon} title={t('canvas.zoomOut')} aria-label={t('canvas.zoomOut')} onClick={() => setZoom(nextStep(scale, -1))}>
              <Icon name="minus" />
            </button>
            <span className={S.pillPct}>{Math.round(scale * 100)}%</span>
            <button type="button" className={S.pillIcon} title={t('canvas.zoomIn')} aria-label={t('canvas.zoomIn')} onClick={() => setZoom(nextStep(scale, 1))}>
              <Icon name="plus" />
            </button>
            <span className={S.pillSep} />
            <button type="button" className={`${S.pillBtn} ${fit ? S.zoomOn : ''}`} onClick={() => setZoom('fit')}>
              {t('canvas.fit')}
            </button>
            {zoomLevels.map((z) => (
              <button key={z} type="button" className={`${S.pillBtn} ${zoom === z ? S.zoomOn : ''}`} onClick={() => setZoom(z)}>
                {Math.round(z * 100)}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
