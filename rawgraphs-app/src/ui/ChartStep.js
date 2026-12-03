import React, { useEffect, useMemo, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import { GOALS, chartInfo } from '../biochartist/chartGuide'
import { autoMapChart } from '../biochartist/autoMap'
import { renderThumbnail, thumbStyle } from '../biochartist/render'
import { analyzeStructure } from '../biochartist/structure'
import { dimensionName } from '../biochartist/dimensionHelp'

const PREVIEW_ROWS = 2000
// BioChartist: charts that draw one element per row and took over a second for 2 000 rows (jsdom,
// docs/AUDIT-2026-12.md §3) preview fewer, so the grid of thumbnails is not held up by them
const HEAVY_PREVIEW_ROWS = 500
const HEAVY = new Set([
  'rawgraphs.beeswarm',
  'rawgraphs.bubblechart',
  'rawgraphs.convexhull',
  'rawgraphs.radarchart',
  'rawgraphs.slopechart',
  'rawgraphs.voronoidiagram',
  'igraphs.doseresponse',
  'igraphs.forestplot',
  'igraphs.pyramid',
  'igraphs.regdiag',
  'igraphs.scattermatrix',
])

// Thumbnails are drawn one at a time so the page stays responsive.
let queue = Promise.resolve()
function enqueue(task) {
  queue = queue.then(
    () =>
      new Promise((resolve) =>
        setTimeout(() => {
          try {
            task()
          } finally {
            resolve()
          }
        }, 10)
      )
  )
}

function ChartThumb({ chart, data, mapping, style, lang, onError }) {
  const ref = useRef(null)
  const errorRef = useRef(onError)
  errorRef.current = onError
  const [state, setState] = useState('waiting')
  // the previews follow the colours of the figure; a new object with the same values does not redraw them
  const styleKey = JSON.stringify(thumbStyle(style))

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    let alive = true
    let started = false
    const start = () => {
      if (started || !alive) return
      started = true
      observer.disconnect()
      enqueue(() => {
        if (!alive) return
        const { error, message } = renderThumbnail(node, chart, data, mapping, JSON.parse(styleKey), lang)
        setState(error || message ? 'error' : 'done')
        // a chart that only writes a notice does not suit these data: it moves to the charts that do not fit
        if ((error || message) && errorRef.current) errorRef.current(error, message)
      })
    }
    // the ones in view first; the rest when the browser has nothing else to do, so that a chart
    // that does not suit the data moves to its section without waiting for a scroll
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) start()
    }, { rootMargin: '200px' })
    observer.observe(node)
    const later = typeof window.requestIdleCallback === 'function'
    const idle = later ? window.requestIdleCallback(start, { timeout: 6000 }) : window.setTimeout(start, 2500)
    return () => {
      alive = false
      observer.disconnect()
      if (later) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [chart, data, mapping, styleKey, lang])

  return (
    <div className={S.thumb}>
      <div ref={ref} style={{ width: '100%', height: '100%' }} />
      {state !== 'done' && (
        <div className={S.thumbMsg}>
          <img src={chart.metadata.thumbnail} alt="" />
        </div>
      )}
    </div>
  )
}

export default function ChartStep({ charts, data, profiles, style, onPick, onTemplate, onClose }) {
  const t = useT()
  const lang = useLang()
  const [goal, setGoal] = useState('all')
  const [failed, setFailed] = useState({})
  const [showOthers, setShowOthers] = useState(false)

  const sample = useMemo(
    () =>
      data.dataset.length > PREVIEW_ROWS
        ? { ...data, dataset: data.dataset.slice(0, PREVIEW_ROWS) }
        : data,
    [data]
  )
  const heavySample = useMemo(
    () =>
      data.dataset.length > HEAVY_PREVIEW_ROWS
        ? { ...data, dataset: data.dataset.slice(0, HEAVY_PREVIEW_ROWS) }
        : data,
    [data]
  )

  const recommended = useMemo(() => {
    const s = analyzeStructure(data)
    return new Set(s.suggestions.filter((x) => x.score >= 0.7).map((x) => x.chartId))
  }, [data])

  const autos = useMemo(
    () => charts.map((chart) => ({ chart, auto: autoMapChart(chart, data, profiles) })),
    [charts, data, profiles]
  )
  const entries = autos.map((e) => ({ ...e, info: chartInfo(e.chart, lang) }))

  const inGoal = (e) => goal === 'all' || e.info.goals.includes(goal)
  const drawable = (e) => e.auto.ready && !failed[e.chart.metadata.id]
  const byRecommendation = (a, b) => {
    const ra = recommended.has(a.chart.metadata.id) ? 0 : 1
    const rb = recommended.has(b.chart.metadata.id) ? 0 : 1
    return ra - rb || a.info.rank - b.info.rank
  }
  const good = entries.filter((e) => drawable(e) && e.auto.quality === 'good' && inGoal(e)).sort(byRecommendation)
  const possible = entries.filter((e) => drawable(e) && e.auto.quality !== 'good' && inGoal(e)).sort(byRecommendation)
  const others = entries.filter((e) => !drawable(e) && inGoal(e))
  const goalsWithCharts = GOALS.filter((g) => entries.some((e) => drawable(e) && e.info.goals.includes(g)))

  const card = ({ chart, auto, info }) => (
    <button key={chart.metadata.id} type="button" className={S.chartCard} onClick={() => onPick(chart, auto.mapping)}>
      <ChartThumb
        chart={chart}
        data={HEAVY.has(chart.metadata.id) ? heavySample : sample}
        mapping={auto.mapping}
        style={style}
        lang={lang}
        onError={(error, message) => setFailed((f) => ({ ...f, [chart.metadata.id]: message || true }))}
      />
      <div className={S.cardBody}>
        <div className={S.cardName}>
          {info.name}
          {auto.quality === 'good' && recommended.has(chart.metadata.id) && (
            <span className={`${S.badge} ${S.badgeRec}`}>{t('chart.recommended')}</span>
          )}
        </div>
        <div className={S.cardPurpose}>{info.purpose}</div>
      </div>
    </button>
  )

  return (
    <div className={S.gallery}>
      <div className={S.galleryHead}>
        <h1 className={S.h1}>{t('chart.title')}</h1>
        {onClose && (
          <button type="button" className={S.btn} onClick={onClose}>
            ← {t('chart.back')}
          </button>
        )}
      </div>
      <p className={S.lead}>{t('chart.subtitle')}</p>

      <div className={S.chips} role="tablist">
        {['all', ...goalsWithCharts].map((g) => (
          <button
            key={g}
            type="button"
            role="tab"
            aria-selected={goal === g}
            className={`${S.chip} ${goal === g ? S.chipOn : ''}`}
            onClick={() => setGoal(g)}
          >
            {t('goal.' + g)}
          </button>
        ))}
      </div>

      {good.length === 0 && <div className={`${S.notice} ${S.warn}`}>{t('chart.none')}</div>}
      <div className={S.chartGrid}>{good.map(card)}</div>

      {possible.length > 0 && (
        <>
          <h2 className={S.section}>{t('chart.possible')}</h2>
          <p className={S.muted} style={{ marginTop: -6, marginBottom: 12 }}>
            {t('chart.possibleHint')}
          </p>
          <div className={S.chartGrid}>{possible.map(card)}</div>
        </>
      )}

      {data.dataset.length > HEAVY_PREVIEW_ROWS && (
        <p className={S.small} style={{ marginTop: 12 }}>
          {t('chart.sample', { n: PREVIEW_ROWS, m: HEAVY_PREVIEW_ROWS })}
        </p>
      )}

      {others.length > 0 && (
        <>
          <button type="button" className={`${S.section} ${S.link}`} onClick={() => setShowOthers((v) => !v)}>
            {showOthers ? '▾' : '▸'} {t('chart.others', { n: others.length })}
          </button>
          {showOthers && (
            <div className={S.chartGrid}>
              {others.map(({ chart, auto, info }) => (
                <div key={chart.metadata.id} className={`${S.chartCard} ${S.chartCardOff}`}>
                  <div className={S.thumb}>
                    <img src={chart.metadata.thumbnail} alt="" />
                  </div>
                  <div className={S.cardBody}>
                    <div className={S.cardName}>{info.name}</div>
                    <div className={S.cardPurpose}>{info.purpose}</div>
                    <span className={S.badgeMissing}>
                      {failed[chart.metadata.id]
                        ? typeof failed[chart.metadata.id] === 'string'
                          ? failed[chart.metadata.id]
                          : t('chart.failed')
                        : t('chart.missing', {
                            dims: auto.missing.map((d) => dimensionName(d, lang)).join(', '),
                          })}
                    </span>
                    <div className={S.cardActions}>
                      <button type="button" className={S.link} onClick={() => onPick(chart, auto.mapping)}>
                        {t('chart.tryAnyway')}
                      </button>
                      <button type="button" className={S.link} onClick={() => onTemplate(chart.metadata.id)}>
                        {t('fit.template')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
