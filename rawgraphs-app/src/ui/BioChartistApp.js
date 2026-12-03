import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { serializeProject, deserializeProject } from '@rawgraphs/rawgraphs-core'
import S from './ui.module.scss'
import baseCharts from '../charts'
import useDataLoader from '../hooks/useDataLoader'
import { LangContext, defaultLang, saveLang, translate } from '../biochartist/i18n'
import { profileColumns } from '../biochartist/columnProfile'
import { autoMapChart, buildDimensionMapping, retypeMapping } from '../biochartist/autoMap'
import { defaultVisualOptions } from '../biochartist/render'
import { DEFAULT_STYLE, styleDefault } from '../biochartist/globalStyle'
import { getExcelSession, setExcelSession, subscribeExcelSession } from '../biochartist/excelSession'
import { chartInfo } from '../biochartist/chartGuide'
import { diagnoseFit } from '../biochartist/fit'
import { analyzeStructure, matrixToListCsv } from '../biochartist/structure'
import { templateCsv } from '../biochartist/templates'
import { sampleName } from '../biochartist/samples'
import { analyzeTable } from '../biochartist/clean'
import {
  addColumn,
  addRow,
  applyCategoryPlan,
  dateTypeFor,
  deleteColumn,
  deleteRows,
  duplicateRows,
  insertColumn,
  remapColumns,
  renameColumn,
  setColumnType,
} from '../biochartist/dataOps'
import TopBar from './TopBar'
import Studio, { PaneHead } from './Studio'
import { StartPanel, SourceBar } from './StartPanel'
import { loadHomeTheme, saveHomeTheme } from '../biochartist/homeThemes'
import ChartStep from './ChartStep'
import ColumnsPane from './ColumnsPane'
import FitNotice from './FitNotice'
import DataGridEditor from './DataGridEditor'
import { Canvas, EDITOR_ICON } from './Canvas'
import { InspectorPane } from './Inspector'
import FigureEditor from './FigureEditor'
import TableEditor from './TableEditor'
import { TableInWindow, useTableWindow } from './TableWindow'
import TemplateDialog from './TemplateDialog'
import FormatDialog from './FormatDialog'
import CategoryDialog from './CategoryDialog'
import ExportDialog from './ExportDialog'
import { askFile } from './saveFile'
import { fillTurnedOnRanges } from '../biochartist/axisRange'
import { forgetAnnotations } from '../biochartist/annotations'
import { clockAtInput, emptyHistory, LOOK_PAUSE, pushUndo, recordNeeded, renameStyle, stepHistory } from '../biochartist/lookHistory'

// Test charts shipped with RAWGraphs are not useful to end users.
const charts = baseCharts.filter((c) => c && c.metadata && !/test|empty/i.test(c.metadata.id || ''))

const usesUnknownColumns = (mapping, dataTypes) =>
  Object.values(mapping || {}).some((m) => (m.value || []).some((c) => !(c in dataTypes)))

export default function BioChartistApp() {
  const loader = useDataLoader()
  const { data, userData, parseError, loading } = loader
  const [lang, setLangState] = useState(defaultLang)
  const [chart, setChart] = useState(null)
  const [mapping, setMapping] = useState({})
  const [visualOptions, setVisualOptions] = useState({})
  const [style, setStyle] = useState({ ...DEFAULT_STYLE })
  const [rendered, setRendered] = useState(null)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [dialog, setDialog] = useState(null) // {kind: 'export'|'template'|'format'|'category', ...}
  const [editorOpen, setEditorOpen] = useState(false)
  const closeEditor = useCallback(() => setEditorOpen(false), [])
  const [jump, setJump] = useState(null) // {cat}: a click on the figure opens that panel page
  const onPick = useCallback((cat) => setJump({ cat }), [])
  const preview = useRef(null) // live preview window for a second screen
  const [selectedCol, setSelectedCol] = useState(null)
  const [dragCol, setDragCol] = useState(null)
  const [history, setHistory] = useState(emptyHistory)
  const pendingTemplate = useRef(null)
  // chart chosen on the home screen before loading data
  const [picked, setPicked] = useState(null)
  const t = useCallback((k, v) => translate(lang, k, v), [lang])
  // the data table can fill the screen (table editor) or live in its own window
  const [tableEditorOpen, setTableEditorOpen] = useState(false)
  const closeTableEditor = useCallback(() => setTableEditorOpen(false), [])
  const onWindowBlocked = useCallback(() => window.alert(translate(lang, 'editor.previewBlocked')), [lang])
  const tableWin = useTableWindow(translate(lang, 'tableEditor.windowTitle'), onWindowBlocked)
  const closeTableWindow = tableWin.closeWindow
  // the data loader reports known problems as codes, to be shown in the UI language
  const PARSE_MESSAGES = { JSON_NOT_TABLE: 'data.jsonNotTable', PARSE_EMPTY: 'data.parseEmpty', PARSE_FAILED: 'data.parseFailed' }
  // ...or as a technical message, introduced as such
  const parseMessage = !parseError
    ? null
    : PARSE_MESSAGES[parseError]
      ? t(PARSE_MESSAGES[parseError])
      : t('data.parseError', { msg: String(parseError) })

  const setLang = (l) => {
    setLangState(l)
    saveLang(l)
  }
  const [homeTheme, setHomeThemeState] = useState(loadHomeTheme)
  const setHomeTheme = (id) => {
    setHomeThemeState(id)
    saveHomeTheme(id)
  }

  const profiles = useMemo(() => (data ? profileColumns(data.dataset, data.dataTypes) : null), [data])
  const fit = useMemo(() => (chart && data && profiles ? diagnoseFit(chart, data, profiles) : null), [chart, data, profiles])
  const structure = useMemo(() => (data ? analyzeStructure(data) : null), [data])
  // the loaded file (Excel sheet, CSV, pasted text): kept outside React, so
  // the sheet picker survives the start screen; followed here as state
  const [session, setSession] = useState(getExcelSession)
  useEffect(() => subscribeExcelSession(setSession), [])
  // merged cells are known exactly when the data comes from an Excel sheet
  const excelInfo = session && session.info
  const mergedCols = (excelInfo && excelInfo.mergedCols) || undefined
  const formatIssues = useMemo(
    () => (data && userData ? analyzeTable(userData, Object.keys(data.dataTypes), { mergedCols }) : []),
    [data, userData, mergedCols]
  )

  // New data replaces columns: keep the chart, but re-suggest its mapping.
  useEffect(() => {
    if (!data) return
    const tpl = pendingTemplate.current
    if (tpl) {
      pendingTemplate.current = null
      const next = {}
      Object.entries(tpl.map).forEach(([dimId, cols]) => {
        const dim = tpl.chart.dimensions.find((d) => d.id === dimId)
        if (dim && cols.every((c) => c in data.dataTypes)) {
          next[dimId] = buildDimensionMapping(dim, cols, data.dataTypes, (tpl.aggs || {})[dimId])
        }
      })
      setChart(tpl.chart)
      setMapping(next)
      setVisualOptions(defaultVisualOptions(tpl.chart, next))
      setGalleryOpen(false)
      return
    }
    if (!chart && picked) {
      const auto = autoMapChart(picked, data, profiles)
      setChart(picked)
      setMapping(auto.mapping)
      setVisualOptions(defaultVisualOptions(picked, auto.mapping))
      setPicked(null)
      setGalleryOpen(false)
      return
    }
    if (chart && usesUnknownColumns(mapping, data.dataTypes)) {
      setMapping(autoMapChart(chart, data, profiles).mapping)
    }
    if (selectedCol && !(selectedCol in data.dataTypes)) setSelectedCol(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  // ------------------------------------------------------------ data loading
  const clearHistory = () => {
    setHistory(emptyHistory())
    quiet(1500) // the new data takes a moment to arrive
  }
  // anything loaded from outside starts a fresh undo history
  const dataLoader = useMemo(
    () => ({
      ...loader,
      setUserInput: (...args) => {
        isExample.current = false
        clearHistory()
        loader.setUserInput(...args)
      },
      loadSample: (...args) => {
        clearHistory()
        loader.loadSample(...args)
      },
    }),
    [loader]
  )

  // ------------------------------------------------------------ data edits (undoable)
  // Rows change at once, but their types arrive when parsing ends: the types
  // of the last edit are kept here so a quick second edit (or its undo
  // snapshot) does not pair the new rows with the previous types.
  // `types: undefined` means "infer them again", as in replaceData.
  const latest = useRef({ types: null })
  useEffect(() => {
    latest.current = { types: data ? data.dataTypes : null }
  }, [data])
  const currentTypes = () => latest.current.types || data.dataTypes
  // the newest state, for handlers that a child kept from an older render
  const live = useRef({})
  live.current = { rows: userData, mapping, visualOptions, style, chart }
  const snapshot = (look) => {
    const s = live.current
    return { rows: s.rows, types: latest.current.types, mapping: s.mapping, visualOptions: s.visualOptions, style: s.style, chart: s.chart, look }
  }

  // ------------------------------------------------------------ look edits (undoable)
  // mapping, chart options and style go through these: each call that comes
  // after a pause saves the state as it was, so it can be brought back
  const lastLook = useRef(0)
  const restored = useRef(false) // a step was brought back and the user has not touched anything since
  useEffect(() => {
    // in the capture phase: before the handler that edits (or undoes again) runs
    const touched = () => {
      lastLook.current = clockAtInput(lastLook.current, restored.current)
      restored.current = false
    }
    window.addEventListener('pointerdown', touched, true)
    window.addEventListener('keydown', touched, true)
    return () => {
      window.removeEventListener('pointerdown', touched, true)
      window.removeEventListener('keydown', touched, true)
    }
  }, [])
  // After a chart pick, a data load, an undo... the colour scales and other
  // options adjust themselves from effects: that is not the user's doing, so
  // for a moment nothing is recorded (it joins the step that caused it).
  const quiet = (ms = LOOK_PAUSE) => {
    lastLook.current = Date.now() + ms
  }
  const recordLook = useCallback(() => {
    const now = Date.now()
    const fresh = recordNeeded(lastLook.current, now)
    lastLook.current = now
    if (!fresh) return
    const snap = snapshot(true)
    setHistory((h) => pushUndo(h, snap))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const setMappingU = useCallback((v) => { recordLook(); setMapping(v) }, [recordLook])
  const drawnSvg = useRef(null) // the figure on screen, to read its axes
  const setVisualOptionsU = useCallback(
    (v, meta) => {
      if (!(meta && meta.auto)) recordLook()
      // a range turned on by hand starts from the one the figure has now
      const drawn = drawnSvg.current
      setVisualOptions((prev) => {
        const next = typeof v === 'function' ? v(prev) : v
        return next && typeof next === 'object' ? fillTurnedOnRanges(prev, next, drawn) : next
      })
    },
    [recordLook]
  )
  const setStyleU = useCallback((v) => { recordLook(); setStyle(v) }, [recordLook])
  // a text edited on the canvas: an axis title is the axis' own, any other name goes to the figure's names
  const renameText = useCallback(
    ({ orig, axis, text }) => {
      recordLook()
      setStyle((prev) => renameStyle(prev, { orig, axis, text }))
    },
    [recordLook]
  )
  const setGroups = useCallback(
    (groups) => {
      recordLook()
      setStyle((prev) => ({ ...prev, groups }))
    },
    [recordLook]
  )
  const setLocked = useCallback(
    (locked) => {
      recordLook()
      setStyle((prev) => ({ ...prev, locked }))
    },
    [recordLook]
  )
  // annotations drawn, edited or deleted in the figure editor; a deleted one takes its moves and locks with it
  const setAnnotations = useCallback(
    (annotations) => {
      recordLook()
      setStyle((prev) => forgetAnnotations(prev, annotations))
    },
    [recordLook]
  )
  const moveLabels = useCallback(
    (labelOffsets) => {
      recordLook()
      setStyle((prev) => ({ ...prev, labelOffsets }))
    },
    [recordLook]
  )

  // merged cells listed by the Excel file stop matching once the columns change
  const followMergedCells = (types, renamed) => {
    const s = getExcelSession()
    if (!s || !s.info || !s.info.mergedCols) return
    const old = s.info.mergedCols
    let next = null // a reshape: the table is new, judge it by its shape
    if (renamed) next = old.map((c) => (c === renamed[0] ? renamed[1] : c))
    else if (types) next = old.filter((c) => c in types)
    if (next && next.length === old.length && next.every((c, i) => c === old[i])) return
    setExcelSession({ ...s, info: { ...s.info, mergedCols: next } })
  }

  const commit = (rows, types, nextMapping, renamed) => {
    setHistory((h) => pushUndo(h, snapshot()))
    quiet()
    followMergedCells(types, renamed)
    latest.current = { types }
    loader.replaceData(rows, types)
    if (nextMapping) setMapping(nextMapping)
  }
  const restore = (from, to) => {
    const back = stepHistory(history, from, to, snapshot())
    if (!back) return
    const prev = back.step
    setHistory(back.history)
    // what adjusts itself right after belongs to this step; the next thing the user does does not
    restored.current = true
    const dataChanges = prev.rows !== userData || prev.types !== latest.current.types
    quiet(dataChanges ? LOOK_PAUSE : 0)
    if (dataChanges) {
      latest.current = { types: prev.types }
      loader.replaceData(prev.rows, prev.types)
    }
    // mapping and chart options belong to the chart they were made for
    if (prev.chart === chart) {
      setMapping(prev.mapping)
      setVisualOptions(prev.visualOptions)
    }
    setStyle(prev.style)
  }
  const undo = () => restore('undo', 'redo')
  const redo = () => restore('redo', 'undo')

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || dialog) return
      const tag = (e.target.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) undo()
      else if (k === 'y' || (k === 'z' && e.shiftKey)) redo()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const ops = {
    editCells: (changes) => {
      const types = currentTypes()
      const cols = Object.keys(types)
      let rows = userData.slice()
      changes.forEach(({ r, col, value }) => {
        while (rows.length <= r) rows = addRow(rows, cols)
        rows[r] = { ...rows[r], [col]: value }
      })
      commit(rows, types)
    },
    addRow: () => commit(addRow(userData, Object.keys(currentTypes())), currentTypes()),
    deleteRows: (idx) => commit(deleteRows(userData, idx), currentTypes()),
    /** @returns {boolean} false when the name is taken (the editor shows the old one again) */
    rename: (from, to) => {
      const res = renameColumn(userData, currentTypes(), from, to)
      if (!res) {
        window.alert(t('col.nameTaken', { name: to }))
        return false
      }
      commit(res.rows, res.types, remapColumns(mapping, from, res.name), [from, res.name])
      setSelectedCol(res.name)
      return true
    },
    setType: (col, type) => {
      const types = currentTypes()
      const next = type === 'date' ? { ...types, [col]: dateTypeFor(userData, col) } : setColumnType(types, col, type)
      if (next === types) return
      commit(userData, next, retypeMapping(chart, mapping, col, next))
    },
    /** `confirmed`: the caller already asked (the table's column menu does, in its own window) */
    deleteColumn: (col, confirmed) => {
      if (!confirmed && !window.confirm(t('col.confirmDelete', { name: col }))) return
      const res = deleteColumn(userData, currentTypes(), col)
      commit(res.rows, res.types, remapColumns(mapping, col, null))
      setSelectedCol(null)
    },
    addColumn: () => {
      const res = addColumn(userData, currentTypes(), t('col.newName'))
      commit(res.rows, res.types)
      setSelectedCol(res.name)
    },
    insertColumn: (col, side) => {
      const types = currentTypes()
      const at = Object.keys(types).indexOf(col) + (side === 'right' ? 1 : 0)
      const res = insertColumn(userData, types, t('col.newName'), at)
      commit(res.rows, res.types)
      setSelectedCol(res.name)
    },
    insertRows: (at) => commit(addRow(userData, Object.keys(currentTypes()), at), currentTypes()),
    duplicateRows: (idx) => commit(duplicateRows(userData, idx), currentTypes()),
    editCategories: (col) => setDialog({ kind: 'category', col }),
  }

  // a chart whose shapes overlap starts with its own fill opacity: follow it while the user has not
  // moved the slider, so the control always shows what the figure is drawn with
  const baseOpacity = useRef(DEFAULT_STYLE.fillOpacity)
  const chartId = chart && chart.metadata.id
  useEffect(() => {
    const next = styleDefault('fillOpacity', chartId)
    const was = baseOpacity.current
    baseOpacity.current = next
    if (next !== was) setStyle((prev) => (Number(prev.fillOpacity) === was ? { ...prev, fillOpacity: next } : prev))
  }, [chartId])

  // ------------------------------------------------------------ chart
  const pickChart = useCallback((nextChart, nextMapping) => {
    // the look of the previous chart cannot be brought back on this one
    setHistory((h) => ({ undo: h.undo.filter((s) => !s.look), redo: h.redo.filter((s) => !s.look) }))
    lastLook.current = Date.now() + LOOK_PAUSE
    setChart(nextChart)
    setMapping(nextMapping)
    setVisualOptions(defaultVisualOptions(nextChart, nextMapping))
    setRendered(null)
    setGalleryOpen(false)
  }, [])

  const loadTemplate = (tplChart, table) => {
    pendingTemplate.current = { chart: tplChart, map: table.map }
    setExcelSession({ fileName: t('tpl.fileName', { name: chartInfo(tplChart, lang).name }), sheets: [], info: null })
    dataLoader.setUserInput(templateCsv(tplChart.metadata.id, lang), { type: 'paste' })
    setDialog(null)
  }

  // a new start forgets everything of the previous work, titles included
  // an example dataset opens the chart it was made for, variables chosen
  const loadExampleDataset = (sample, text) => {
    const sampleChart = charts.find((c) => c.metadata.id === sample.chartId)
    isExample.current = true
    pendingTemplate.current = sampleChart ? { chart: sampleChart, map: sample.map, aggs: sample.aggs } : null
    setExcelSession({ fileName: sampleName(sample, lang), sheets: [], info: null })
    setPicked(null)
    dataLoader.loadSample(text, sample.delimiter)
  }

  const reset = useCallback(() => {
    loader.resetDataLoader()
    setExcelSession(null)
    pendingTemplate.current = null
    setChart(null)
    setMapping({})
    setVisualOptions({})
    setStyle({ ...DEFAULT_STYLE })
    setRendered(null)
    setSelectedCol(null)
    setDragCol(null)
    setDialog(null)
    setGalleryOpen(false)
    setEditorOpen(false)
    setTableEditorOpen(false)
    closeTableWindow()
    setPicked(null)
    clearHistory()
  }, [loader, closeTableWindow])

  // ---- unsaved work: the browser asks before leaving a figure made from the person's own data
  const workNow = useRef({})
  workNow.current = { data, chart, mapping, visualOptions, style }
  const saved = useRef(null) // the state at the last save or open
  const isExample = useRef(false) // the data is one of the examples: nothing to lose
  const settleUntil = useRef(0) // a project just opened adjusts itself for a moment: that is not a change
  const markSaved = () => {
    saved.current = { ...workNow.current }
  }
  useEffect(() => {
    if (Date.now() < settleUntil.current) markSaved()
  }, [data, chart, mapping, visualOptions, style]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const warn = (e) => {
      const now = workNow.current
      const before = saved.current
      const changed = !before || ['data', 'chart', 'mapping', 'visualOptions', 'style'].some((k) => now[k] !== before[k])
      if (!now.chart || isExample.current || !changed) return
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const saveProject = async () => {
    const name = ((style.title || '').trim().replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60) || 'biochartist-project') + '.igraphs'
    // ask where first: the dialog needs the click; cancelling leaves everything as it was
    const target = await askFile({ name, ext: '.igraphs', mime: 'application/json', description: 'BioChartist' })
    if (!target) return
    const project = serializeProject({
      ...loader,
      data,
      currentChart: chart,
      mapping,
      visualOptions,
      customChart: undefined,
      styleOptions: style,
    })
    await target.write(new Blob([JSON.stringify(project)], { type: 'application/json' }))
    markSaved()
  }

  const openProject = (text, fileName) => {
    let project
    try {
      project = deserializeProject(text, charts)
    } catch (e) {
      // rawgraphs-core explains it in English and in technical terms
      console.warn(e)
      throw Object.assign(new Error(t('data.projectError')), { forUser: true })
    }
    clearHistory()
    // the project replaces whatever file was open before
    setExcelSession({ fileName: fileName || t('data.project'), sheets: [], info: null })
    pendingTemplate.current = null
    isExample.current = false
    settleUntil.current = Date.now() + 3000
    loader.hydrateFromSavedProject(project)
    setChart(project.currentChart)
    setMapping(project.mapping)
    setVisualOptions(project.visualOptions)
    setStyle({ ...DEFAULT_STYLE, ...(project.styleOptions || {}) })
    setRendered(null)
    setSelectedCol(null)
    setPicked(null)
    setGalleryOpen(false)
  }

  // the top bar's «Open project»: a bad file is reported in a message
  const openProjectFile = async (file) => {
    try {
      openProject(await file.text(), file.name)
    } catch (e) {
      window.alert(e && e.forUser ? e.message : t('data.parseError', { msg: (e && e.message) || String(e) }))
    }
  }

  const svg = rendered && rendered.rawViz && rendered.rawViz._node && rendered.rawViz._node.firstChild
  drawnSvg.current = svg
  const info = chart ? chartInfo(chart, lang) : null
  const sheetInfo = excelInfo

  // ------------------------------------------------------------ panes
  const columnsPane = data && profiles && (
    <ColumnsPane
      chart={chart}
      data={data}
      profiles={profiles}
      mapping={mapping}
      setMapping={setMappingU}
      selected={selectedCol}
      setSelected={setSelectedCol}
      dragCol={dragCol}
      onDrag={setDragCol}
      ops={ops}
      onAuto={() => setMappingU(autoMapChart(chart, data, profiles).mapping)}
      notice={
        chart &&
        fit &&
        fit.status !== 'ok' && (
          <FitNotice
            fit={fit}
            chart={chart}
            onReshape={(suggestion) => setDialog({ kind: 'format', suggestion })}
            onTemplate={() => setDialog({ kind: 'template', chartId: chart.metadata.id })}
          />
        )
      }
    />
  )

  const center =
    !chart || galleryOpen ? (
      <ChartStep
        charts={charts}
        data={data}
        profiles={profiles}
        style={style}
        onPick={pickChart}
        onTemplate={(chartId) => setDialog({ kind: 'template', chartId })}
        onClose={chart ? () => setGalleryOpen(false) : null}
      />
    ) : editorOpen ? (
      <p className={S.editorPlaceholder}>{t('editor.isOpen')}</p>
    ) : (
      <Canvas
        chart={chart}
        data={data}
        mapping={mapping}
        visualOptions={visualOptions}
        style={style}
        onRendered={setRendered}
        onOpenEditor={() => setEditorOpen(true)}
        onPick={onPick}
        onMoveLabels={moveLabels}
        onRenameText={renameText}
        onGroups={setGroups}
        onLock={setLocked}
      />
    )

  const onExport = svg ? () => setDialog({ kind: 'export' }) : null

  // the preview window shows a copy of the figure, refreshed after every change
  const writePreview = () => {
    const w = preview.current
    if (!w || w.closed || !svg) return
    const box = w.document.getElementById('figure')
    if (box) box.innerHTML = svg.outerHTML
  }
  const openPreview = () => {
    let w = preview.current
    if (!w || w.closed) {
      w = window.open('', 'biochartist-preview', 'popup,width=1000,height=760')
      if (!w) {
        window.alert(t('editor.previewBlocked'))
        return
      }
      w.document.title = t('editor.previewTitle')
      w.document.body.innerHTML = '<div id="figure"></div>'
      const css = w.document.createElement('style')
      css.textContent =
        'html,body{margin:0;height:100%;background:#e9ecf1}' +
        '#figure{height:100%;display:flex;align-items:center;justify-content:center}' +
        '#figure svg{max-width:96vw;max-height:96vh;width:auto;height:auto;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.12)}'
      w.document.head.appendChild(css)
      preview.current = w
    }
    writePreview()
    w.focus()
  }
  // BioChartist: only after a new drawing (it copied svg.outerHTML on every render of the app)
  useEffect(writePreview, [rendered]) // eslint-disable-line react-hooks/exhaustive-deps
  const inspectorPane = chart && (
    <InspectorPane
      chart={chart}
      data={data}
      mapping={mapping}
      visualOptions={visualOptions}
      setVisualOptions={setVisualOptionsU}
      style={style}
      setStyle={setStyleU}
      rendered={rendered}
      onExport={onExport}
      jump={jump}
    />
  )
  // while the editor is open it holds the only canvas and panel
  const showEditor = editorOpen && chart && !galleryOpen
  const inspector = chart ? (
    showEditor ? <p className={S.editorPlaceholder}>{t('editor.isOpen')}</p> : inspectorPane
  ) : (
    <div className={S.paneBody}>
      <p className={S.paneHint}>{t('pane.noChartStyle')}</p>
    </div>
  )

  const tableHead = (closed, toggle) => (
    <PaneHead
      title={t('pane.data')}
      extra={data ? t('data.summary', { rows: userData ? userData.length : 0, cols: Object.keys(data.dataTypes).length }) : ''}
      collapsed={closed}
      onToggle={toggle}
    >
      <SourceBar dataLoader={dataLoader} onReset={reset} summary="" />
      <button
        type="button"
        className={S.btnSm}
        onClick={() => setDialog({ kind: 'format', suggestion: fit && fit.reshape, initialKind: formatIssues.length ? 'clean' : null })}
      >
        ⇄ {t('reshape.button')}
      </button>
      <button
        type="button"
        className={`${S.zoomBtn} ${S.editorBtn}`}
        disabled={tableWin.open}
        onClick={() => setTableEditorOpen(true)}
        title={t('tableEditor.openHint')}
      >
        {EDITOR_ICON}
        {t('tableEditor.open')}
      </button>
    </PaneHead>
  )

  const dataNotices = data && (
    <>
      {parseMessage && <div className={`${S.notice} ${S.error}`}>{parseMessage}</div>}
      {sheetInfo && sheetInfo.detected && sheetInfo.skippedRows > 0 && (
        <div className={S.notice}>{t('data.skipped', { n: sheetInfo.skippedRows })}</div>
      )}
      {formatIssues.length > 0 && (
        <div className={`${S.notice} ${S.warn}`}>
          <span>
            {t('data.formatIssues', { n: formatIssues.length })}{' '}
            <span className={S.muted}>{formatIssues.map((i) => t('clean.' + i.id)).join(' · ')}</span>
          </span>
          <button
            type="button"
            className={`${S.btnSm} ${S.primary}`}
            onClick={() => setDialog({ kind: 'format', initialKind: 'clean' })}
          >
            {t('data.formatFix')}
          </button>
        </div>
      )}
      {sheetInfo && sheetInfo.hasMoreColumns && <div className={`${S.notice} ${S.warn}`}>{t('data.moreTables')}</div>}
      {structure && structure.matrix && (
        <div className={`${S.notice} ${S.warn}`}>
          <span>{t('data.matrix', { n: structure.matrix.size })}</span>
          <button
            type="button"
            className={`${S.btnSm} ${S.primary}`}
            onClick={() => {
              // the sheet info (skipped title rows, merged cells) described the matrix, not the list
              const s = getExcelSession()
              if (s) setExcelSession({ ...s, info: null })
              const headers = [t('matrix.source'), t('matrix.target'), t('matrix.value')]
              dataLoader.setUserInput(matrixToListCsv(data, structure.matrix, { headers }), { type: 'paste' })
            }}
          >
            {t('data.matrixConvert')}
          </button>
        </div>
      )}
    </>
  )

  const grid = data && userData && (
    <DataGridEditor
      rows={userData}
      types={data.dataTypes}
      errors={data.errors}
      selectedCol={selectedCol}
      onSelectCol={setSelectedCol}
      onDragCol={setDragCol}
      onEditCells={ops.editCells}
      onDeleteRows={ops.deleteRows}
      onAddRow={ops.addRow}
      onInsertRows={ops.insertRows}
      onDuplicateRows={ops.duplicateRows}
      onRenameColumn={ops.rename}
      onSetType={ops.setType}
      onInsertColumn={ops.insertColumn}
      onDeleteColumn={(col) => ops.deleteColumn(col, true)}
    />
  )
  const tableWithNotices = grid && (
    <div className={S.tablePane}>
      {dataNotices}
      {grid}
    </div>
  )
  const dataSummary = data ? t('data.summary', { rows: userData ? userData.length : 0, cols: Object.keys(data.dataTypes).length }) : ''
  const sessionFile = (getExcelSession() || {}).fileName
  // one grid at a time: in the studio's pane, full screen, or in its window
  const showTableEditor = tableEditorOpen && !!grid && !tableWin.open
  const table = tableWin.open ? (
    <TableInWindow onBack={tableWin.closeWindow} onFocus={tableWin.openWindow} />
  ) : showTableEditor ? (
    <p className={S.editorPlaceholder}>{t('tableEditor.isOpen')}</p>
  ) : (
    tableWithNotices
  )

  const hasData = !!data
  // the data is gone (new start): nothing left to show in the window
  useEffect(() => {
    if (!data) closeTableWindow()
  }, [data, closeTableWindow])
  return (
    <LangContext.Provider value={lang}>
      <div className={S.app}>
        <TopBar
          lang={lang}
          setLang={setLang}
          chartName={info && info.name}
          chartIcon={chart && chart.metadata.thumbnail}
          galleryOpen={galleryOpen || (hasData && !chart)}
          onGallery={hasData ? () => setGalleryOpen((v) => (chart ? !v : true)) : null}
          history={hasData ? { canUndo: history.undo.length > 0, canRedo: history.redo.length > 0, undo, redo } : null}
          onTemplates={() => setDialog({ kind: 'template', chartId: chart && chart.metadata.id })}
          canExport={!!svg}
          onExport={chart ? () => setDialog({ kind: 'export' }) : null}
          onSave={chart ? saveProject : null}
          onNew={hasData ? reset : null}
          onOpen={openProjectFile}
          homeTheme={hasData ? null : homeTheme}
          setHomeTheme={setHomeTheme}
        />
        {hasData ? (
          <Studio
            columns={columnsPane}
            center={center}
            inspector={inspector}
            table={table}
            tableHead={tableHead}
          />
        ) : (
          <main className={S.main}>
            {loading ? (
              <div className={S.page}>
                <p className={S.lead}>{t('data.loading')}</p>
              </div>
            ) : (
              <StartPanel
                charts={charts}
                dataLoader={dataLoader}
                onOpenProject={openProject}
                onTemplate={(chartId) => setDialog({ kind: 'template', chartId })}
                onSample={loadExampleDataset}
                picked={picked}
                setPicked={setPicked}
                loadError={parseMessage}
                theme={homeTheme}
              />
            )}
          </main>
        )}

        {showEditor && (
          <FigureEditor
            chartName={info && info.name}
            dialogOpen={!!dialog}
            onClose={closeEditor}
            onExport={onExport}
            onPreview={openPreview}
            history={hasData ? { canUndo: history.undo.length > 0, canRedo: history.redo.length > 0, undo, redo } : null}
            inspector={inspectorPane}
            canvas={
              <Canvas
                chart={chart}
                data={data}
                mapping={mapping}
                visualOptions={visualOptions}
                style={style}
                onRendered={setRendered}
                zoomLevels={[1, 2]}
                fitUp
                onPick={onPick}
                onMoveLabels={moveLabels}
        onRenameText={renameText}
        onGroups={setGroups}
        onLock={setLocked}
        onAnnotations={setAnnotations}
              />
            }
          />
        )}
        {showTableEditor && (
          <TableEditor
            fileName={sessionFile}
            summary={dataSummary}
            table={tableWithNotices}
            dialogOpen={!!dialog}
            onClose={closeTableEditor}
            onWindow={() => {
              setTableEditorOpen(false)
              tableWin.openWindow()
            }}
          >
            <button
              type="button"
              className={S.btn}
              onClick={() => setDialog({ kind: 'format', suggestion: fit && fit.reshape, initialKind: formatIssues.length ? 'clean' : null })}
            >
              ⇄ {t('reshape.button')}
            </button>
          </TableEditor>
        )}
        {tableWin.portal(
          <div className={S.tableWin}>
            <header className={S.tableWinHead}>
              <b>{t('tableEditor.title')}</b>
              <span className={S.muted}>
                {sessionFile ? sessionFile + ' · ' : ''}
                {dataSummary}
              </span>
            </header>
            <div className={S.tablePane}>{grid}</div>
          </div>
        )}
        {dialog && dialog.kind === 'export' && (
          <ExportDialog
            svg={svg}
            defaultName={(style.title || (info && info.name) || 'chart').replace(/[\\/:*?"<>|]+/g, '')}
            onClose={() => setDialog(null)}
          />
        )}
        {dialog && dialog.kind === 'template' && (
          <TemplateDialog
            charts={charts}
            initialChartId={dialog.chartId}
            confirmReplace={hasData}
            onLoad={loadTemplate}
            onClose={() => setDialog(null)}
          />
        )}
        {dialog && dialog.kind === 'format' && data && (
          <FormatDialog
            rows={userData}
            types={data.dataTypes}
            mergedCols={mergedCols}
            suggestion={dialog.suggestion}
            initialKind={dialog.initialKind}
            onApply={(rows, types) => {
              commit(rows, types)
              setDialog(null)
            }}
            onClose={() => setDialog(null)}
          />
        )}
        {dialog && dialog.kind === 'category' && data && (
          <CategoryDialog
            rows={userData}
            column={dialog.col}
            onApply={(plan, reorder) => {
              commit(applyCategoryPlan(userData, dialog.col, plan, reorder), data.dataTypes)
              setDialog(null)
            }}
            onClose={() => setDialog(null)}
          />
        )}
      </div>
    </LangContext.Provider>
  )
}
