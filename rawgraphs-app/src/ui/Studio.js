// Studio layout: every part visible at once, each pane resizable by dragging
// its border (double-click a border to restore its size).
//
//  ┌ columns ─┬──────────────┬ style ─┐
//  ├ variables┤    chart     │        │
//  ├──────────┴──────────────┤        │
//  │ data table              │        │
//  └─────────────────────────┴────────┘
import React, { useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../igraphs/i18n'
import { Gutter, usePaneSize } from './Splitter'

const BAR = 34 // height of a collapsed pane header

function loadFlag(key) {
  try {
    return window.localStorage.getItem('ig-pane-' + key) === '1'
  } catch (e) {
    return false
  }
}
function saveFlag(key, v) {
  try {
    window.localStorage.setItem('ig-pane-' + key, v ? '1' : '0')
  } catch (e) {
    // not critical
  }
}

export function PaneHead({ title, extra, children, collapsed, onToggle }) {
  const t = useT()
  return (
    <div className={S.paneHead}>
      <h2 className={S.paneTitle}>
        {title}
        {extra && <span className={S.paneExtra}>{extra}</span>}
      </h2>
      <div className={S.paneTools}>
        {children}
        {onToggle && (
          <button
            type="button"
            className={S.iconBtn}
            onClick={onToggle}
            aria-expanded={!collapsed}
            title={collapsed ? t('pane.expand') : t('pane.collapse')}
          >
            {collapsed ? '▴' : '▾'}
          </button>
        )}
      </div>
    </div>
  )
}

export default function Studio({ columns, variables, center, inspector, table, tableHead }) {
  const t = useT()
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1400
  const [left, setLeft, resetLeft] = usePaneSize('left', 300, 200, Math.max(320, vw * 0.45))
  const [right, setRight, resetRight] = usePaneSize('right', 380, 300, Math.max(400, vw * 0.45))
  const [bottom, setBottom, resetBottom] = usePaneSize('bottom', Math.round(vh * 0.3), 120, Math.max(200, vh - 220))
  const [colsH, setColsH, resetColsH] = usePaneSize('columns', Math.round(vh * 0.28), 80, Math.max(120, vh - 260))
  const [tableClosed, setTableClosed] = useState(() => loadFlag('table-closed'))
  const toggleTable = () => {
    setTableClosed((v) => {
      saveFlag('table-closed', !v)
      return !v
    })
  }

  return (
    <div
      className={S.studio}
      style={{
        '--left': left + 'px',
        '--right': right + 'px',
        '--bottom': (tableClosed ? BAR : bottom) + 'px',
        '--cols': colsH + 'px',
      }}
    >
      <aside className={S.paneLeft}>
        <section className={S.pane}>{columns}</section>
        <Gutter direction="y" size={colsH} setSize={setColsH} reset={resetColsH} label={t('pane.resize')} />
        <section className={S.pane}>{variables}</section>
      </aside>
      <Gutter direction="x" size={left} setSize={setLeft} reset={resetLeft} label={t('pane.resize')} className={S.gutterLeft} />
      <main className={S.center}>{center}</main>
      <Gutter direction="x" sign={-1} size={right} setSize={setRight} reset={resetRight} label={t('pane.resize')} className={S.gutterRight} />
      <aside className={`${S.pane} ${S.paneRight}`}>{inspector}</aside>
      {tableClosed ? (
        <div className={S.gutterBottom} />
      ) : (
        <Gutter direction="y" sign={-1} size={bottom} setSize={setBottom} reset={resetBottom} label={t('pane.resize')} className={S.gutterBottom} />
      )}
      <section className={`${S.pane} ${S.paneBottom}`}>
        {tableHead(tableClosed, toggleTable)}
        {!tableClosed && table}
      </section>
    </div>
  )
}
