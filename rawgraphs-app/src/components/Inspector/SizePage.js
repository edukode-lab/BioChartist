// Size page: format cards drawn to scale, width/height with an aspect lock and
// physical units, and the chart margins as a diagram. Sizes are stored in
// pixels (CSS pixels, 96 per inch); the unit only changes what is shown.
import React, { useEffect, useState } from 'react'
import S from './Inspector.module.scss'
import { Section, Segmented } from './controls'
import { useT } from '../../biochartist/i18n'

export const SIZE_PRESETS = [
  { id: 'paper1', w: 500, h: 380 },
  { id: 'paper2', w: 900, h: 560 },
  { id: 'slide', w: 960, h: 540 },
  { id: 'square', w: 600, h: 600 },
  { id: 'poster', w: 700, h: 990 },
]
const MIN_SIZE = 100
const MAX_SIZE = 5000
const UNIT_KEY = 'ig-size-unit'
// pixels per unit, and decimals shown
export const UNITS = { px: [1, 0], mm: [96 / 25.4, 1], cm: [96 / 2.54, 2], in: [96, 2] }
export const MARGIN_IDS = ['marginTop', 'marginRight', 'marginBottom', 'marginLeft']

export const toUnit = (px, unit) => {
  const [k, d] = UNITS[unit] || UNITS.px
  return Number((px / k).toFixed(d))
}
export const fromUnit = (v, unit) => Math.round(v * (UNITS[unit] || UNITS.px)[0])

function loadUnit() {
  try {
    const u = window.localStorage.getItem(UNIT_KEY)
    return UNITS[u] ? u : 'px'
  } catch (e) {
    return 'px'
  }
}

/** A number field in the chosen unit; the chart only follows complete, sensible values. */
function SizeInput({ value, onChange, unit, label }) {
  const shown = value == null ? '' : String(toUnit(value, unit))
  const [draft, setDraft] = useState(shown)
  useEffect(() => setDraft(shown), [shown])
  const valid = (px) => Number.isFinite(px) && px >= MIN_SIZE && px <= MAX_SIZE
  // typing "500" goes through "5" and "50": wait until it is a real size
  const commit = () => {
    const px = fromUnit(Number(String(draft).replace(',', '.')), unit)
    if (valid(px)) onChange(px)
    else setDraft(shown)
  }
  return (
    <span className={S.unitInput}>
      <input
        className={S.input}
        inputMode="decimal"
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
      <span className={S.unitSuffix}>{unit}</span>
    </span>
  )
}

const LINK_ICON = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 013.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 014.5 9l1-1" />
  </svg>
)

export function SizeSection({ visualOptions, setVisualOptions }) {
  const t = useT()
  const [unit, setUnitState] = useState(loadUnit)
  const [locked, setLocked] = useState(false)
  const w = visualOptions.width
  const h = visualOptions.height
  const set = (patch) => setVisualOptions((v) => ({ ...v, ...patch }))
  const setUnit = (u) => {
    setUnitState(u)
    try {
      window.localStorage.setItem(UNIT_KEY, u)
    } catch (e) {
      // not critical
    }
  }
  const clampSize = (n) => Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(n)))
  const setW = (width) => set(locked && w && h ? { width, height: clampSize((width * h) / w) } : { width })
  const setH = (height) => set(locked && w && h ? { height, width: clampSize((height * w) / h) } : { height })
  const units = Object.keys(UNITS).map((u) => ({ value: u, label: u }))

  return (
    <Section title={t('size.format')}>
      <div className={S.formatGrid}>
        {SIZE_PRESETS.map((p) => {
          const k = 26 / Math.max(p.w, p.h)
          const on = p.w === w && p.h === h
          return (
            <button
              key={p.id}
              type="button"
              className={`${S.formatCard} ${on ? S.formatOn : ''}`}
              aria-pressed={on}
              onClick={() => set({ width: p.w, height: p.h })}
            >
              <span className={S.formatThumb}>
                <i style={{ width: p.w * k, height: p.h * k }} />
              </span>
              <span className={S.formatText}>
                <b>{t('size.' + p.id)}</b>
                <small>
                  {toUnit(p.w, unit)} × {toUnit(p.h, unit)} {unit}
                </small>
              </span>
            </button>
          )
        })}
      </div>
      <div className={S.dims}>
        <label>
          <span className={S.label}>{t('size.width')}</span>
          <SizeInput value={w} onChange={setW} unit={unit} label={t('size.width')} />
        </label>
        <button
          type="button"
          className={`${S.iconBtn} ${locked ? S.iconBtnOn : ''}`}
          aria-pressed={locked}
          title={t('size.lock')}
          aria-label={t('size.lock')}
          onClick={() => setLocked((v) => !v)}
        >
          {LINK_ICON}
        </button>
        <label>
          <span className={S.label}>{t('size.height')}</span>
          <SizeInput value={h} onChange={setH} unit={unit} label={t('size.height')} />
        </label>
      </div>
      <div className={S.field}>
        <span className={S.label}>{t('size.unit')}</span>
        <Segmented value={unit} onChange={setUnit} options={units} label={t('size.unit')} />
      </div>
      <p className={S.note}>{unit === 'px' ? t('size.hint') : t('size.unitHint')}</p>
    </Section>
  )
}

/** The four chart margins around a sketch of the drawing area. */
export function MarginsSection({ visualOptions, setVisualOptions, defaults, ids }) {
  const t = useT()
  if (!MARGIN_IDS.every((id) => ids.includes(id))) return null
  const value = (id) => visualOptions[id] ?? defaults[id] ?? 0
  const set = (id, v) => setVisualOptions((o) => ({ ...o, [id]: v }))
  const field = (id, cls) => (
    <input
      key={id}
      className={`${S.input} ${S.marginInput} ${cls}`}
      type="number"
      min={0}
      step={5}
      value={value(id)}
      aria-label={t('size.' + id)}
      title={t('size.' + id)}
      onChange={(e) => {
        const n = Number(e.target.value)
        if (Number.isFinite(n) && n >= 0) set(id, n)
      }}
    />
  )
  return (
    <div className={S.marginBox}>
      {field('marginTop', S.mTop)}
      {field('marginRight', S.mRight)}
      {field('marginBottom', S.mBottom)}
      {field('marginLeft', S.mLeft)}
      <span className={S.marginInner}>{t('size.drawingArea')}</span>
    </div>
  )
}
