// Theme cards: each shows a small drawing made from the theme's own settings
// (background, grid, font, palette, rounded bars), so the look can be judged
// before it is applied. The drawing is generic, not the user's chart.
import React from 'react'
import S from './Inspector.module.scss'
import { CONTENT_KEYS, DEFAULT_STYLE, PALETTES, paletteColors, STYLE_PRESETS } from '../../igraphs/globalStyle'
import { useT } from '../../igraphs/i18n'

const W = 150
const H = 92
const BARS = [0.55, 0.85, 0.4, 0.7, 0.95]

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** The style a theme gives, over the defaults and keeping the user's content. */
export function themeResult(prev, preset) {
  return { ...DEFAULT_STYLE, ...Object.fromEntries(CONTENT_KEYS.map((k) => [k, prev[k]])), ...preset.style }
}

/** Whether the current style is exactly this theme (content aside). */
export function isActiveTheme(style, preset) {
  const full = { ...DEFAULT_STYLE, ...preset.style }
  return Object.keys(DEFAULT_STYLE)
    .filter((k) => !CONTENT_KEYS.includes(k))
    .every((k) => same(style[k], full[k]))
}

export function ThemePreview({ style: raw }) {
  const s = { ...DEFAULT_STYLE, ...raw }
  const pal = PALETTES.find((p) => p.id === s.palette)
  const colors = pal && pal.id ? paletteColors(pal, 5).slice(0, 5) : ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#76b7b2']
  const bg = s.background || '#ffffff'
  const ink = s.textColor || '#1b1f27'
  const grid = s.axisGrid !== 'none' && s.axisGrid !== 'x'
  const base = 74
  const top = 28
  const bw = 17
  const gap = 8
  const x0 = 16
  const rx = Math.min(8, (Number(s.barRadius) || 0) * 0.7)
  return (
    <svg className={S.themeArt} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" style={{ background: bg }}>
      <text x="10" y="15" fontSize="9.5" fontWeight="600" fill={ink} fontFamily={s.fontFamily || 'Inter, sans-serif'}>
        Título
      </text>
      <text x="10" y="24" fontSize="5.5" fill={ink} fillOpacity="0.55" fontFamily={s.fontFamily || 'Inter, sans-serif'}>
        subtítulo
      </text>
      {grid &&
        [0, 1, 2].map((i) => {
          const y = top + ((base - top) * i) / 3 + 3
          return <line key={i} x1="10" x2={W - 10} y1={y} y2={y} stroke={s.gridColor || '#e3e6eb'} strokeWidth="0.8" strokeDasharray={s.gridDash === 'dashed' ? '3 2' : s.gridDash === 'dotted' ? '1 2' : undefined} />
        })}
      {BARS.map((v, i) => {
        const h = (base - top) * v
        return <rect key={i} x={x0 + i * (bw + gap)} y={base - h} width={bw} height={h} rx={rx} fill={colors[i % colors.length]} fillOpacity={s.fillOpacity / 100} />
      })}
      <line x1="10" x2={W - 10} y1={base} y2={base} stroke={s.axisColor || '#8b93a1'} strokeWidth="1" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x0 + i * 24} y="82" width="5" height="5" rx={rx ? 2 : 0} fill={colors[i % colors.length]} />
      ))}
    </svg>
  )
}

export function ThemeCards({ style, setStyle }) {
  const t = useT()
  return (
    <div className={S.themeCards}>
      {STYLE_PRESETS.map((p) => {
        const on = isActiveTheme(style, p)
        return (
          <button
            key={p.id}
            type="button"
            className={`${S.themeCard} ${on ? S.themeCardOn : ''}`}
            aria-pressed={on}
            title={t('preset.' + p.id + '.d')}
            onClick={() => setStyle((prev) => themeResult(prev, p))}
          >
            <ThemePreview style={p.style} />
            <span className={S.themeCardName}>{t('preset.' + p.id)}</span>
            <span className={S.themeCardDesc}>{t('preset.' + p.id + '.d')}</span>
          </button>
        )
      })}
    </div>
  )
}
