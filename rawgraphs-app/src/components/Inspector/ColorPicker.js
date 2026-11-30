// Colour field of the customisation panel: a swatch button that opens a
// popover with the active palette, a saturation/brightness square, a hue
// slider, the hex code, the eyedropper (where the browser has one) and the
// colours used recently. The popover lives in a portal with fixed position,
// so the scrolling panel never clips it.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import S from './Inspector.module.scss'
import { hexToHsv, hsvToHex, loadRecent, normalizeHex, pushRecent } from '../../biochartist/color'
import { useT } from '../../biochartist/i18n'

const POP_W = 252
const GAP = 6
const MARGIN = 8
export const NEUTRALS = ['#000000', '#1b1f27', '#5b6472', '#8b93a1', '#c9ced6', '#e3e6eb', '#ffffff']

const clamp01 = (v) => Math.min(1, Math.max(0, v))

function Swatches({ colors, current, onPick, label }) {
  if (!colors || !colors.length) return null
  return (
    <div className={S.popGroup}>
      <span className={S.popLabel}>{label}</span>
      <div className={S.popSwatches}>
        {colors.map((c, i) => (
          <button
            key={c + i}
            type="button"
            className={`${S.popSwatch} ${c === current ? S.popSwatchOn : ''}`}
            style={{ background: c }}
            title={c.toUpperCase()}
            aria-label={c.toUpperCase()}
            onClick={() => onPick(c)}
          />
        ))}
      </div>
    </div>
  )
}

export function ColorPopover({ anchor, value, onChange, onClose, title, palette, paletteName }) {
  const t = useT()
  const start = normalizeHex(value) || '#000000'
  const [hsv, setHsv] = useState(() => hexToHsv(start))
  const [hex, setHex] = useState(start)
  const [draft, setDraft] = useState(start.slice(1).toUpperCase())
  const [recent] = useState(loadRecent)
  const [pos, setPos] = useState({ left: -9999, top: 0 })
  const pop = useRef(null)
  const area = useRef(null)
  const last = useRef(start)
  last.current = hex

  const apply = (nextHsv, nextHex) => {
    setHsv(nextHsv)
    setHex(nextHex)
    setDraft(nextHex.slice(1).toUpperCase())
    onChange(nextHex)
  }
  const pickHex = (input) => {
    const n = normalizeHex(input)
    if (n) apply(hexToHsv(n), n)
  }
  const pickHsv = (next) => apply(next, hsvToHex(next))

  // place it under the field (or above when there is no room), inside the window
  const place = () => {
    if (!anchor || !pop.current) return
    const r = anchor.getBoundingClientRect()
    const h = pop.current.offsetHeight
    let left = Math.min(r.right - POP_W, window.innerWidth - POP_W - MARGIN)
    left = Math.max(MARGIN, left)
    let top = r.bottom + GAP
    if (top + h > window.innerHeight - MARGIN) top = Math.max(MARGIN, r.top - h - GAP)
    setPos((p) => (p.left === left && p.top === top ? p : { left, top }))
  }
  useLayoutEffect(place) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const close = () => {
      pushRecent(last.current)
      onClose()
    }
    const onDown = (e) => {
      if (pop.current && pop.current.contains(e.target)) return
      if (anchor && anchor.contains(e.target)) return
      close()
    }
    // capture phase: Escape closes the popover, not the figure editor behind it
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault() // FigureEditor ignores a handled Escape
      e.stopPropagation()
      close()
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

  const fromPointer = (e) => {
    const r = area.current.getBoundingClientRect()
    pickHsv({ h: hsv.h, s: clamp01((e.clientX - r.left) / r.width), v: clamp01(1 - (e.clientY - r.top) / r.height) })
  }
  const onAreaKey = (e) => {
    const step = e.shiftKey ? 0.1 : 0.02
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
    if (!d) return
    e.preventDefault()
    pickHsv({ h: hsv.h, s: clamp01(hsv.s + d[0]), v: clamp01(hsv.v + d[1]) })
  }
  const eyedropper = typeof window !== 'undefined' && 'EyeDropper' in window

  return createPortal(
    <div
      ref={pop}
      className={S.pop}
      style={{ left: pos.left, top: pos.top, width: POP_W }}
      role="dialog"
      aria-label={title || t('color.title')}
    >
      <div className={S.popHead}>
        <b>{title || t('color.title')}</b>
        <button type="button" className={S.popClose} onClick={() => { pushRecent(hex); onClose() }} aria-label={t('color.close')}>
          ✕
        </button>
      </div>
      <Swatches colors={palette} current={hex} onPick={pickHex} label={paletteName || t('color.palette')} />
      <div
        ref={area}
        className={S.popArea}
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex({ h: hsv.h, s: 1, v: 1 })})` }}
        role="slider"
        tabIndex={0}
        aria-label={t('color.area')}
        aria-valuetext={hex.toUpperCase()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fromPointer(e)
        }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e)}
        onKeyDown={onAreaKey}
      >
        <i className={S.popThumb} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }} />
      </div>
      <input
        type="range"
        className={S.popHue}
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        aria-label={t('color.hue')}
        onChange={(e) => pickHsv({ ...hsv, h: Number(e.target.value), s: hsv.s || 1, v: hsv.v || 1 })}
      />
      <div className={S.popRow}>
        {eyedropper && (
          <button
            type="button"
            className={S.popIcon}
            title={t('color.eyedropper')}
            aria-label={t('color.eyedropper')}
            onClick={() => new window.EyeDropper().open().then((r) => pickHex(r.sRGBHex)).catch(() => {})}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M10 2.5l3.5 3.5-1.5 1.5-3.5-3.5zM8.5 5L3 10.5V13h2.5L11 7.5" />
            </svg>
          </button>
        )}
        <label className={S.popHex}>
          <span>#</span>
          <input
            value={draft}
            maxLength={7}
            spellCheck={false}
            aria-label={t('color.hex')}
            onChange={(e) => {
              setDraft(e.target.value.replace(/^#/, '').toUpperCase())
              if (normalizeHex(e.target.value) && e.target.value.replace(/^#/, '').length === 6) pickHex(e.target.value)
            }}
            onBlur={() => {
              if (normalizeHex(draft)) pickHex(draft)
              else setDraft(hex.slice(1).toUpperCase())
            }}
            onKeyDown={(e) => e.key === 'Enter' && pickHex(draft)}
          />
        </label>
        <span className={S.popPreview} style={{ background: hex }} />
      </div>
      <Swatches colors={NEUTRALS} current={hex} onPick={pickHex} label={t('color.neutral')} />
      <Swatches colors={recent} current={hex} onPick={pickHex} label={t('color.recent')} />
    </div>,
    document.body
  )
}

/** The swatch button of a colour field; empty value = automatic. */
export function ColorInput({ value, onChange, title, palette, paletteName, emptyLabel, disabled, compact }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  const close = React.useCallback(() => setOpen(false), [])
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={`${S.colorBtn} ${compact ? S.colorBtnCompact : ''}`}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={compact && title ? `${title} · ${(value || '').toUpperCase()}` : t('color.edit')}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`${S.colorChip} ${value ? '' : S.colorChipEmpty}`} style={value ? { background: value } : undefined} />
        {!compact && <span className={S.colorHex}>{value ? value.toUpperCase() : emptyLabel || t('style.auto')}</span>}
      </button>
      {open && (
        <ColorPopover
          anchor={btn.current}
          value={value}
          onChange={onChange}
          onClose={close}
          title={title}
          palette={palette}
          paletteName={paletteName}
        />
      )}
    </>
  )
}
