// Editable data table. Only the visible rows are drawn, so large sheets stay
// fast. Keyboard: arrows move (with Shift they select a range), Enter/F2 or
// typing edits, Enter/Tab commit, Esc cancels, Delete clears, Ctrl+C / Ctrl+X
// copy / cut the range, Ctrl+F / Ctrl+H find and replace. Cells copied in Excel
// can be pasted from the selected cell (rows are added when needed). Each column
// header has a menu (rename, type, insert, delete); rows can be inserted and
// duplicated from the bar.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { typeOf } from '../biochartist/autoMap'
import { findMatches, replaceInText } from '../biochartist/dataOps'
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

// text of a block of cells as Excel expects it: tabs between cells, lines between rows
const clipText = (rows, columns, rowIdx, colIdx) =>
  rowIdx.map((r) => colIdx.map((c) => cellText(rows[r][columns[c]]).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n')
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const TYPES = ['string', 'number', 'date']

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
  onInsertRows,
  onDuplicateRows,
  onRenameColumn,
  onSetType,
  onInsertColumn,
  onDeleteColumn,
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
  // the other corner of a selected range (the active cell is the first one); null = a single cell
  const [anchor, setAnchor] = useState(null)
  const dragging = useRef(false)
  const [menu, setMenu] = useState(null) // { col, x, y }: the open column menu
  const [find, setFind] = useState(null) // the find and replace panel, when open

  const errorAt = useMemo(() => {
    const m = new Map()
    ;(errors || []).forEach((e) => m.set(e.row, e.error))
    return m
  }, [errors])

  // rows were added / deleted: keep selections inside the table
  useEffect(() => {
    setPicked(new Set())
    setAnchor(null)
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

  // a new active cell; with `extend` the old one becomes the corner of a selected range
  const goto = (r, c, extend = false) => {
    setActive({ r, c })
    setAnchor(extend ? anchor || active : null)
  }
  const move = (dr, dc, extend = false) => {
    const r = Math.min(rows.length - 1, Math.max(0, active.r + dr))
    const c = Math.min(columns.length - 1, Math.max(0, active.c + dc))
    scrollIntoView(r, c)
    goto(r, c, extend)
  }
  const range = anchor
    ? { r1: Math.min(anchor.r, active.r), r2: Math.max(anchor.r, active.r), c1: Math.min(anchor.c, active.c), c2: Math.max(anchor.c, active.c) }
    : null
  const inRange = (r, c) => !!range && r >= range.r1 && r <= range.r2 && c >= range.c1 && c <= range.c2
  // the rows an action works on: the picked rows, else the selected range, else the active row
  const targetRows = () => (picked.size ? Array.from(picked).sort((a, b) => a - b) : range ? span(range.r1, range.r2) : [active.r])
  const clearCells = () => {
    const rr = range ? span(range.r1, range.r2) : [active.r]
    const cc = range ? span(range.c1, range.c2) : [active.c]
    onEditCells(rr.flatMap((r) => cc.map((c) => ({ r, col: columns[c], value: '' }))))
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
    setAnchor(null)
    setEditing({ r, c, value: value ?? cellText(rows[r] && rows[r][columns[c]]) })
  }

  const onKeyDown = (e) => {
    if (editing) return
    const k = e.key
    const mod = e.ctrlKey || e.metaKey
    if (mod && (k === 'f' || k === 'F' || k === 'h' || k === 'H')) {
      e.preventDefault()
      openFind()
      return
    }
    if (!rows.length) return
    if (mod && (k === 'a' || k === 'A')) {
      setActive({ r: rows.length - 1, c: columns.length - 1 })
      setAnchor({ r: 0, c: 0 })
    } else if (k === 'ArrowDown') move(1, 0, e.shiftKey)
    else if (k === 'ArrowUp') move(-1, 0, e.shiftKey)
    else if (k === 'ArrowRight' || (k === 'Tab' && !e.shiftKey)) move(0, 1, e.shiftKey && k !== 'Tab')
    else if (k === 'ArrowLeft' || (k === 'Tab' && e.shiftKey)) move(0, -1, e.shiftKey && k !== 'Tab')
    else if (k === 'Enter' || k === 'F2') startEdit(active.r, active.c)
    else if (k === 'Escape' && range) {
      setAnchor(null)
    } else if (k === 'Delete' || k === 'Backspace') {
      if (picked.size) onDeleteRows(Array.from(picked))
      else clearCells()
    } else if (k.length === 1 && !mod && !e.altKey) {
      startEdit(active.r, active.c, k)
    } else return
    e.preventDefault()
  }

  // what Ctrl+C takes: the picked rows, else the selected range, else the active cell
  const copiedText = () => {
    if (picked.size) return clipText(rows, columns, targetRows(), span(0, columns.length - 1))
    if (range) return clipText(rows, columns, span(range.r1, range.r2), span(range.c1, range.c2))
    return clipText(rows, columns, [active.r], [active.c])
  }
  const onCopy = (e) => {
    if (editing || !rows.length) return
    e.clipboardData.setData('text/plain', copiedText())
    e.preventDefault()
  }
  const onCut = (e) => {
    if (editing || !rows.length) return
    e.clipboardData.setData('text/plain', copiedText())
    e.preventDefault()
    if (!picked.size) clearCells()
  }

  const onPaste = (e) => {
    if (editing) return
    const grid = parseClipboard(e.clipboardData.getData('text/plain'))
    if (!grid.length) return
    e.preventDefault()
    const r0 = range ? range.r1 : active.r
    const c0 = range ? range.c1 : active.c
    const changes = []
    grid.forEach((line, i) =>
      line.forEach((value, j) => {
        const c = c0 + j
        if (c < columns.length) changes.push({ r: r0 + i, col: columns[c], value: value.trim() })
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
    goto(r, c)
    scrollIntoView(r, c)
    focusGrid()
  }

  // ------------------------------------------------------------ find and replace
  const findInput = useRef(null)
  const openFind = () => {
    if (find) {
      findInput.current && findInput.current.focus()
      return
    }
    setFind({ query: '', replacement: '', matchCase: false, wholeCell: false, scopeCol: null, cur: 0, done: null })
  }
  const opts = find && { matchCase: find.matchCase, wholeCell: find.wholeCell }
  const matches = useMemo(
    () => (find && find.query ? findMatches(rows, find.scopeCol ? [find.scopeCol] : columns, find.query, opts) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, columns, find && find.query, find && find.matchCase, find && find.wholeCell, find && find.scopeCol]
  )
  const foundAt = useMemo(() => new Set(matches.map((m) => m.r + '|' + m.col)), [matches])
  const cur = matches.length ? Math.min(find.cur, matches.length - 1) : -1
  const curMatch = cur >= 0 ? matches[cur] : null

  const showMatch = (i) => {
    if (!matches.length) return
    const k = (i + matches.length) % matches.length
    const m = matches[k]
    const c = columns.indexOf(m.col)
    setFind((f) => ({ ...f, cur: k, done: null }))
    goto(m.r, c)
    scrollIntoView(m.r, c)
  }
  // typing in the box or changing an option jumps to the first match
  useEffect(() => {
    if (find && find.query && matches.length) {
      const m = matches[0]
      const c = columns.indexOf(m.col)
      setFind((f) => ({ ...f, cur: 0 }))
      goto(m.r, c)
      scrollIntoView(m.r, c)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [find && find.query, find && find.matchCase, find && find.wholeCell, find && find.scopeCol])

  const replaceOne = () => {
    if (!curMatch) return
    const text = replaceInText(cellText(rows[curMatch.r][curMatch.col]), find.query, find.replacement, opts)
    onEditCells([{ r: curMatch.r, col: curMatch.col, value: text }])
    // a replacement that still contains the text must not trap the next click on the same cell
    const again = findMatches([{ [curMatch.col]: text }], [curMatch.col], find.query, opts).length > 0
    setFind((f) => ({ ...f, cur: again ? cur + 1 : cur, done: null }))
    findInput.current && findInput.current.focus()
  }
  const replaceAll = () => {
    if (!matches.length) return
    const changes = matches.map((m) => ({ r: m.r, col: m.col, value: replaceInText(cellText(rows[m.r][m.col]), find.query, find.replacement, opts) }))
    onEditCells(changes)
    setFind((f) => ({ ...f, cur: 0, done: changes.length }))
    // the button just turned off: keep the focus in the panel so Escape closes only the panel
    findInput.current && findInput.current.focus()
  }
  const setFindField = (patch) => setFind((f) => ({ ...f, ...patch }))
  const closeFind = () => {
    setFind(null)
    focusGrid()
  }
  const onFindKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeFind()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      showMatch(cur + (e.shiftKey ? -1 : 1))
    }
  }

  // ------------------------------------------------------------ column menu
  const openMenu = (col, el) => {
    const box = el.getBoundingClientRect()
    const win = el.ownerDocument.defaultView
    setMenu({ col, x: Math.max(4, Math.min(box.left, win.innerWidth - 252)), y: box.bottom + 2 })
  }

  const totalW = NUM_W + widths.reduce((a, b) => a + b, 0)
  const nErrors = errorAt.size

  return (
    <div className={S.grid}>
      <div className={S.gridBar}>
        <button type="button" className={S.btnSm} onClick={onAddRow} title={t('grid.addRowHint')}>
          + {t('grid.addRow')}
        </button>
        {onInsertRows && (
          <>
            <button
              type="button"
              className={S.btnSm}
              disabled={!rows.length}
              onClick={() => {
                const at = targetRows()[0]
                onInsertRows(at)
                goto(at, active.c)
              }}
              title={t('grid.insertAboveHint')}
            >
              ↑ {t('grid.insertAbove')}
            </button>
            <button
              type="button"
              className={S.btnSm}
              disabled={!rows.length}
              onClick={() => {
                const at = targetRows().pop() + 1
                onInsertRows(at)
                goto(at, active.c)
              }}
              title={t('grid.insertBelowHint')}
            >
              ↓ {t('grid.insertBelow')}
            </button>
          </>
        )}
        {onDuplicateRows && (
          <button type="button" className={S.btnSm} disabled={!rows.length} onClick={() => onDuplicateRows(targetRows())} title={t('grid.duplicateHint')}>
            ⧉ {t('grid.duplicate')}
          </button>
        )}
        <button
          type="button"
          className={`${S.btnSm} ${S.danger}`}
          disabled={!picked.size}
          onClick={() => onDeleteRows(Array.from(picked))}
        >
          {t('grid.deleteRows', { n: picked.size })}
        </button>
        <button type="button" className={`${S.btnSm} ${find ? S.btnOn : ''}`} onClick={() => (find ? closeFind() : openFind())} title={t('find.hint')}>
          ⌕ {t('find.button')}
        </button>
        <span className={S.muted}>{t('grid.hint')}</span>
        {nErrors > 0 && (
          <button type="button" className={S.gridErrors} onClick={nextError} title={t('grid.nextError')}>
            ⚠ {t('grid.errors', { n: nErrors })} ›
          </button>
        )}
      </div>
      {find && (
        <div
          className={S.findPanel}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              closeFind()
            }
          }}
        >
          <div className={S.findRow}>
            <input
              ref={findInput}
              autoFocus
              className={S.input}
              value={find.query}
              placeholder={t('find.find')}
              onChange={(e) => setFindField({ query: e.target.value, done: null })}
              onKeyDown={onFindKey}
            />
            <button type="button" className={S.btnSm} disabled={!matches.length} onClick={() => showMatch(cur - 1)} title={t('find.prev')}>
              ‹
            </button>
            <button type="button" className={S.btnSm} disabled={!matches.length} onClick={() => showMatch(cur + 1)} title={t('find.next')}>
              ›
            </button>
            <span className={S.muted}>
              {find.done != null
                ? t('find.replaced', { n: find.done })
                : !find.query
                  ? ''
                  : matches.length
                    ? t('find.count', { i: cur + 1, n: matches.length })
                    : t('find.none')}
            </span>
            <button type="button" className={S.iconBtn} onClick={closeFind} aria-label={t('find.close')} title={t('find.close')}>
              ✕
            </button>
          </div>
          <div className={S.findRow}>
            <input
              className={S.input}
              value={find.replacement}
              placeholder={t('find.replaceWith')}
              onChange={(e) => setFindField({ replacement: e.target.value, done: null })}
              onKeyDown={onFindKey}
            />
            <button type="button" className={S.btnSm} disabled={!curMatch} onClick={replaceOne}>
              {t('find.replace')}
            </button>
            <button type="button" className={S.btnSm} disabled={!matches.length} onClick={replaceAll}>
              {t('find.replaceAll')}
            </button>
            <label className={S.findOpt}>
              <input type="checkbox" checked={find.matchCase} onChange={(e) => setFindField({ matchCase: e.target.checked })} /> {t('find.matchCase')}
            </label>
            <label className={S.findOpt}>
              <input type="checkbox" checked={find.wholeCell} onChange={(e) => setFindField({ wholeCell: e.target.checked })} /> {t('find.wholeCell')}
            </label>
            <label className={S.findOpt}>
              <input
                type="checkbox"
                checked={!!find.scopeCol}
                onChange={(e) => setFindField({ scopeCol: e.target.checked ? columns[active.c] : null })}
              />{' '}
              {find.scopeCol ? t('find.onlyColumn', { name: find.scopeCol }) : t('find.onlyThisColumn')}
            </label>
          </div>
        </div>
      )}
      <div
        ref={scroller}
        className={S.gridScroll}
        tabIndex={0}
        onScroll={(e) => setView({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight })}
        onKeyDown={onKeyDown}
        onCopy={onCopy}
        onCut={onCut}
        onPaste={onPaste}
        onMouseUp={() => (dragging.current = false)}
        onMouseLeave={() => (dragging.current = false)}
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
                    onContextMenu={(e) => {
                      if (!onRenameColumn) return
                      e.preventDefault()
                      openMenu(c, e.currentTarget)
                    }}
                  >
                    <span className={S.gridType}>{TYPE_ICON[type] || 'Aa'}</span>
                    {c || '—'}
                    {onRenameColumn && (
                      <button
                        type="button"
                        className={S.gridColBtn}
                        aria-label={t('colMenu.open')}
                        title={t('colMenu.open')}
                        onClick={(e) => {
                          e.stopPropagation()
                          openMenu(c, e.currentTarget.parentNode)
                        }}
                      >
                        ▾
                      </button>
                    )}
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
                      !isActive && inRange(r, ci) ? S.gridRange : '',
                      foundAt.has(r + '|' + c) ? (curMatch && curMatch.r === r && curMatch.col === c ? S.gridFoundCur : S.gridFound) : '',
                      bad ? S.gridBad : '',
                      selectedCol === c ? S.gridColOn : '',
                    ].join(' ')
                    return (
                      <td
                        key={c}
                        className={cls}
                        title={bad ? t('grid.badCell', { type: t('type.' + typeOf(types[c])) }) : undefined}
                        onMouseDown={(e) => {
                          if (editing && !isEditing) commit()
                          if (isEditing || e.button !== 0) return
                          goto(r, ci, e.shiftKey)
                          dragging.current = true
                        }}
                        onMouseEnter={() => {
                          if (dragging.current && !(active.r === r && active.c === ci)) goto(r, ci, true)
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
                                e.preventDefault()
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
      {menu && columns.includes(menu.col) && (
        <ColumnMenu
          col={menu.col}
          type={typeOf(types[menu.col])}
          x={menu.x}
          y={menu.y}
          columns={columns}
          onClose={() => setMenu(null)}
          onRename={onRenameColumn}
          onSetType={onSetType}
          onInsert={onInsertColumn}
          onDelete={onDeleteColumn}
        />
      )}
    </div>
  )
}

// The menu of a column header: rename, type, insert a column on either side, delete.
function ColumnMenu({ col, type, x, y, columns, onClose, onRename, onSetType, onInsert, onDelete }) {
  const t = useT()
  const box = useRef(null)
  const [draft, setDraft] = useState(col)
  const [taken, setTaken] = useState(false)
  const [sure, setSure] = useState(false)

  useEffect(() => {
    setDraft(col)
    setTaken(false)
    setSure(false)
  }, [col])
  // a click outside or Escape closes it (Escape does not also close the editor behind)
  useEffect(() => {
    const doc = box.current.ownerDocument
    const away = (e) => !box.current.contains(e.target) && onClose()
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    doc.addEventListener('mousedown', away)
    doc.addEventListener('keydown', key)
    return () => {
      doc.removeEventListener('mousedown', away)
      doc.removeEventListener('keydown', key)
    }
  }, [onClose])

  const rename = () => {
    const name = draft.trim()
    if (!name || name === col) return setDraft(col)
    if (columns.includes(name)) return setTaken(true)
    if (onRename(col, name) !== false) onClose()
  }
  return (
    <div ref={box} className={S.colMenu} style={{ left: x, top: y }} role="menu">
      <label className={S.colMenuLabel}>
        {t('col.name')}
        <input
          autoFocus
          className={S.input}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setTaken(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              rename()
            }
          }}
          onBlur={() => draft.trim() && draft.trim() !== col && !taken && rename()}
        />
      </label>
      {taken && <p className={S.colMenuError}>{t('col.nameTaken', { name: draft.trim() })}</p>}
      <label className={S.colMenuLabel}>
        {t('col.type')}
        <select className={S.select} value={type} onChange={(e) => onSetType(col, e.target.value)}>
          {TYPES.map((k) => (
            <option key={k} value={k}>
              {t('type.' + k)}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className={S.colMenuItem} onClick={() => { onInsert(col, 'left'); onClose() }}>
        ⇤ {t('colMenu.insertLeft')}
      </button>
      <button type="button" className={S.colMenuItem} onClick={() => { onInsert(col, 'right'); onClose() }}>
        ⇥ {t('colMenu.insertRight')}
      </button>
      {sure ? (
        <button type="button" className={`${S.colMenuItem} ${S.colMenuDanger}`} onClick={() => { onDelete(col); onClose() }}>
          ✕ {t('colMenu.confirmDelete', { name: col })}
        </button>
      ) : (
        <button type="button" className={`${S.colMenuItem} ${S.colMenuDanger}`} onClick={() => setSure(true)}>
          ✕ {t('col.delete')}
        </button>
      )}
    </div>
  )
}
