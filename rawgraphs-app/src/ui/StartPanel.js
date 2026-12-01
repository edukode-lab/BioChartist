// Home screen: load data (file, paste, examples) in one panel, and browse the
// charts below it ("start with this one" keeps the chart for when data arrives).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import {
  getExcelSession,
  setExcelSession,
  sheetToCsv,
  subscribeExcelSession,
} from '../biochartist/excelSession'
import { GOALS, chartInfo } from '../biochartist/chartGuide'
import { hasTemplate } from '../biochartist/templates'
import { SAMPLES, sampleName, samplesFor } from '../biochartist/samples'
import PasteZone from './PasteZone'
import { UploadIcon } from './ZoneIcons'
import HeroBackdrop from './HeroBackdrop'

const EXCEL_EXT = /\.(xlsx|xlsm|xlsb|xls|ods)$/i
const PROJECT_EXT = /\.(igraphs|rawgraphs|json)$/i

// a saved BioChartist / RAWGraphs project (a JSON object with a version and a chart)
const isProject = (text) => {
  try {
    const p = JSON.parse(text)
    return !!p && !Array.isArray(p) && typeof p === 'object' && 'version' in p && 'chart' in p
  } catch (e) {
    return false
  }
}

const GALLERY_ROWS = 3
const TABS =['file', 'paste', 'sample']

// drawn rather than typed: text glyphs come from different fonts and end up in different sizes
const TAB_ICONS = {
  file: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
    </>
  ),
  paste: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1" />
      <path d="M9 11h6M9 15h6" />
    </>
  ),
  sample: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" />,
}
const TabIcon = ({ id }) => (
  <svg
    className={S.homeTabIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {TAB_ICONS[id]}
  </svg>
)

const isTyping = (el) => {
  const tag = (el && el.tagName ? el.tagName : '').toLowerCase()
  return tag === 'input' || tag === 'textarea' || tag === 'select' || (el && el.isContentEditable)
}

export function StartPanel({ charts, dataLoader, onOpenProject, onTemplate, onSample, picked, setPicked, loadError, theme }) {
  const t = useT()
  const lang = useLang()
  const [tab, setTab] = useState('file')
  const [pasted, setPasted] = useState('')
  const [error, setError] = useState(null)
  const [goal, setGoal] = useState('all')
  const projectInput = useRef(null)
  const panel = useRef(null)
  // the gallery starts with its first rows; the rest is one click away
  const gridRef = useRef(null)
  const [cols, setCols] = useState(4)
  const [showAll, setShowAll] = useState(false)
  useEffect(() => {
    const el = gridRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => setCols(Math.max(1, getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const byId = useMemo(() => Object.fromEntries(charts.map((c) => [c.metadata.id, c])), [charts])
  // messages written for the user are shown as they are; technical ones are introduced
  const errorText = (e) => (e && e.forUser ? e.message : t('data.parseError', { msg: (e && e.message) || String(e) }))

  const readExcel = useCallback(
    async (file) => {
      const XLSX = await import('xlsx')
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true })
      const sheets = workbook.SheetNames.map((name) => {
        const ref = workbook.Sheets[name]['!ref']
        const range = ref ? XLSX.utils.decode_range(ref) : null
        return { name, rows: range ? range.e.r + 1 : 0, cols: range ? range.e.c + 1 : 0 }
      })
      // start on the largest sheet: it is usually the data, not a summary
      const first = [...sheets].sort((a, b) => b.rows * b.cols - a.rows * a.cols)[0]
      const { csv, info } = sheetToCsv(XLSX, workbook, first.name)
      setExcelSession({ XLSX, workbook, fileName: file.name, sheets, active: first.name, headerRow: null, info })
      dataLoader.setUserInput(csv, { type: 'upload' })
    },
    [dataLoader]
  )

  const onDrop = useCallback(
    async (files) => {
      if (!files.length) return
      const file = files[0]
      setError(null)
      try {
        if (EXCEL_EXT.test(file.name)) {
          await readExcel(file)
          return
        }
        const text = await file.text()
        if (PROJECT_EXT.test(file.name) && isProject(text)) {
          onOpenProject(text, file.name)
          return
        }
        setExcelSession({ fileName: file.name, sheets: [], info: null })
        dataLoader.setUserInput(text, { type: 'upload' })
      } catch (e) {
        setExcelSession(null)
        setError(errorText(e))
      }
    },
    [dataLoader, readExcel, onOpenProject]
  )
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({ onDrop, maxFiles: 1, noClick: true })

  // Ctrl+V anywhere on the page opens the paste preview
  useEffect(() => {
    const onPaste = (e) => {
      if (isTyping(e.target)) return
      const text = e.clipboardData && e.clipboardData.getData('text/plain')
      if (!text || !text.trim()) return
      e.preventDefault()
      setTab('paste')
      setPasted(text)
      panel.current && panel.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  // read with the separator the preview showed, so both see the same columns
  const usePasted = (text, separator) => {
    setExcelSession({ fileName: t('data.paste'), sheets: [], info: null })
    dataLoader.setUserInput(text, { type: 'paste' }, { separator })
  }

  const loadRawSample = async (sample) => {
    setError(null)
    try {
      const res = await fetch(sample.url)
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      onSample(sample, await res.text())
    } catch (e) {
      setError(errorText(e))
    }
  }

  const pick = (chart) => {
    setPicked(chart)
    panel.current && panel.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const entries = charts
    .map((chart) => ({ chart, info: chartInfo(chart, lang) }))
    .sort((a, b) => a.info.rank - b.info.rank || a.info.name.localeCompare(b.info.name, lang))
  const goals = GOALS.filter((g) => entries.some((e) => e.info.goals.includes(g)))
  const filtered = entries.filter((e) => goal === 'all' || e.info.goals.includes(goal))
  const limit = cols * GALLERY_ROWS
  const shown = showAll ? filtered : filtered.slice(0, limit)
  const hiddenCount = filtered.length - shown.length
  const pickedInfo = picked ? chartInfo(picked, lang) : null
  // every dataset shipped with the app, in the gallery's order
  const order = new Map(entries.map((e, i) => [e.chart.metadata.id, i]))
  const samples = SAMPLES.filter((s) => byId[s.chartId]).sort(
    (a, b) => order.get(a.chartId) - order.get(b.chartId) || sampleName(a, lang).localeCompare(sampleName(b, lang), lang)
  )

  return (
    <div className={S.home}>
      <section className={`${S.homeHero} ${S['hero_' + theme]}`}>
        <HeroBackdrop theme={theme} />
        <h1 className={S.homeTitle}>
          {t('home.title1')} <em>{t('home.title2')}</em>
        </h1>
        <p className={S.homeLead}>{t('home.lead')}</p>
      </section>

      <section className={S.homePanel} ref={panel}>
        <div className={S.homeTabs} role="tablist">
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? S.homeTabOn : undefined}
              onClick={() => setTab(id)}
            >
              <TabIcon id={id} /> {t('home.' + id)}
            </button>
          ))}
        </div>

        {picked && (
          <div className={S.picked}>
            <img src={picked.metadata.thumbnail} alt="" />
            <span>{t('home.picked', { name: pickedInfo.name })}</span>
            <button type="button" className={S.iconBtn} onClick={() => setPicked(null)} aria-label={t('home.unpick')} title={t('home.unpick')}>
              ✕
            </button>
          </div>
        )}
        {(error || loadError) && (
          <div className={`${S.notice} ${S.error}`} style={{ margin: '12px 18px 0' }}>
            {error || loadError}
          </div>
        )}

        <div className={S.homeBody}>
          {tab === 'file' && (
            <>
              <div {...getRootProps({ className: `${S.bigDrop} ${isDragActive ? S.bigDropActive : ''}` })}>
                <input {...getInputProps()} />
                <div className={S.zoneInner}>
                  <div className={S.zoneIcon} aria-hidden="true">
                    <UploadIcon />
                  </div>
                  <b className={S.zoneTitle}>{isDragActive ? t('home.dropActive') : t('home.drop')}</b>
                  <div className={S.small}>
                    {t('home.or')}{' '}
                    <button type="button" className={S.link} onClick={open}>
                      {t('home.browse')}
                    </button>{' '}
                    ·{' '}
                    <button type="button" className={S.link} onClick={() => projectInput.current && projectInput.current.click()}>
                      {t('home.openProject')}
                    </button>
                  </div>
                </div>
              </div>
              <p className={S.homeHint}>{t('home.pasteAnywhere')}</p>
              <input
                ref={projectInput}
                type="file"
                accept=".igraphs,.rawgraphs,.json"
                hidden
                onChange={async (e) => {
                  const file = e.target.files && e.target.files[0]
                  if (!file) return
                  try {
                    onOpenProject(await file.text(), file.name)
                  } catch (err) {
                    setError(errorText(err))
                  }
                  e.target.value = ''
                }}
              />
            </>
          )}

          {tab === 'paste' && <PasteZone text={pasted} setText={setPasted} onUse={usePasted} />}

          {tab === 'sample' && (
            <>
              <p className={S.small} style={{ marginTop: 0 }}>
                {t('home.samplesLead')}
              </p>
              <p className={S.moreSamples}>{t('home.moreSamples', { n: samples.length })}</p>
              <ul className={S.sampleList}>
                {samples.map((s) => (
                  <li key={s.url + s.chartId}>
                    <button type="button" className={S.sampleItem} onClick={() => loadRawSample(s)}>
                      <img src={byId[s.chartId].metadata.thumbnail} alt="" />
                      <span>
                        <b>{sampleName(s, lang)}</b>
                        <small>
                          {chartInfo(byId[s.chartId], lang).name}
                          {s.source ? ` · ${s.source}` : ''}
                        </small>
                      </span>
                      <span aria-hidden="true">›</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className={S.homeSection}>
        <h2 className={S.homeH2}>{t('chart.title')}</h2>
        <p className={S.homeSub}>{t('home.galleryLead')}</p>
        <div className={S.chips} role="tablist">
          {['all', ...goals].map((g) => (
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
        <div className={S.homeGrid} ref={gridRef}>
          {shown.map(({ chart, info }) => {
            const id = chart.metadata.id
            const on = picked && picked.metadata.id === id
            return (
              <article key={id} className={`${S.homeCard} ${on ? S.homeCardOn : ''}`}>
                <div className={S.homeArt}>
                  <img src={chart.metadata.thumbnail} alt="" loading="lazy" />
                </div>
                <div className={S.homeCardBody}>
                  <b>{info.name}</b>
                  <span>{info.purpose}</span>
                  <div className={S.homeCardActions}>
                    <button type="button" className={`${S.btnSm} ${S.primary}`} onClick={() => pick(chart)}>
                      {t('home.start')}
                    </button>
                    {samplesFor(id).length > 0 && (
                      <button type="button" className={S.btnSm} onClick={() => loadRawSample(samplesFor(id)[0])}>
                        ▶ {t('home.seeExample')}
                      </button>
                    )}
                    {hasTemplate(id) && (
                      <button type="button" className={S.btnSm} onClick={() => onTemplate(id)}>
                        ⤓ {t('home.template')}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
        {filtered.length > limit && (
          <div className={S.homeMore}>
            <button type="button" className={S.btn} aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? t('home.showLess') : t('home.showAll', { n: hiddenCount })} <span aria-hidden="true">{showAll ? '▴' : '▾'}</span>
            </button>
          </div>
        )}
      </section>

      <section className={S.homeGuide}>
        <div className={S.guideCard}>
          <h3>
            <span className={S.guideOk}>✓</span>
            {t('home.do')}
          </h3>
          <table className={S.miniTable}>
            <thead>
              <tr>
                <th>{t('guide.species')}</th>
                <th>{t('guide.locality')}</th>
                <th>{t('guide.date')}</th>
                <th>{t('guide.abundance')}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Especie alfa</td><td>Sitio A</td><td>2025-03-03</td><td>12</td></tr>
              <tr><td>Especie beta</td><td>Sitio A</td><td>2025-03-03</td><td>7</td></tr>
              <tr><td>Especie alfa</td><td>Sitio B</td><td>2025-04-14</td><td>21</td></tr>
            </tbody>
          </table>
        </div>
        <div className={S.guideCard}>
          <h3>
            <span className={S.guideNo}>✕</span>
            {t('home.dont')}
          </h3>
          <table className={S.miniTable}>
            <thead>
              <tr>
                <th colSpan={2} className={S.miniBad}>{t('guide.survey')}</th>
                <th>{t('guide.abundShort')}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Especie alfa</td><td>Sitio A</td><td>12</td></tr>
              <tr><td>Especie beta</td><td /><td>7</td></tr>
              <tr><td className={S.miniBad}>TOTAL</td><td /><td className={S.miniBad}>19</td></tr>
            </tbody>
          </table>
          <p className={S.small}>{t('home.dontNote')}</p>
        </div>
      </section>

      <footer className={S.homeFoot}>
        <span>🔒 {t('app.privacy')}</span>
        <span>{t('app.credits')}</span>
      </footer>
    </div>
  )
}

// ---------------------------------------------------------------- loaded state
export function SourceBar({ dataLoader, onReset, summary }) {
  const t = useT()
  const [session, setSession] = useState(getExcelSession())
  useEffect(() => subscribeExcelSession(setSession), [])

  const load = (sheet, headerRow) => {
    const { csv, info } = sheetToCsv(session.XLSX, session.workbook, sheet, headerRow)
    setExcelSession({ ...session, active: sheet, headerRow, info })
    dataLoader.setUserInput(csv, { type: 'upload' })
  }
  const info = session && session.info
  // typed header row: loaded on Enter or when leaving the field, not on every
  // key (typing "12" would first load row 1)
  const [rowDraft, setRowDraft] = useState('')
  useEffect(() => setRowDraft(info ? String(info.headerRow + 1) : ''), [info])
  const commitRow = () => {
    const v = parseInt(rowDraft, 10)
    if (v >= 1 && v - 1 !== info.headerRow) load(session.active, v - 1)
    else setRowDraft(String(info.headerRow + 1))
  }

  return (
    <div className={S.dataBar}>
      <div className={S.dataMeta}>
        <span className={S.fileName}>{(session && session.fileName) || t('data.paste')}</span>
        {session && session.sheets && session.sheets.length > 1 && (
          <label className={S.inline}>
            {t('data.sheet')}
            <select className={S.select} value={session.active} onChange={(e) => load(e.target.value, null)}>
              {session.sheets.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.rows}×{s.cols})
                </option>
              ))}
            </select>
          </label>
        )}
        {info && (
          <label className={S.inline}>
            {t('data.headerRow')}
            <input
              className={`${S.input} ${S.num}`}
              type="number"
              min="1"
              value={rowDraft}
              onChange={(e) => setRowDraft(e.target.value)}
              onBlur={commitRow}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
                if (e.key === 'Escape') setRowDraft(String(info.headerRow + 1))
              }}
            />
          </label>
        )}
        <span className={S.muted}>{summary}</span>
      </div>
      <button type="button" className={S.btn} onClick={onReset}>
        {t('data.change')}
      </button>
    </div>
  )
}
