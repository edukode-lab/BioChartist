// Edit the values of a category column: rename, merge (give two values the
// same name), drop the rows of a value, or set the order the chart shows them.
import React, { useEffect, useMemo, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { categoryValues } from '../biochartist/dataOps'

const MAX_VALUES = 300

export default function CategoryDialog({ rows, column, onApply, onClose }) {
  const t = useT()
  const initial = useMemo(() => categoryValues(rows, column), [rows, column])
  const [plan, setPlan] = useState(() => initial.slice(0, MAX_VALUES).map((v) => ({ ...v, to: v.value, drop: false })))
  const [filter, setFilter] = useState('')
  const reordered = plan.some((p, i) => p.value !== initial[i].value)
  const [reorder, setReorder] = useState(true)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const set = (i, patch) => setPlan((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  const move = (i, d) =>
    setPlan((p) => {
      const n = p.slice()
      ;[n[i], n[i + d]] = [n[i + d], n[i]]
      return n
    })
  const sortBy = (cmp) => setPlan((p) => p.slice().sort(cmp))

  const merged = useMemo(() => {
    const seen = new Map()
    plan.filter((p) => !p.drop).forEach((p) => seen.set(p.to, (seen.get(p.to) || 0) + 1))
    return new Set(Array.from(seen).filter(([, n]) => n > 1).map(([v]) => v))
  }, [plan])
  const changed = reordered || plan.some((p) => p.drop || p.to !== p.value)
  const q = filter.trim().toLowerCase()

  return (
    <div className={S.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={S.dialog} role="dialog" aria-modal="true" aria-label={t('cat.title', { col: column })}>
        <div className={S.dialogHead}>
          <h2 className={S.h2}>{t('cat.title', { col: column })}</h2>
          <button type="button" className={S.iconBtn} onClick={onClose} aria-label={t('export.cancel')}>
            ✕
          </button>
        </div>
        <p className={S.small}>{t('cat.help')}</p>
        {initial.length > MAX_VALUES && <div className={`${S.notice} ${S.warn}`}>{t('cat.tooMany', { n: MAX_VALUES })}</div>}
        <div className={S.catTools}>
          <input
            className={S.input}
            placeholder={t('cat.search')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button type="button" className={S.btnSm} onClick={() => sortBy((a, b) => a.to.localeCompare(b.to, undefined, { numeric: true }))}>
            A→Z
          </button>
          <button type="button" className={S.btnSm} onClick={() => sortBy((a, b) => b.count - a.count)}>
            {t('cat.byCount')}
          </button>
        </div>
        <ul className={S.catList}>
          {plan.map((p, i) =>
            q && !p.value.toLowerCase().includes(q) && !p.to.toLowerCase().includes(q) ? null : (
              <li key={p.value} className={p.drop ? S.catDropped : undefined}>
                <span className={S.catMove}>
                  <button type="button" className={S.iconBtn} disabled={i === 0 || !!q} onClick={() => move(i, -1)} aria-label={t('edit.moveUp')} title={t('edit.moveUp')}>
                    ↑
                  </button>
                  <button type="button" className={S.iconBtn} disabled={i === plan.length - 1 || !!q} onClick={() => move(i, 1)} aria-label={t('edit.moveDown')} title={t('edit.moveDown')}>
                    ↓
                  </button>
                </span>
                <input
                  className={`${S.input} ${merged.has(p.to) ? S.catMerged : ''}`}
                  value={p.to}
                  title={p.value}
                  onChange={(e) => set(i, { to: e.target.value })}
                  disabled={p.drop}
                />
                <span className={S.catCount}>{p.count}</span>
                <label className={S.catDrop} title={t('cat.drop')}>
                  <input type="checkbox" checked={p.drop} onChange={(e) => set(i, { drop: e.target.checked })} />
                  {t('cat.dropShort')}
                </label>
              </li>
            )
          )}
        </ul>
        {merged.size > 0 && <p className={S.small}>{t('cat.merged')}</p>}
        <label className={S.inline} style={{ marginTop: 8 }}>
          <input type="checkbox" checked={reorder} onChange={(e) => setReorder(e.target.checked)} />
          {t('cat.reorder')}
        </label>
        <div className={S.dialogFoot}>
          <button type="button" className={S.btn} onClick={onClose}>
            {t('export.cancel')}
          </button>
          <button
            type="button"
            className={`${S.btn} ${S.primary}`}
            disabled={!changed}
            onClick={() => onApply(plan.map((p) => ({ ...p, to: p.to.trim() || p.value })), reorder && reordered)}
          >
            {t('cat.apply')}
          </button>
        </div>
      </div>
    </div>
  )
}
