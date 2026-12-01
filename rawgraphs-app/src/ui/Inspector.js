// Customisation panel: a rail of categories on the left, one short page per
// category on the right. Style settings (biochartist/globalStyle) and the chart's
// own options (routed by biochartist/inspectorCategories) share the same pages.
import React, { useEffect, useMemo, useState } from 'react'
import S from './ui.module.scss'
import I from '../components/Inspector/Inspector.module.scss'
import { useT } from '../biochartist/i18n'
import { defaultVisualOptions } from '../biochartist/render'
import { CONTENT_KEYS, DEFAULT_STYLE, styleDefault } from '../biochartist/globalStyle'
import {
  changedCategories,
  optionsByCategory,
  SIZE_OWN,
  STYLE_KEYS,
  visibleCategories,
} from '../biochartist/inspectorCategories'
import { getEnabledOptions, getOptionsConfig } from '@rawgraphs/rawgraphs-core'
import { Section, ToggleField } from '../components/Inspector/controls'
import ColorsPage from '../components/Inspector/ColorsPage'
import {
  FrameSection,
  TextSection,
  TitlesSection,
} from '../components/Inspector/StylePanel'
import ChartOptions from '../components/ChartOptions'
import NamesSection from '../components/Inspector/NamesSection'
import ThemesPage from '../components/Inspector/ThemesPage'
import { AxesSection, ShapesSection } from '../components/Inspector/AxesPage'
import { MARGIN_IDS, MarginsSection, SizeSection } from '../components/Inspector/SizePage'
import LegendSection from '../components/Inspector/LegendSection'
import StatsSection, { barSets } from '../components/Inspector/StatsSection'

const SIZE_EXCLUDE = [...SIZE_OWN, ...MARGIN_IDS]
const CAT_KEY = 'ig-inspector-cat'
const KEEP_ON_RESET = CONTENT_KEYS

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

/** Right pane: category rail + the page of the chosen category. */
export function InspectorPane({ chart, data, mapping, visualOptions, setVisualOptions, style, setStyle, rendered, onExport, jump }) {
  const t = useT()
  const [picked, setPicked] = useState(loadCat)
  const [resetCount, setResetCount] = useState(0)
  const [query, setQuery] = useState('')

  const config = useMemo(() => getOptionsConfig(chart.visualOptions), [chart])
  const byCategory = useMemo(() => optionsByCategory(chart, mapping), [chart, mapping])
  const defaults = useMemo(() => defaultVisualOptions(chart, mapping), [chart, mapping])
  const cats = visibleCategories(byCategory)
  const cat = cats.includes(picked) ? picked : 'colors'
  const changed = changedCategories({ style, visualOptions, defaults, byCategory, config })
  const pick = (c) => {
    setPicked(c)
    saveCat(c)
  }
  // a click on the figure opens the page of what was clicked
  useEffect(() => {
    if (jump && jump.cat) pick(jump.cat)
  }, [jump]) // eslint-disable-line react-hooks/exhaustive-deps

  const resetCategory = (c) => {
    // the texts the user typed are content, not style: a reset keeps them
    const keys = (STYLE_KEYS[c] || []).filter((k) => !KEEP_ON_RESET.includes(k))
    if (keys.length) setStyle((prev) => ({ ...prev, ...Object.fromEntries(keys.map((k) => [k, styleDefault(k, chart && chart.metadata.id)])) }))
    const ids = (byCategory[c] || []).filter((id) => config[id].type !== 'colorScale')
    if (ids.length) setVisualOptions((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, defaults[id]])) }))
    setResetCount((n) => n + 1) // remount option editors so they show the defaults
  }
  const resetAll = () => {
    // a lot changes at once: ask first (Ctrl+Z brings it back)
    if (!window.confirm(t('insp.resetAllConfirm'))) return
    setStyle((prev) => ({
      ...DEFAULT_STYLE,
      fillOpacity: styleDefault('fillOpacity', chart && chart.metadata.id),
      ...Object.fromEntries(KEEP_ON_RESET.map((k) => [k, prev[k]])),
    }))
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
  // options that depend on another switch (donut thickness needs "draw as donuts") are not shown until
  // it is on; a section with only those would be an empty heading
  const enabled = getEnabledOptions(config, { ...defaults, ...visualOptions }, mapping)
  const has = (c) => !!byCategory[c] && byCategory[c].some((id) => enabled[id])
  // options of the chart page that are on show (the search box is for long lists)
  const shownChartOptions = (byCategory.chart || []).filter((id) => enabled[id]).length
  const chartGroups = new Set((byCategory.chart || []).map((id) => config[id].group)).size

  // a chart with a "label" variable gets a switch for its names, unless it has its own
  const dataLabelsToggle =
    chart.dimensions.some((d) => d.id === 'label') && !config.showLabels && !!(mapping.label && mapping.label.value && mapping.label.value.length)

  const pages = {
    themes: (
      <>
        <ThemesPage style={style} setStyle={setStyle} />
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
          continuous={rendered ? rendered.continuous : false}
        />
        {has('colors') && <Section>{options('colors')}</Section>}
      </>
    ),
    text: (
      <>
        <TitlesSection style={style} setStyle={setStyle} />
        <TextSection style={style} setStyle={setStyle} />
        <NamesSection style={style} setStyle={setStyle} data={data} mapping={mapping} />
        {(has('text') || dataLabelsToggle) && (
          <Section title={t('insp.chartLabels')}>
            {dataLabelsToggle && (
              <ToggleField label={t('text.showDataLabels')} value={style.showDataLabels !== false} onChange={(v) => setStyle((prev) => ({ ...prev, showDataLabels: v }))} />
            )}
            {(!dataLabelsToggle || style.showDataLabels !== false) && options('text')}
          </Section>
        )}
      </>
    ),
    axes: (
      <>
        <AxesSection style={style} setStyle={setStyle} hasAxes={rendered ? rendered.hasAxes : undefined} />
        {has('axes') && <Section title={t('insp.chartAxes')}>{options('axes')}</Section>}
      </>
    ),
    legend: (
      <>
        <Section>{options('legend', { legendBeside: (style.legendPosition || 'right') === 'right' })}</Section>
        <LegendSection style={style} setStyle={setStyle} legendOn={(visualOptions.showLegend ?? defaults.showLegend) !== false} />
      </>
    ),
    marks: (
      <>
        <ShapesSection style={style} setStyle={setStyle} chartId={chart.metadata.id} categories={rendered && rendered.palette && rendered.palette.status !== 'continuous' ? rendered.palette.items : null} hasRects={rendered ? rendered.hasRects : undefined} hasFills={rendered ? rendered.hasFills : undefined} />
        {has('marks') && <Section title={t('insp.chartShapes')}>{options('marks')}</Section>}
      </>
    ),
    size: (
      <>
        <SizeSection visualOptions={visualOptions} setVisualOptions={setVisualOptions} />
        <Section title={t('insp.margins')}>
          <MarginsSection
            visualOptions={visualOptions}
            setVisualOptions={setVisualOptions}
            defaults={defaults}
            ids={byCategory.size || []}
          />
          {options('size', { exclude: SIZE_EXCLUDE })}
        </Section>
        <FrameSection style={style} setStyle={setStyle} />
      </>
    ),
    chart: has('chart') ? (
      <>
        {shownChartOptions > 5 && (
          <label className={I.search}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" />
            </svg>
            <input
              type="search"
              value={query}
              placeholder={t('insp.search')}
              aria-label={t('insp.search')}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
        {options('chart', { flat: chartGroups < 2, query })}
        {['igraphs.meanerror', 'rawgraphs.boxplot', 'rawgraphs.violinplot'].includes(chart.metadata.id) && (
          <StatsSection
            rows={rendered ? rendered.mappedData : null}
            test={visualOptions.sigTest ?? defaults.sigTest}
          />
        )}
        {chart.metadata.id === 'rawgraphs.barchart' &&
          barSets(data.dataset, mapping).map((set) => (
            <StatsSection
              key={set.name}
              rows={set.rows}
              test={visualOptions.sigTest ?? defaults.sigTest}
              title={set.name ? `${t('stats.title')} · ${set.name}` : undefined}
            />
          ))}
      </>
    ) : (
      <p className={S.small}>{t('insp.noOptions')}</p>
    ),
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
