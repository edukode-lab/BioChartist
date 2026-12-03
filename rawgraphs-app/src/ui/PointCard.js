// The card of the selected data points: the row of one point, or a summary and a list for several, with
// the actions to copy the rows, to pin them to the figure as labels and to remove those labels again.
import React, { useEffect, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { columnStats, countBy, defaultLabelColumns, groupColumn, labelText, mappedColumns, showValue, typeName } from '../biochartist/pointRows'

const LIST_MAX = 50 // more points than this are not listed one by one
export const PIN_MAX = 10 // labels that can be pinned at once

const num = (v) => (Math.round(v * 100) / 100).toLocaleString()

/**
 * @param {Array} items     [{ key, index, ambiguous }]: the selected points and their rows
 * @param {Array} rows      the table
 * @param {object} types    column name -> type
 * @param {object} mapping  the chart's variables
 * @param {function} onPin  (items, columns) pins one label per point; absent where it is not possible
 * @param {Set} pinned     keys of the points that have a pinned label
 * @param {function} onUnpin  (keys) removes the labels pinned to these points; absent where it is not possible
 * @param {function} onHot  (key | null) while the pointer is over a line of the list
 * @param {function} onGrab  pointer down on the header: the card is dragged by it
 * @param {function} onResetPos  double-click on the header: the card places itself again
 */
export default function PointCard({ items, rows, types, mapping, onPin, pinned, onUnpin, onHot, onClose, onGrab, onResetPos }) {
  const t = useT()
  const [pinning, setPinning] = useState(false)
  const [cols, setCols] = useState([])
  const [copied, setCopied] = useState(false)
  const columns = Object.keys(types || {})
  const single = items.length === 1
  const indexes = items.map((it) => it.index)
  const hasPin = (it) => !!(onUnpin && pinned && pinned.has(it.key))
  const withPin = items.filter(hasPin).map((it) => it.key)

  // another selection: back to the card
  useEffect(() => {
    setPinning(false)
    setCopied(false)
  }, [items.map((i) => i.key).join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onHot && onHot(null), []) // eslint-disable-line react-hooks/exhaustive-deps

  const copy = async () => {
    const header = columns.join('\t')
    const body = Array.from(new Set(indexes)).map((i) => columns.map((c) => showValue(rows[i][c]).replace(/\t|\n/g, ' ')).join('\t'))
    try {
      await navigator.clipboard.writeText([header, ...body].join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch (e) {
      // no clipboard here: nothing to do
    }
  }

  const startPin = () => {
    setCols(defaultLabelColumns(mapping, types))
    setPinning(true)
  }
  const toggle = (c) => setCols((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]))
  const tooMuchToPin = items.length > PIN_MAX

  // ---- pinning: which columns the label holds
  if (pinning) {
    return (
      <div className={S.infoCard} onPointerDown={(e) => e.stopPropagation()}>
        <p className={S.infoHead} onPointerDown={onGrab} onDoubleClick={onResetPos} title={t('point.drag')}>
          <span>{t('point.pinTitle')}</span>
        </p>
        <div className={S.infoChips}>
          {columns.map((c) => (
            <button key={c} type="button" className={`${S.infoChip} ${cols.includes(c) ? S.infoChipOn : ''}`} aria-pressed={cols.includes(c)} onClick={() => toggle(c)}>
              {c}
            </button>
          ))}
        </div>
        {cols.length > 0 && <p className={S.infoPreview}>{labelText(rows[items[0].index], cols)}</p>}
        <div className={S.infoActs}>
          <button type="button" className={S.btnSm} onClick={() => setPinning(false)}>
            {t('point.cancel')}
          </button>
          <button
            type="button"
            className={`${S.btnSm} ${S.primary}`}
            disabled={!cols.length}
            onClick={() => {
              onPin(items, cols)
              setPinning(false)
            }}
          >
            {t('point.pinDo')}
          </button>
        </div>
      </div>
    )
  }

  // ---- one point: its whole row
  if (single) {
    const it = items[0]
    return (
      <div className={S.infoCard} onPointerDown={(e) => e.stopPropagation()}>
        <p className={S.infoHead} onPointerDown={onGrab} onDoubleClick={onResetPos} title={t('point.drag')}>
          <span>{t('point.row', { n: it.index + 1 })}</span>
          <button type="button" className={S.infoClose} onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label={t('point.close')} title={t('point.close')}>
            ×
          </button>
        </p>
        {columns.map((c) => (
          <div key={c} className={S.infoRow}>
            <span>{c}</span>
            <span>{showValue(rows[it.index][c])}</span>
          </div>
        ))}
        {it.ambiguous && <p className={S.infoNote}>{t('point.ambiguous')}</p>}
        <div className={S.infoActs}>
          <button type="button" className={S.btnSm} onClick={copy}>
            {copied ? t('point.copied') : t('point.copy')}
          </button>
          {onPin && (
            <button type="button" className={S.btnSm} onClick={startPin}>
              {t('point.pin')}
            </button>
          )}
          {hasPin(it) && (
            <button type="button" className={S.btnSm} onClick={() => onUnpin([it.key])}>
              {t('point.unpin')}
            </button>
          )}
        </div>
      </div>
    )
  }

  // ---- several points: how many of each group, a summary of the numbers, a list
  const group = groupColumn(mapping, types)
  const groups = group ? countBy(rows, indexes, group) : []
  const numeric = []
  mappedColumns(mapping).forEach(({ column }) => {
    if (typeName(types[column]) === 'number' && !numeric.includes(column)) numeric.push(column)
  })
  const stats = numeric.slice(0, 2).map((c) => ({ column: c, ...columnStats(rows, indexes, c) })).filter((s) => s.n)
  const idColumn = defaultLabelColumns(mapping, types)[0]
  const listColumns = Array.from(new Set([idColumn, group, ...numeric].filter(Boolean))).slice(0, 3)
  const listed = items.length <= LIST_MAX ? items : []
  return (
    <div className={S.infoCard} onPointerDown={(e) => e.stopPropagation()}>
      <p className={S.infoHead} onPointerDown={onGrab} onDoubleClick={onResetPos} title={t('point.drag')}>
        <span>{t('point.rows', { n: items.length })}</span>
        <button type="button" className={S.infoClose} onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label={t('point.close')} title={t('point.close')}>
          ×
        </button>
      </p>
      {groups.length > 1 && (
        <div className={S.infoChips}>
          {groups.slice(0, 6).map(([value, n]) => (
            <span key={value} className={S.infoChip}>
              {value || '–'} · {n}
            </span>
          ))}
        </div>
      )}
      {stats.length > 0 && (
        <div className={S.infoStats}>
          {stats.map((st) => (
            <div key={st.column} className={S.infoStat}>
              <p className={S.infoStatName}>{st.column}</p>
              <div className={S.infoStatVals}>
                <div>
                  <span>{t('point.mean')}</span>
                  <b>{num(st.mean)}</b>
                </div>
                <div>
                  <span>{t('point.range')}</span>
                  <b>
                    {num(st.min)} – {num(st.max)}
                  </b>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {listed.length > 0 ? (
        <div className={S.infoList}>
          {listed.map((it) => (
            <div
              key={it.key}
              className={S.infoLine}
              style={{ gridTemplateColumns: `34px repeat(${listColumns.length}, minmax(0, 1fr))${withPin.length ? ' 18px' : ''}` }}
              onMouseEnter={() => onHot && onHot(it.key)}
              onMouseLeave={() => onHot && onHot(null)}
            >
              <span>{it.index + 1}</span>
              {listColumns.map((c) => (
                <span key={c}>{showValue(rows[it.index][c])}</span>
              ))}
              {withPin.length > 0 &&
                (hasPin(it) ? (
                  <button type="button" className={S.infoUnpin} onClick={() => onUnpin([it.key])} aria-label={t('point.unpinOne', { n: it.index + 1 })} title={t('point.unpinOne', { n: it.index + 1 })}>
                    ×
                  </button>
                ) : (
                  <span />
                ))}
            </div>
          ))}
        </div>
      ) : (
        <p className={S.infoNote}>{t('point.tooMany')}</p>
      )}
      <div className={S.infoActs}>
        <button type="button" className={S.btnSm} onClick={copy}>
          {copied ? t('point.copied') : t('point.copy')}
        </button>
        {onPin && (
          <button type="button" className={S.btnSm} onClick={startPin} disabled={tooMuchToPin} title={tooMuchToPin ? t('point.pinLimit') : undefined}>
            {t('point.pinMany')}
          </button>
        )}
        {withPin.length > 0 && (
          <button type="button" className={S.btnSm} onClick={() => onUnpin(withPin)}>
            {t('point.unpinMany', { n: withPin.length })}
          </button>
        )}
      </div>
    </div>
  )
}
