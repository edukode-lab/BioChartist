import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { serializeProject, deserializeProject } from '@rawgraphs/rawgraphs-core'
import S from './ui.module.scss'
import baseCharts from '../charts'
import useDataLoader from '../hooks/useDataLoader'
import { LangContext, defaultLang, saveLang, translate } from '../igraphs/i18n'
import { profileColumns } from '../igraphs/columnProfile'
import { autoMapChart, buildDimensionMapping } from '../igraphs/autoMap'
import { defaultVisualOptions } from '../igraphs/render'
import { DEFAULT_STYLE } from '../igraphs/globalStyle'
import { getExcelSession, setExcelSession } from '../igraphs/excelSession'
import { chartInfo } from '../igraphs/chartGuide'
import { diagnoseFit } from '../igraphs/fit'
import { analyzeStructure, matrixToListCsv } from '../igraphs/structure'
import { templateCsv, templateTable } from '../igraphs/templates'
import { analyzeTable } from '../igraphs/clean'
import {
  addColumn,
  addRow,
  applyCategoryPlan,
  dateTypeFor,
  deleteColumn,
  deleteRows,
  remapColumns,
  renameColumn,
  setColumnType,
} from '../igraphs/dataOps'
import TopBar from './TopBar'
import Studio, { PaneHead } from './Studio'
import { StartPanel, SourceBar } from './StartPanel'
import ChartStep from './ChartStep'
import ColumnsPane from './ColumnsPane'
import MappingPanel from './MappingPanel'
import FitNotice from './FitNotice'
import DataGridEditor from './DataGridEditor'
import { Canvas, InspectorPane } from './Canvas'
import TemplateDialog from './TemplateDialog'
import FormatDialog from './FormatDialog'
import CategoryDialog from './CategoryDialog'
import ExportDialog, { downloadText } from './ExportDialog'

// Test charts shipped with RAWGraphs are not useful to end users.
const charts = baseCharts.filter((c) => c && c.metadata && !/test|empty/i.test(c.metadata.id || ''))
const HISTORY = 40

const usesUnknownColumns = (mapping, dataTypes) =>
  Object.values(mapping || {}).some((m) => (m.value || []).some((c) => !(c in dataTypes)))

export default function IGraphsApp() {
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
  const [selectedCol, setSelectedCol] = useState(null)
  const [dragCol, setDragCol] = useState(null)
  const [history, setHistory] = useState({ undo: [], redo: [] })
  const pendingTemplate = useRef(null)
  // chart chosen on the home screen before loading data
  const [picked, setPicked] = useState(null)
  const t = useCallback((k, v) => translate(lang, k, v), [lang])

  const setLang = (l) => {
    setLangState(l)
    saveLang(l)
  }

  const profiles = useMemo(() => (data ? profileColumns(data.dataset, data.dataTypes) : null), [data])
  const fit = useMemo(() => (chart && data && profiles ? diagnoseFit(chart, data, profiles) : null), [chart, data, profiles])
  const structure = useMemo(() => (data ? analyzeStructure(data) : null), [data])
  // merged cells are known exactly when the data comes from an Excel sheet
  const excelInfo = getExcelSession() && getExcelSession().info
  const mergedCols = (excelInfo && excelInfo.mergedCols) || undefined
  const formatIssues = useMemo(
    () => (data && userData ? analyzeTable(userData, Object.keys(data.dataTypes), { mergedCols }) : []),
    [data, userData, mergedCols]
  )
  const used = useMemo(() => new Set(Object.values(mapping).flatMap((m) => m.value || [])), [mapping])

  // New data replaces columns: keep the chart, but re-suggest its mapping.
  useEffect(() => {
    if (!data) return
    const tpl = pendingTemplate.current
    if (tpl) {
      pendingTemplate.current = null
      const next = {}
      Object.entries(tpl.map).forEach(([dimId, cols]) => {
        const dim = tpl.chart.dimensions.find((d) => d.id === dimId)
        if (dim && cols.every((c) => c in data.dataTypes)) next[dimId] = buildDimensionMapping(dim, cols, data.dataTypes)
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
  const clearHistory = () => setHistory({ undo: [], redo: [] })
  // anything loaded from outside starts a fresh undo history
  const dataLoader = useMemo(
    () => ({
      ...loader,
      setUserInput: (...args) => {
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
  const snapshot = () => ({ rows: userData, types: data.dataTypes, mapping })
  const commit = (rows, types, nextMapping) => {
    setHistory((h) => ({ undo: [...h.undo, snapshot()].slice(-HISTORY), redo: [] }))
    loader.replaceData(rows, types)
    if (nextMapping) setMapping(nextMapping)
  }
  const restore = (from, to) => {
    const stack = history[from]
    if (!stack.length) return
    const prev = stack[stack.length - 1]
    setHistory({ [from]: stack.slice(0, -1), [to]: [...history[to], snapshot()] })
    loader.replaceData(prev.rows, prev.types)
    setMapping(prev.mapping)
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
      const cols = Object.keys(data.dataTypes)
      let rows = userData.slice()
      changes.forEach(({ r, col, value }) => {
        while (rows.length <= r) rows = addRow(rows, cols)
        rows[r] = { ...rows[r], [col]: value }
      })
      commit(rows, data.dataTypes)
    },
    addRow: () => commit(addRow(userData, Object.keys(data.dataTypes)), data.dataTypes),
    deleteRows: (idx) => commit(deleteRows(userData, idx), data.dataTypes),
    rename: (from, to) => {
      const res = renameColumn(userData, data.dataTypes, from, to)
      if (!res) {
        window.alert(t('col.nameTaken', { name: to }))
        return
      }
      commit(res.rows, res.types, remapColumns(mapping, from, res.name))
      setSelectedCol(res.name)
    },
    setType: (col, type) => {
      const next = type === 'date' ? { ...data.dataTypes, [col]: dateTypeFor(userData, col) } : setColumnType(data.dataTypes, col, type)
      commit(userData, next, remapColumns(mapping, col, col))
    },
    deleteColumn: (col) => {
      if (!window.confirm(t('col.confirmDelete', { name: col }))) return
      const res = deleteColumn(userData, data.dataTypes, col)
      commit(res.rows, res.types, remapColumns(mapping, col, null))
      setSelectedCol(null)
    },
    addColumn: () => {
      const res = addColumn(userData, data.dataTypes, t('col.newName'))
      commit(res.rows, res.types)
      setSelectedCol(res.name)
    },
    editCategories: (col) => setDialog({ kind: 'category', col }),
  }

  // ------------------------------------------------------------ chart
  const pickChart = useCallback((nextChart, nextMapping) => {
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

  const reset = useCallback(() => {
    loader.resetDataLoader()
    setExcelSession(null)
    setChart(null)
    setMapping({})
    setRendered(null)
    setSelectedCol(null)
    setGalleryOpen(false)
    setPicked(null)
    clearHistory()
  }, [loader])

  const saveProject = () => {
    const project = serializeProject({
      ...loader,
      data,
      currentChart: chart,
      mapping,
      visualOptions,
      customChart: undefined,
      styleOptions: style,
    })
    downloadText(JSON.stringify(project), 'igraphs-project.igraphs')
  }

  const openProject = (text) => {
    const project = deserializeProject(text, charts)
    clearHistory()
    loader.hydrateFromSavedProject(project)
    setChart(project.currentChart)
    setMapping(project.mapping)
    setVisualOptions(project.visualOptions)
    setStyle({ ...DEFAULT_STYLE, ...(project.styleOptions || {}) })
    setGalleryOpen(false)
  }

  const svg = rendered && rendered.rawViz && rendered.rawViz._node && rendered.rawViz._node.firstChild
  const info = chart ? chartInfo(chart, lang) : null
  const session = getExcelSession()
  const sheetInfo = session && session.info

  // ------------------------------------------------------------ panes
  const columnsPane = data && profiles && (
    <>
      <PaneHead title={t('pane.columns')} extra={Object.keys(data.dataTypes).length} />
      <ColumnsPane
        data={data}
        profiles={profiles}
        selected={selectedCol}
        setSelected={setSelectedCol}
        used={used}
        onDrag={setDragCol}
        ops={ops}
      />
    </>
  )

  const variablesPane = (
    <>
      <PaneHead title={t('pane.variables')} />
      <div className={S.paneBody}>
        {chart && data && profiles ? (
          <>
            <div className={S.chartHead}>
              <div className={S.cardName}>
                <span style={{ fontSize: 15 }}>{info.name}</span>
                <button type="button" className={S.link} onClick={() => setGalleryOpen(true)}>
                  {t('edit.changeChart')}
                </button>
              </div>
              <div className={S.cardPurpose}>{info.purpose}</div>
            </div>
            <MappingPanel
              chart={chart}
              data={data}
              profiles={profiles}
              mapping={mapping}
              setMapping={setMapping}
              dragCol={dragCol}
              onAuto={() => setMapping(autoMapChart(chart, data, profiles).mapping)}
              notice={
                <FitNotice
                  fit={fit}
                  chart={chart}
                  onReshape={(suggestion) => setDialog({ kind: 'format', suggestion })}
                  onTemplate={() => setDialog({ kind: 'template', chartId: chart.metadata.id })}
                />
              }
            />
          </>
        ) : (
          <p className={S.paneHint}>{t('pane.noChart')}</p>
        )}
      </div>
    </>
  )

  const center =
    !chart || galleryOpen ? (
      <ChartStep
        charts={charts}
        data={data}
        profiles={profiles}
        onPick={pickChart}
        onTemplate={(chartId) => setDialog({ kind: 'template', chartId })}
        onClose={chart ? () => setGalleryOpen(false) : null}
      />
    ) : (
      <Canvas chart={chart} data={data} mapping={mapping} visualOptions={visualOptions} style={style} onRendered={setRendered} />
    )

  const inspector = chart ? (
    <div className={S.paneBody}>
      <InspectorPane
        chart={chart}
        data={data}
        mapping={mapping}
        visualOptions={visualOptions}
        setVisualOptions={setVisualOptions}
        style={style}
        setStyle={setStyle}
        rendered={rendered}
      />
    </div>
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
    </PaneHead>
  )

  const dataNotices = data && (
    <>
      {parseError && <div className={`${S.notice} ${S.error}`}>{t('data.parseError', { msg: String(parseError) })}</div>}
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
            onClick={() => dataLoader.setUserInput(matrixToListCsv(data, structure.matrix), { type: 'paste' })}
          >
            {t('data.matrixConvert')}
          </button>
        </div>
      )}
    </>
  )

  const table = data && userData && (
    <div className={S.tablePane}>
      {dataNotices}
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
      />
    </div>
  )

  const hasData = !!data
  return (
    <LangContext.Provider value={lang}>
      <div className={S.app}>
        <TopBar
          lang={lang}
          setLang={setLang}
          chartName={info && info.name}
          chartIcon={chart && chart.metadata.icon}
          galleryOpen={galleryOpen || (hasData && !chart)}
          onGallery={hasData ? () => setGalleryOpen((v) => (chart ? !v : true)) : null}
          history={hasData ? { canUndo: history.undo.length > 0, canRedo: history.redo.length > 0, undo, redo } : null}
          onTemplates={() => setDialog({ kind: 'template', chartId: chart && chart.metadata.id })}
          canExport={!!svg}
          onExport={chart ? () => setDialog({ kind: 'export' }) : null}
          onSave={chart ? saveProject : null}
          onNew={hasData ? reset : null}
        />
        {hasData ? (
          <Studio
            columns={columnsPane}
            variables={variablesPane}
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
                onExample={(exChart) => loadTemplate(exChart, templateTable(exChart.metadata.id, lang))}
                picked={picked}
                setPicked={setPicked}
                loadError={parseError ? String(parseError) : null}
              />
            )}
          </main>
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
