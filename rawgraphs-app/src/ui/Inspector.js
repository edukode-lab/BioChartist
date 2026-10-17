// Customisation panel: a rail of categories on the left, one short page per
// category on the right. Style settings (igraphs/globalStyle) and the chart's
// own options (routed by igraphs/inspectorCategories) share the same pages.
import React, { useEffect, useMemo, useState } from 'react'
import S from './ui.module.scss'
import I from '../components/Inspector/Inspector.module.scss'
import { useT } from '../igraphs/i18n'
import { defaultVisualOptions } from '../igraphs/render'
import { DEFAULT_STYLE } from '../igraphs/globalStyle'
import {
  changedCategories,
  optionsByCategory,
  SIZE_OWN,
  STYLE_KEYS,
  visibleCategories,
} from '../igraphs/inspectorCategories'
import { getOptionsConfig } from '@rawgraphs/rawgraphs-core'
import { Section } from '../components/Inspector/controls'
import ColorsPage from '../components/Inspector/ColorsPage'
import {
  FrameSection,
  PresetsSection,
  TextSection,
  TitlesSection,
} from '../components/Inspector/StylePanel'
import ChartOptions from '../components/ChartOptions'

const SIZE_PRESETS = [
  { id: 'paper1', w: 500, h: 380 },
  { id: 'paper2', w: 900, h: 560 },
  { id: 'slide', w: 960, h: 540 },
  { id: 'square', w: 600, h: 600 },
  { id: 'poster', w: 700, h: 990 },
]
const MIN_SIZE = 100
const MAX_SIZE = 5000
const SIZE_EXCLUDE = [...SIZE_OWN]
const CAT_KEY = 'ig-inspector-cat'
const KEEP_ON_RESET = ['title', 'subtitle', 'caption']

const ICONS = {
  themes: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="11" y="3" width="6" height="6" rx="1" /><rect x="3" y="11" width="6" height="6" rx="1" /><rect x="11" y="11" width="6" height="6" rx="1" /></>,
  colors: <><path d="M10 3a7 7 0 100 14c1 0 1.5-.7 1.5-1.4 0-1-.8-1.2-.8-2.1 0-.8.6-1.5 1.5-1.5H14a3 3 0 003-3C17 5.7 14 3 10 3z" /><circle cx="6.5" cy="9" r="1" /><circle cx="9" cy="6" r="1" /><circle cx="12.5" cy="6.5" r="1" /></>,
  text: <path d="M4 5V4h12v1M10 4v12M7.5 16h5" />,
  axes: <path d="M4 3v13h13M7 13l3-4 3 2 3-5" />,
  legend: <><rect x="3" y="4" width="3" height="3" /><rect x="3" y="9" width="3" height="3" /><rect x="3" y="14" width="3" height="3" /><path d="M9 5.5h8M9 10.5h8M9 15.5h6" /></>,
  marks: <><rect x="4" y="9" width="4" height="8" /><rect x="11" y="4" width="4" height="13" /></>,
  size: <><rect x="3" y="5" width="14" height="10" rx="1" /><path d="M6 8v4M14 8v4" /></>,
  chart: <><path d="M4 6h8M15 6h1M4 14h2M9 14h7" /><circle cx="13.5" cy="6" r="1.7" /><circle cx="7.5" cy="14" r="1.7" /></>,
  export: <path d="M10 3v10M6 9l4 4 4-4M4 15v2h12v-2" />,
}

function loadCat() {
  try {
    return window.localStorage.getItem(CAT_KEY) || 'colors'
  } catch (e) {
    return 'colors'
  }
}
function saveCat(cat) {
  try {
    window.localStorage.setItem(CAT_KEY, cat)
  } catch (e) {
    // not critical
  }
}

/** A size field: the chart only follows complete, sensible values. */
function SizeInput({ value, onChange }) {
  const [draft, setDraft] = useState(value ?? '')
  useEffect(() => setDraft(value ?? ''), [value])
  const valid = (n) => Number.isFinite(n) && n >= MIN_SIZE && n <= MAX_SIZE
  // typing "500" goes through "5" and "50": wait until it is a real size
  const commit = () => {
    const n = Math.round(Number(draft))
    if (valid(n)) onChange(n)
    else setDraft(value ?? '')
  }
  return (
    <input
      className={S.input}
      type="number"
      min={MIN_SIZE}
      max={MAX_SIZE}
      step="10"
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value)
        const n = Number(e.target.value)
        // arrows of the field step by 10: follow them at once
        if (valid(n) && Math.abs(n - (value || 0)) <= 10) onChange(n)
      }}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
    />
  )
}

function SizeSection({ visualOptions, setVisualOptions }) {
  const t = useT()
  const w = visualOptions.width
  const h = visualOptions.height
  const set = (patch) => setVisualOptions((v) => ({ ...v, ...patch }))
  return (
    <Section title={t('size.format')}>
      <div className={S.presetGrid}>
        {SIZE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`${S.preset} ${p.w === w && p.h === h ? S.presetOn : ''}`}
            onClick={() => set({ width: p.w, height: p.h })}
          >
            {t('size.' + p.id)}
            <small>
              {p.w} × {p.h}
            </small>
          </button>
        ))}
      </div>
      <label className={S.fieldRow}>
        {t('size.width')}
        <SizeInput value={w} onChange={(width) => set({ width })} />
      </label>
      <label className={S.fieldRow}>
        {t('size.height')}
        <SizeInput value={h} onChange={(height) => set({ height })} />
      </label>
      <p className={S.small}>{t('size.hint')}</p>
    </Section>
  )
}

/** Right pane: category rail + the page of the chosen category. */
export function InspectorPane({ chart, data, mapping, visualOptions, setVisualOptions, style, setStyle, rendered, onExport }) {
  const t = useT()
  const [picked, setPicked] = useState(loadCat)
  const [resetCount, setResetCount] = useState(0)

  const config = useMemo(() => getOptionsConfig(chart.visualOptions), [chart])
  const byCategory = useMemo(() => optionsByCategory(chart), [chart])
  const defaults = useMemo(() => defaultVisualOptions(chart, mapping), [chart, mapping])
  const cats = visibleCategories(byCategory)
  const cat = cats.includes(picked) ? picked : 'colors'
  const changed = changedCategories({ style, visualOptions, defaults, byCategory, config })
  const pick = (c) => {
    setPicked(c)
    saveCat(c)
  }

  const resetCategory = (c) => {
    // the texts the user typed are content, not style: a reset keeps them
    const keys = (STYLE_KEYS[c] || []).filter((k) => !KEEP_ON_RESET.includes(k))
    if (keys.length) setStyle((prev) => ({ ...prev, ...Object.fromEntries(keys.map((k) => [k, DEFAULT_STYLE[k]])) }))
    const ids = (byCategory[c] || []).filter((id) => config[id].type !== 'colorScale')
    if (ids.length) setVisualOptions((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, defaults[id]])) }))
    setResetCount((n) => n + 1) // remount option editors so they show the defaults
  }
  const resetAll = () => {
    // style and options are not in the undo history: ask first
    if (!window.confirm(t('insp.resetAllConfirm'))) return
    setStyle((prev) => ({ ...DEFAULT_STYLE, ...Object.fromEntries(KEEP_ON_RESET.map((k) => [k, prev[k]])) }))
    setVisualOptions(defaultVisualOptions(chart, mapping))
    setResetCount((n) => n + 1)
  }

  const options = (category, extra = {}) => (
    <ChartOptions
      key={category + resetCount}
      chart={chart}
      dataset={data.dataset}
      mapping={mapping}
      dataTypes={data.dataTypes}
      visualOptions={visualOptions}
      setVisualOptions={setVisualOptions}
      error={null}
      mappedData={rendered ? rendered.mappedData : null}
      category={category}
      flat
      {...extra}
    />
  )
  const has = (c) => byCategory[c] && byCategory[c].length > 0
  const chartGroups = new Set((byCategory.chart || []).map((id) => config[id].group)).size

  const pages = {
    themes: (
      <>
        <PresetsSection setStyle={setStyle} />
        <p className={S.small}>{t('insp.themesHelp')}</p>
        <Section title={t('insp.resetAll')}>
          <p className={S.small}>{t('insp.resetAllHelp')}</p>
          <button type="button" className={S.btn} onClick={resetAll}>
            {t('insp.resetAll')}
          </button>
        </Section>
      </>
    ),
    colors: (
      <>
        <ColorsPage
          style={style}
          setStyle={setStyle}
          palette={rendered ? rendered.palette : null}
          colors={rendered ? rendered.colors : null}
        />
        {has('colors') && <Section>{options('colors')}</Section>}
      </>
    ),
    text: (
      <>
        <TitlesSection style={style} setStyle={setStyle} />
        <TextSection style={style} setStyle={setStyle} />
        {has('text') && <Section title={t('insp.chartLabels')}>{options('text')}</Section>}
      </>
    ),
    axes: <Section>{options('axes')}</Section>,
    legend: <Section>{options('legend')}</Section>,
    marks: <Section>{options('marks')}</Section>,
    size: (
      <>
        <SizeSection visualOptions={visualOptions} setVisualOptions={setVisualOptions} />
        <Section title={t('insp.margins')}>{options('size', { exclude: SIZE_EXCLUDE })}</Section>
        <FrameSection style={style} setStyle={setStyle} />
      </>
    ),
    chart: has('chart') ? options('chart', { flat: chartGroups < 2 }) : <p className={S.small}>{t('insp.noOptions')}</p>,
    export: (
      <Section>
        <p className={S.small}>{t('insp.exportHelp')}</p>
        <button type="button" className={`${S.btn} ${S.primary}`} disabled={!onExport} onClick={onExport}>
          {t('insp.exportBtn')}
        </button>
        {!onExport && <p className={S.small}>{t('insp.exportNotReady')}</p>}
      </Section>
    ),
  }
  const resettable = STYLE_KEYS[cat] || has(cat)

  return (
    <div className={S.insp}>
      <nav className={S.rail} role="tablist" aria-orientation="vertical" aria-label={t('insp.title')}>
        {cats.map((c) => (
          <React.Fragment key={c}>
            {c === 'export' && <span className={S.railSep} />}
            <button
              type="button"
              role="tab"
              aria-selected={c === cat}
              className={`${S.railItem} ${c === cat ? S.railOn : ''}`}
              onClick={() => pick(c)}
              title={changed.has(c) ? `${t('cat.' + c)} · ${t('insp.changed')}` : t('cat.' + c)}
            >
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                {ICONS[c]}
              </svg>
              <span>{t('cat.' + c)}</span>
              {changed.has(c) && <i className={S.railDot} />}
            </button>
            {c === 'themes' && <span className={S.railSep} />}
          </React.Fragment>
        ))}
      </nav>
      <div className={S.inspPage} role="tabpanel">
        <div className={S.inspHead}>
          <h3>{t('cat.' + cat)}</h3>
          {resettable && cat !== 'themes' && (
            <button type="button" className={S.link} onClick={() => resetCategory(cat)}>
              {t('insp.reset')}
            </button>
          )}
        </div>
        <div className={I.panel}>{pages[cat]}</div>
      </div>
    </div>
  )
}
