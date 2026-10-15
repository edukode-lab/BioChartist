// Editable data table. Only the visible rows are drawn, so large sheets stay
// fast. Keyboard: arrows move, Enter/F2 or typing edits, Enter/Tab commit,
// Esc cancels, Delete clears. Cells copied in Excel can be pasted from the
// selected cell (rows are added when needed).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../igraphs/i18n'
import { typeOf } from '../igraphs/autoMap'
import { startColumnDrag } from './ColumnsPane'

const ROW_H = 28
const HEAD_H = 30
const OVERSCAN = 8
const NUM_W = 52
const TYPE_ICON = { number: '#', date: '◷', string: 'Aa', boolean: '±' }

const cellText = (v) => (v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v))

function columnWidths(rows, columns) {
  const sample = rows.slice(0, 200)
  return columns.map((c) => {
    let len = c.length + 3
    sample.forEach((r) => (len = Math.max(len, cellText(r[c]).length)))
    return Math.max(80, Math.min(260, len * 7.5 + 18))
  })
}

function parseClipboard(text) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n')
  return lines.map((l) => l.split('\t'))
}

export default function DataGridEditor({
  rows,
  types,
  errors,
  selectedCol,
  onSelectCol,
  onDragCol,
  onEditCells,
  onDeleteRows,
  onAddRow,
}) {
  const t = useT()
  const columns = useMemo(() => Object.keys(types), [types])
  const widths = useMemo(() => columnWidths(rows, columns), [rows, columns])
  const scroller = useRef(null)
  const [view, setView] = useState({ top: 0, height: 400 })
  const [active, setActive] = useState({ r: 0, c: 0 })
  const [editing, setEditingState] = useState(null)
  // the input may blur while unmounting after Enter: commit only once
  const editingRef = useRef(null)
  const setEditing = (v) => {
    editingRef.current = v
    setEditingState(v)
  }
  const [picked, setPicked] = useState(() => new Set())
  const lastPicked = useRef(null)

  const errorAt = useMemo(() => {
    const m = new Map()
    ;(errors || []).forEach((e) => m.set(e.row, e.error))
    return m
  }, [errors])

  // rows were added / deleted: keep selections inside the table
  useEffect(() => {
    setPicked(new Set())
    setActive((a) => ({ r: Math.min(a.r, Math.max(0, rows.length - 1)), c: Math.min(a.c, Math.max(0, columns.length - 1)) }))
  }, [rows.length, columns.length])

  useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return undefined
    const update = () => setView({ top: el.scrollTop, height: el.clientHeight })
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const first = Math.max(0, Math.floor(view.top / ROW_H) - OVERSCAN)
  const last = Math.min(rows.length, Math.ceil((view.top + view.height) / ROW_H) + OVERSCAN)

  const scrollIntoView = (r, c) => {
    const el = scroller.current
    if (!el) return
    const y = r * ROW_H
    if (y < el.scrollTop) el.scrollTop = y
    else if (y + ROW_H > el.scrollTop + el.clientHeight - HEAD_H) el.scrollTop = y + ROW_H - el.clientHeight + HEAD_H
    const x = NUM_W + widths.slice(0, c).reduce((a, b) => a + b, 0)
    if (x < el.scrollLeft + NUM_W) el.scrollLeft = x - NUM_W
    else if (x + widths[c] > el.scrollLeft + el.clientWidth) el.scrollLeft = x + widths[c] - el.clientWidth
  }

  const move = (dr, dc) => {
    setActive((a) => {
      const r = Math.min(rows.length - 1, Math.max(0, a.r + dr))
      const c = Math.min(columns.length - 1, Math.max(0, a.c + dc))
      scrollIntoView(r, c)
      return { r, c }
    })
  }

  const focusGrid = () => scroller.current && scroller.current.focus({ preventScroll: true })

  const commit = (dr = 0, dc = 0) => {
    const editing = editingRef.current
    if (!editing) return
    const old = cellText(rows[editing.r] && rows[editing.r][columns[editing.c]])
    if (editing.value !== old) onEditCells([{ r: editing.r, col: columns[editing.c], value: editing.value }])
    setEditing(null)
    focusGrid()
    if (dr || dc) move(dr, dc)
  }

  const startEdit = (r, c, value) => {
    setActive({ r, c })
    setEditing({ r, c, value: value ?? cellText(rows[r] && rows[r][columns[c]]) })
  }

  const onKeyDown = (e) => {
    if (editing || !rows.length) return
    const k = e.key
    if (k === 'ArrowDown') move(1, 0)
    else if (k === 'ArrowUp') move(-1, 0)
    else if (k === 'ArrowRight' || (k === 'Tab' && !e.shiftKey)) move(0, 1)
    else if (k === 'ArrowLeft' || (k === 'Tab' && e.shiftKey)) move(0, -1)
    else if (k === 'Enter' || k === 'F2') startEdit(active.r, active.c)
    else if (k === 'Delete' || k === 'Backspace') {
      if (picked.size) onDeleteRows(Array.from(picked))
      else onEditCells([{ r: active.r, col: columns[active.c], value: '' }])
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      startEdit(active.r, active.c, k)
    } else return
    e.preventDefault()
  }

  const onCopy = (e) => {
    if (editing || !rows.length) return
    e.clipboardData.setData('text/plain', cellText(rows[active.r][columns[active.c]]))
    e.preventDefault()
  }

  const onPaste = (e) => {
    if (editing) return
    const grid = parseClipboard(e.clipboardData.getData('text/plain'))
    if (!grid.length) return
    e.preventDefault()
    const changes = []
    grid.forEach((line, i) =>
      line.forEach((value, j) => {
        const c = active.c + j
        if (c < columns.length) changes.push({ r: active.r + i, col: columns[c], value: value.trim() })
      })
    )
    onEditCells(changes)
  }

  const pickRow = (r, e) => {
    setPicked((prev) => {
      const next = new Set(e.ctrlKey || e.metaKey ? prev : [])
      if (e.shiftKey && lastPicked.current != null) {
        const [a, b] = [Math.min(lastPicked.current, r), Math.max(lastPicked.current, r)]
        for (let i = a; i <= b; i++) next.add(i)
      } else if (prev.has(r) && (e.ctrlKey || e.metaKey)) next.delete(r)
      else next.add(r)
      return next
    })
    lastPicked.current = r
  }

  // jump to the next row with a value that does not match its column type
  const nextError = () => {
    const rowsWithError = Array.from(errorAt.keys()).sort((a, b) => a - b)
    if (!rowsWithError.length) return
    const r = rowsWithError.find((x) => x > active.r) ?? rowsWithError[0]
    const c = Math.max(0, columns.findIndex((col) => errorAt.get(r)[col]))
    setActive({ r, c })
    scrollIntoView(r, c)
    focusGrid()
  }

  const totalW = NUM_W + widths.reduce((a, b) => a + b, 0)
  const nErrors = errorAt.size

  return (
    <div className={S.grid}>
      <div className={S.gridBar}>
        <button type="button" className={S.btnSm} onClick={onAddRow}>
          + {t('grid.addRow')}
        </button>
        <button
          type="button"
          className={`${S.btnSm} ${S.danger}`}
          disabled={!picked.size}
          onClick={() => onDeleteRows(Array.from(picked))}
        >
          {t('grid.deleteRows', { n: picked.size })}
        </button>
        <span className={S.muted}>{t('grid.hint')}</span>
        {nErrors > 0 && (
          <button type="button" className={S.gridErrors} onClick={nextError} title={t('grid.nextError')}>
            ⚠ {t('grid.errors', { n: nErrors })} ›
          </button>
        )}
      </div>
      <div
        ref={scroller}
        className={S.gridScroll}
        tabIndex={0}
        onScroll={(e) => setView({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight })}
        onKeyDown={onKeyDown}
        onCopy={onCopy}
        onPaste={onPaste}
      >
        <table className={S.gridTable} style={{ width: totalW }}>
          <colgroup>
            <col style={{ width: NUM_W }} />
            {widths.map((w, i) => (
              <col key={columns[i]} style={{ width: w }} />
            ))}
          </colgroup>
          <thead>
            <tr style={{ height: HEAD_H }}>
              <th className={S.gridNum}>#</th>
              {columns.map((c, i) => {
                const type = typeOf(types[c])
                return (
                  <th
                    key={c}
                    draggable
                    onDragStart={(e) => startColumnDrag(e, c, onDragCol)}
                    onDragEnd={() => onDragCol(null)}
                    onClick={() => onSelectCol(selectedCol === c ? null : c)}
                    className={`${selectedCol === c ? S.gridColOn : ''} ${i === active.c ? S.gridColActive : ''}`}
                    title={`${c} · ${t('type.' + type)} — ${t('grid.headHint')}`}
                  >
                    <span className={S.gridType}>{TYPE_ICON[type] || 'Aa'}</span>
                    {c || '—'}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {first > 0 && <tr style={{ height: first * ROW_H }} aria-hidden="true" />}
            {rows.slice(first, last).map((row, k) => {
              const r = first + k
              const err = errorAt.get(r)
              return (
                <tr key={r} style={{ height: ROW_H }} className={picked.has(r) ? S.gridRowPicked : undefined}>
                  <td className={S.gridNum} onMouseDown={(e) => pickRow(r, e)} title={t('grid.pickRow')}>
                    {r + 1}
                  </td>
                  {columns.map((c, ci) => {
                    const isActive = active.r === r && active.c === ci
                    const isEditing = editing && editing.r === r && editing.c === ci
                    const bad = err && err[c]
                    const cls = [
                      typeOf(types[c]) === 'number' ? S.gridN : '',
                      isActive ? S.gridActive : '',
                      bad ? S.gridBad : '',
                      selectedCol === c ? S.gridColOn : '',
                    ].join(' ')
                    return (
                      <td
                        key={c}
                        className={cls}
                        title={bad ? t('grid.badCell', { type: t('type.' + typeOf(types[c])) }) : undefined}
                        onMouseDown={() => {
                          if (editing && !isEditing) commit()
                          setActive({ r, c: ci })
                        }}
                        onDoubleClick={() => startEdit(r, ci)}
                      >
                        {isEditing ? (
                          <input
                            autoFocus
                            className={S.gridInput}
                            value={editing.value}
                            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                            onBlur={() => commit()}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                commit(e.shiftKey ? -1 : 1, 0)
                              } else if (e.key === 'Tab') {
                                e.preventDefault()
                                commit(0, e.shiftKey ? -1 : 1)
                              } else if (e.key === 'Escape') {
                                setEditing(null)
                                focusGrid()
                              }
                            }}
                          />
                        ) : (
                          cellText(row[c])
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
            {last < rows.length && <tr style={{ height: (rows.length - last) * ROW_H }} aria-hidden="true" />}
          </tbody>
        </table>
        {!rows.length && <div className={S.gridEmpty}>{t('grid.empty')}</div>}
      </div>
    </div>
  )
}
