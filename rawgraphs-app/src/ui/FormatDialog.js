// Format assistant: clean a messy sheet and change its layout, with a live
// preview of the result before applying it.
//  - clean:     empty rows/columns, two-row headers, merged cells, totals, numbers as text
//  - toLong:    several columns with the same measure become rows
//  - toWide:    the values of a category become columns
//  - transpose: rows become columns
import React, { useEffect, useMemo, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { typeOf } from '../biochartist/autoMap'
import { AGGREGATIONS, longToWide, wideToLong } from '../biochartist/reshape'
import { analyzeTable, applyFixes, transpose } from '../biochartist/clean'

const PREVIEW = 6
const PREVIEW_COLS = 40 // a transposed long table can have thousands of columns
const KINDS = ['clean', 'toLong', 'toWide', 'transpose']

function Checks({ options, value, onChange, disabled = [] }) {
  return (
    <div className={S.checks}>
      {options.map((c) => (
        <label key={c} className={disabled.includes(c) ? S.checkOff : undefined}>
          <input
            type="checkbox"
            checked={value.includes(c)}
            disabled={disabled.includes(c)}
            onChange={(e) => onChange(e.target.checked ? [...value, c] : value.filter((x) => x !== c))}
          />
          {c || '—'}
        </label>
      ))}
    </div>
  )
}

function Preview({ rows, columns, before }) {
  const t = useT()
  const shown = columns.slice(0, PREVIEW_COLS)
  const hidden = columns.length - shown.length
  return (
    <>
      <span className={S.label}>
        {t('fmt.result', { rows: rows.length, cols: columns.length })}
        {before && <span className={S.muted}> · {t('fmt.before', before)}</span>}
      </span>
      <div className={S.tableWrap} style={{ maxHeight: 230 }}>
        <table className={S.table}>
          <thead>
            <tr>
              {shown.map((c) => (
                <th key={c}>{c}</th>
              ))}
              {hidden > 0 && <th className={S.muted}>+{hidden}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, PREVIEW).map((r, i) => (
              <tr key={i}>
                {shown.map((c) => (
                  <td key={c}>{r[c]}</td>
                ))}
                {hidden > 0 && <td className={S.muted}>…</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function CleanPanel({ issues, chosen, setChosen, fillCols, setFillCols }) {
  const t = useT()
  if (!issues.length) return <div className={`${S.fit} ${S.fitOk}`}>✓ {t('clean.none')}</div>
  return (
    <ul className={S.fixList}>
      {issues.map((issue) => {
        const on = chosen.includes(issue.id)
        return (
          <li key={issue.id} className={on ? S.fixOn : undefined}>
            <label className={S.fixHead}>
              <input
                type="checkbox"
                checked={on}
                onChange={(e) => setChosen(e.target.checked ? [...chosen, issue.id] : chosen.filter((x) => x !== issue.id))}
              />
              <span>
                <b>{t('clean.' + issue.id)}</b>
                <small>{t('clean.' + issue.id + '.d', { n: issue.count })}</small>
              </span>
            </label>
            {issue.cols && issue.cols.length > 0 && (
              <div className={S.fixCols}>
                {issue.cols.map((c) =>
                  issue.id === 'fillDown' ? (
                    <button
                      key={c}
                      type="button"
                      className={`${S.colTag} ${fillCols.includes(c) ? S.colTagOn : ''}`}
                      onClick={() => setFillCols(fillCols.includes(c) ? fillCols.filter((x) => x !== c) : [...fillCols, c])}
                      title={t('clean.toggleCol')}
                    >
                      {fillCols.includes(c) ? '✓ ' : ''}
                      {c}
                    </button>
                  ) : (
                    <span key={c} className={S.colTag}>
                      {c}
                    </span>
                  )
                )}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function FormatDialog({ rows, types, mergedCols, suggestion, initialKind, onApply, onClose }) {
  const t = useT()
  const columns = Object.keys(types)
  const numeric = columns.filter((c) => typeOf(types[c]) === 'number')
  const issues = useMemo(() => analyzeTable(rows, columns, { mergedCols }), [rows, columns.join('\u0001'), mergedCols]) // eslint-disable-line react-hooks/exhaustive-deps
  const [kind, setKind] = useState(
    // without a suggestion, the Clean tab says whether the table already looks fine
    initialKind || (suggestion && suggestion.kind) || 'clean'
  )

  // clean
  const [chosen, setChosen] = useState(() => issues.map((i) => i.id))
  const fillIssue = issues.find((i) => i.id === 'fillDown')
  const [fillCols, setFillCols] = useState(() => (fillIssue ? fillIssue.cols : []))

  // wide -> long
  const [valueCols, setValueCols] = useState((suggestion && suggestion.valueCols) || numeric)
  const [idCols, setIdCols] = useState((suggestion && suggestion.idCols) || columns.filter((c) => !numeric.includes(c)))
  const [keyName, setKeyName] = useState(t('reshape.keyDefault'))
  const [valueName, setValueName] = useState(t('reshape.valueDefault'))

  // long -> wide
  const categories = columns.filter((c) => typeOf(types[c]) !== 'number')
  const [colKey, setColKey] = useState((suggestion && suggestion.colKey) || categories[0] || '')
  const [rowKeys, setRowKeys] = useState((suggestion && suggestion.rowKeys) || [])
  const [valueCol, setValueCol] = useState((suggestion && suggestion.valueCol) || '')
  const [agg, setAgg] = useState((suggestion && suggestion.agg) || (numeric.length ? 'sum' : 'count'))

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const result = useMemo(() => {
    if (kind === 'clean') {
      if (!chosen.length || !issues.length) return null
      return applyFixes(rows, columns, chosen, { fillDownCols: fillCols, mergedCols })
    }
    if (kind === 'transpose') return rows.length ? transpose(rows, columns, (n) => t('fmt.rowName', { n })) : null
    if (kind === 'toLong') {
      const keep = idCols.filter((c) => !valueCols.includes(c))
      const k = keyName.trim()
      const v = valueName.trim()
      const ok = valueCols.length >= 1 && k && v && k !== v && !keep.includes(k) && !keep.includes(v)
      if (!ok) return null
      return { rows: wideToLong(rows, { idCols: keep, valueCols, keyName: k, valueName: v }), columns: [...keep, k, v] }
    }
    if (!colKey) return null
    const keys = rowKeys.filter((c) => c !== colKey && c !== valueCol)
    const wide = longToWide(rows, { rowKeys: keys, colKey, valueCol, agg: valueCol ? agg : 'count' })
    // the new columns hold numbers even when most cells are empty
    const newTypes = Object.fromEntries(wide.columns.map((c) => [c, keys.includes(c) ? types[c] : 'number']))
    return { ...wide, types: newTypes }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, rows, chosen, fillCols, idCols, valueCols, keyName, valueName, colKey, rowKeys, valueCol, agg])

  return (
    <div className={S.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`${S.dialog} ${S.dialogWide}`} role="dialog" aria-modal="true" aria-label={t('fmt.title')}>
        <div className={S.dialogHead}>
          <h2 className={S.h2}>{t('fmt.title')}</h2>
          <button type="button" className={S.iconBtn} onClick={onClose} aria-label={t('export.cancel')}>
            ✕
          </button>
        </div>
        <div className={S.segmented} role="tablist">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              className={`${S.radio} ${kind === k ? S.radioOn : ''}`}
              onClick={() => setKind(k)}
            >
              <strong>
                {t('fmt.' + k)}
                {k === 'clean' && issues.length > 0 && <span className={S.countBadge}>{issues.length}</span>}
              </strong>
              <small>{t('fmt.' + k + 'Help')}</small>
            </button>
          ))}
        </div>

        {kind === 'clean' && (
          <CleanPanel issues={issues} chosen={chosen} setChosen={setChosen} fillCols={fillCols} setFillCols={setFillCols} />
        )}

        {kind === 'transpose' && <p className={S.small}>{t('fmt.transposeInfo', { col: columns[0] })}</p>}

        {kind === 'toLong' && (
          <div className={S.reshapeGrid}>
            <div>
              <span className={S.label}>{t('reshape.valueCols')}</span>
              <Checks options={columns} value={valueCols} onChange={setValueCols} />
            </div>
            <div>
              <span className={S.label}>{t('reshape.idCols')}</span>
              <Checks options={columns} value={idCols} onChange={setIdCols} disabled={valueCols} />
              <label className={S.fieldRow}>
                {t('reshape.keyName')}
                <input className={S.input} value={keyName} onChange={(e) => setKeyName(e.target.value)} />
              </label>
              <label className={S.fieldRow}>
                {t('reshape.valueName')}
                <input className={S.input} value={valueName} onChange={(e) => setValueName(e.target.value)} />
              </label>
            </div>
          </div>
        )}

        {kind === 'toWide' && (
          <div className={S.reshapeGrid}>
            <div>
              <label className={S.fieldRow}>
                {t('reshape.colKey')}
                <select className={S.select} value={colKey} onChange={(e) => setColKey(e.target.value)}>
                  {columns.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className={S.fieldRow}>
                {t('reshape.valueCol')}
                <select className={S.select} value={valueCol} onChange={(e) => setValueCol(e.target.value)}>
                  <option value="">{t('reshape.countRows')}</option>
                  {numeric.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className={S.fieldRow}>
                {t('reshape.agg')}
                <select className={S.select} value={valueCol ? agg : 'count'} disabled={!valueCol} onChange={(e) => setAgg(e.target.value)}>
                  {AGGREGATIONS.map((a) => (
                    <option key={a} value={a}>
                      {t('reshape.agg.' + a)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div>
              <span className={S.label}>{t('reshape.rowKeys')}</span>
              <Checks options={columns} value={rowKeys} onChange={setRowKeys} disabled={[colKey, valueCol].filter(Boolean)} />
            </div>
          </div>
        )}

        {result ? (
          <Preview rows={result.rows} columns={result.columns} before={{ rows: rows.length, cols: columns.length }} />
        ) : (
          kind !== 'clean' && <p className={S.small}>{t('reshape.invalid')}</p>
        )}

        <div className={S.dialogFoot}>
          <button type="button" className={S.btn} onClick={onClose}>
            {t('export.cancel')}
          </button>
          <button
            type="button"
            className={`${S.btn} ${S.primary}`}
            disabled={!result || !result.rows.length}
            onClick={() => onApply(result.rows, result.types)}
          >
            {t('reshape.apply')}
          </button>
        </div>
      </div>
    </div>
  )
}
