// Names shown in the figure: columns (axis titles, legends) and categories can
// be renamed for the figure only, and categories can be put in order. The data
// itself is not changed: renaming replaces texts in the drawn figure
// (style.labels) and the order rearranges the rows before drawing
// (style.categoryOrder).
import React from 'react'
import S from './Inspector.module.scss'
import { Section } from './controls'
import { useT } from '../../biochartist/i18n'

const MAX_VALUES = 40
const typeName = (t) => (t && typeof t === 'object' ? t.type : t)

/** Columns the chart uses, in mapping order, without repeats. */
export function usedColumns(mapping) {
  const out = []
  Object.values(mapping || {}).forEach((m) => {
    const v = m && m.value
    ;(Array.isArray(v) ? v : v ? [v] : []).forEach((c) => {
      if (!out.includes(c)) out.push(c)
    })
  })
  return out
}

/** Distinct values of a column, in the chosen order first, then as they appear. */
export function columnValues(rows, col, order) {
  const seen = new Set()
  const list = []
  ;(order || []).forEach((v) => {
    const k = String(v)
    if (!seen.has(k)) {
      seen.add(k)
      list.push(k)
    }
  })
  const present = new Set()
  ;(rows || []).forEach((r) => {
    const v = r[col]
    if (v === null || v === undefined || v === '') return
    const k = String(v)
    present.add(k)
    if (!seen.has(k)) {
      seen.add(k)
      list.push(k)
    }
  })
  // values listed in an old order but gone from the data are dropped
  return list.filter((k) => present.has(k))
}

function NameInput({ original, value, onChange, label }) {
  return (
    <input
      className={S.input}
      value={value || ''}
      placeholder={original}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export default function NamesSection({ style, setStyle, data, mapping }) {
  const t = useT()
  if (!data) return null
  const labels = style.labels || {}
  const orders = style.categoryOrder || {}
  const cols = usedColumns(mapping).filter((c) => c in (data.dataTypes || {}))
  if (!cols.length) return null

  const setLabel = (key, text) =>
    setStyle((prev) => {
      const next = { ...(prev.labels || {}) }
      if (text.trim()) next[key] = text
      else delete next[key]
      return { ...prev, labels: Object.keys(next).length ? next : null }
    })
  const setOrder = (col, list) =>
    setStyle((prev) => {
      const next = { ...(prev.categoryOrder || {}) }
      if (list) next[col] = list
      else delete next[col]
      return { ...prev, categoryOrder: Object.keys(next).length ? next : null }
    })

  return (
    <Section title={t('names.title')}>
      <p className={S.note}>{t('names.help')}</p>
      <ul className={S.nameList}>
        {cols.map((col) => {
          const isCategory = typeName(data.dataTypes[col]) === 'string'
          const values = isCategory ? columnValues(data.dataset, col, orders[col]) : []
          const move = (i, d) => {
            const list = [...values]
            const j = i + d
            if (j < 0 || j >= list.length) return
            ;[list[i], list[j]] = [list[j], list[i]]
            setOrder(col, list)
          }
          return (
            <li key={col} className={S.nameItem}>
              <div className={S.nameRow}>
                <span className={S.nameOrig} title={col}>
                  {col}
                </span>
                <NameInput original={col} value={labels[col]} onChange={(v) => setLabel(col, v)} label={t('names.rename', { name: col })} />
              </div>
              {isCategory && values.length > 1 && values.length <= MAX_VALUES && (
                <details className={S.nameDetails}>
                  <summary>
                    {t('names.categories', { n: values.length })}
                    {orders[col] && (
                      <button
                        type="button"
                        className={S.link}
                        onClick={(e) => {
                          e.preventDefault()
                          setOrder(col, null)
                        }}
                      >
                        {t('names.resetOrder')}
                      </button>
                    )}
                  </summary>
                  <ol className={S.catOrder}>
                    {values.map((v, i) => (
                      <li key={v} className={S.nameRow}>
                        <span className={S.orderBtns}>
                          <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t('names.up', { name: v })} title={t('names.up', { name: v })}>
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={i === values.length - 1}
                            onClick={() => move(i, 1)}
                            aria-label={t('names.down', { name: v })}
                            title={t('names.down', { name: v })}
                          >
                            ▼
                          </button>
                        </span>
                        <span className={S.nameOrig} title={v}>
                          {v}
                        </span>
                        <NameInput original={v} value={labels[v]} onChange={(text) => setLabel(v, text)} label={t('names.rename', { name: v })} />
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {isCategory && values.length > MAX_VALUES && <p className={S.note}>{t('names.tooMany', { n: values.length })}</p>}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
