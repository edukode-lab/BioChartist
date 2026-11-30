// Pattern of each category, edited like the colours: a swatch per category that
// opens a popover with the patterns, the name, and a button back to the automatic
// one. Patterns are stored by category name (style.patternsByCategory).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import S from './Inspector.module.scss'
import { inkFor, PATTERNS, patternShapes } from '../../biochartist/globalStyle'
import { useT } from '../../biochartist/i18n'

const CATS_SHOWN = 12
const POP_W = 224
const GAP = 6
const MARGIN = 8
let uid = 0

/** A pattern over a colour, as a small drawing. */
export function PatternChip({ pattern, color, size = 22 }) {
  const [id] = useState(() => `ig-chip-${++uid}`)
  const fill = color || '#8b93a1'
  const ink = inkFor(fill)
  return (
    <svg className={S.patChip} width={size} height={size} viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width="8" height="8">
          <rect width="8" height="8" fill={fill} />
          {patternShapes(pattern, ink).map((sh, i) => React.createElement(sh.tag, { key: i, ...sh.attrs }))}
        </pattern>
      </defs>
      <rect width="8" height="8" fill={`url(#${id})`} />
    </svg>
  )
}

function PatternPopover({ anchor, value, color, title, onChange, onClose }) {
  const t = useT()
  const pop = useRef(null)
  const [pos, setPos] = useState({ left: -9999, top: 0 })

  const place = () => {
    if (!anchor || !pop.current) return
    const r = anchor.getBoundingClientRect()
    const h = pop.current.offsetHeight
    let left = Math.max(MARGIN, Math.min(r.right - POP_W, window.innerWidth - POP_W - MARGIN))
    let top = r.bottom + GAP
    if (top + h > window.innerHeight - MARGIN) top = Math.max(MARGIN, r.top - h - GAP)
    setPos((p) => (p.left === left && p.top === top ? p : { left, top }))
  }
  useLayoutEffect(place) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onDown = (e) => {
      if (pop.current && pop.current.contains(e.target)) return
      if (anchor && anchor.contains(e.target)) return
      onClose()
    }
    // capture phase: Escape closes the popover, not the figure editor behind it
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      onClose()
      if (anchor) anchor.focus()
    }
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [anchor, onClose]) // eslint-disable-line react-hooks/exhaustive-deps

  return createPortal(
    <div ref={pop} className={S.pop} style={{ left: pos.left, top: pos.top, width: POP_W }} role="dialog" aria-label={title || t('patterns.pick')}>
      <div className={S.popHead}>
        <b>{title || t('patterns.pick')}</b>
        <button type="button" className={S.popClose} onClick={onClose} aria-label={t('color.close')}>
          ✕
        </button>
      </div>
      <div className={S.patGrid}>
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`${S.patOption} ${p.id === value ? S.patOptionOn : ''}`}
            title={t('pat.' + p.id)}
            aria-label={t('pat.' + p.id)}
            aria-pressed={p.id === value}
            onClick={() => onChange(p.id)}
          >
            <PatternChip pattern={p} color={color} size={36} />
          </button>
        ))}
      </div>
      <p className={S.patName}>{t('pat.' + value)}</p>
    </div>,
    document.body
  )
}

function PatternInput({ value, color, title, onChange }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  const close = React.useCallback(() => setOpen(false), [])
  const pattern = PATTERNS.find((p) => p.id === value) || PATTERNS[0]
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`${S.colorBtn} ${S.colorBtnCompact}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`${title} · ${t('pat.' + pattern.id)}`}
        onClick={() => setOpen((o) => !o)}
      >
        <PatternChip pattern={pattern} color={color} />
      </button>
      {open && <PatternPopover anchor={btn.current} value={pattern.id} color={color} title={title} onChange={onChange} onClose={close} />}
    </>
  )
}

/** @param {{name: string, color: string, pattern: string, patternCustom: boolean}[]} items the figure's categories */
export default function PatternList({ style, setStyle, items }) {
  const t = useT()
  const [all, setAll] = useState(false)
  const overrides = style.patternsByCategory || {}
  const anyOverride = Object.keys(overrides).length > 0
  const shown = all ? items : items.slice(0, CATS_SHOWN)

  const setCat = (name, id) => setStyle((prev) => ({ ...prev, patternsByCategory: { ...(prev.patternsByCategory || {}), [name]: id } }))
  const resetCat = (name) =>
    setStyle((prev) => {
      const next = { ...(prev.patternsByCategory || {}) }
      delete next[name]
      return { ...prev, patternsByCategory: Object.keys(next).length ? next : null }
    })

  return (
    <div className={S.patList}>
      <div className={S.patHead}>
        <b>{t('patterns.title')}</b>
        {anyOverride && (
          <button type="button" className={S.link} onClick={() => setStyle((prev) => ({ ...prev, patternsByCategory: null }))}>
            {t('patterns.resetAll')}
          </button>
        )}
      </div>
      <ul className={S.catList}>
        {shown.map((it) => (
          <li key={it.name} className={S.catRow}>
            <PatternInput value={it.pattern} color={it.color} title={items.length === 1 ? t('patterns.single') : it.name} onChange={(id) => setCat(it.name, id)} />
            <span className={S.catName} title={it.name}>
              {items.length === 1 ? t('patterns.single') : it.name}
            </span>
            <span className={S.patKind}>{t('pat.' + it.pattern)}</span>
            {it.patternCustom ? (
              <button type="button" className={S.catReset} onClick={() => resetCat(it.name)} title={t('patterns.resetOne')} aria-label={t('patterns.resetOne')}>
                ↺
              </button>
            ) : (
              <span className={S.catReset} aria-hidden="true" />
            )}
          </li>
        ))}
      </ul>
      {items.length > CATS_SHOWN && (
        <button type="button" className={S.link} onClick={() => setAll((v) => !v)}>
          {all ? t('colors.fewerCats') : t('colors.allCats', { n: items.length })}
        </button>
      )}
    </div>
  )
}
