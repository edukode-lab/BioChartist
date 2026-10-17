import React, { useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../igraphs/i18n'
import { acceptsType, buildDimensionMapping } from '../igraphs/autoMap'
import { acceptedTypes, dimensionHelp, dimensionName } from '../igraphs/dimensionHelp'
import { columnRole } from './columnRoles'
import { DRAG_TYPE } from './ColumnsPane'

const AGG_NUMBER = ['sum', 'mean', 'median', 'max', 'min', 'count', 'countDistinct']
const AGG_OTHER = ['count', 'countDistinct', 'csvDistinct', 'csv']

function ColumnSelect({ dim, profiles, nRows, value, exclude = [], placeholder, onChange }) {
  const t = useT()
  const names = Object.keys(profiles).filter((c) => !exclude.includes(c))
  const fits = names.filter((c) => acceptsType(dim, profiles[c].type))
  const notFit = names.filter((c) => !acceptsType(dim, profiles[c].type))
  const label = (c) => `${c || '—'}  ·  ${t('role.' + columnRole(profiles[c], nRows))}`
  return (
    <select
      className={`${S.select} ${S.dimSelect}`}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      <optgroup label={t('edit.fits')}>
        {fits.map((c) => (
          <option key={c} value={c}>
            {label(c)}
          </option>
        ))}
      </optgroup>
      {notFit.length > 0 && (
        <optgroup label={t('edit.notFit')}>
          {notFit.map((c) => (
            <option key={c} value={c} disabled>
              {label(c)}
            </option>
          ))}
        </optgroup>
      )}
    </select>
  )
}

function Aggregation({ dim, column, profiles, value, onChange }) {
  const t = useT()
  if (!dim.aggregation || !column || !profiles[column]) return null
  const options = profiles[column].type === 'number' ? AGG_NUMBER : AGG_OTHER
  return (
    <label className={S.agg}>
      {t('edit.combine')}:
      <select className={S.select} value={value || options[0]} onChange={(e) => onChange(e.target.value)}>
        {options.map((a) => (
          <option key={a} value={a}>
            {t('agg.' + a)}
          </option>
        ))}
      </select>
    </label>
  )
}

function Dimension({ dim, data, profiles, mapping, setMapping, dragCol }) {
  const t = useT()
  const lang = useLang()
  const nRows = data.dataset.length
  const current = mapping[dim.id]
  const cols = (current && current.value) || []
  const aggs = (current && current.config && current.config.aggregation) || []
  const done = cols.length >= (dim.minValues || 1)

  const update = (nextCols, nextAggs = []) => {
    setMapping((prev) => {
      const next = { ...prev }
      if (nextCols.length) next[dim.id] = buildDimensionMapping(dim, nextCols, data.dataTypes, nextAggs)
      else delete next[dim.id]
      return next
    })
  }
  const [over, setOver] = useState(false)
  const dragFits = dragCol != null && profiles[dragCol] && acceptsType(dim, profiles[dragCol].type)
  const drop = (e) => {
    e.preventDefault()
    setOver(false)
    const c = e.dataTransfer.getData(DRAG_TYPE)
    if (!c || !profiles[c] || !acceptsType(dim, profiles[c].type)) return
    if (!dim.multiple) update([c])
    else if (!cols.includes(c)) update([...cols, c], aggs)
  }
  const dropProps = {
    onDragOver: (e) => {
      if (!e.dataTransfer.types.includes(DRAG_TYPE) || dragFits === false) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: drop,
  }

  const move = (i, d) => {
    const c = [...cols]
    const a = [...aggs]
    ;[c[i], c[i + d]] = [c[i + d], c[i]]
    ;[a[i], a[i + d]] = [a[i + d], a[i]]
    update(c, a)
  }

  return (
    <div
      className={[
        S.dim,
        dragCol != null ? (dragFits ? S.dimDropOk : S.dimDropNo) : '',
        over ? S.dimDropOver : '',
      ].join(' ')}
      {...dropProps}
    >
      <div className={S.dimHead}>
        <span className={S.dimName}>{dimensionName(dim, lang)}</span>
        {dim.required ? (
          <span className={`${S.req} ${done ? S.reqOk : ''}`}>
            {done ? '✓ ' : ''}
            {t('edit.required')}
          </span>
        ) : (
          <span className={S.opt}>{t('edit.optional')}</span>
        )}
      </div>
      <div className={S.dimHelp}>
        {dimensionHelp(dim, lang)}{' '}
        <span className={S.small}>{t('edit.accepts', { types: acceptedTypes(dim, lang).join(', ') })}</span>
      </div>

      {dim.multiple ? (
        <>
          {cols.length > 0 && (
            <div className={S.multi}>
              {cols.map((c, i) => (
                <div key={c}>
                  <div className={S.multiItem}>
                    <span title={c}>
                      {i + 1}. {c}
                    </span>
                    <button type="button" className={S.iconBtn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={t('edit.moveUp')} title={t('edit.moveUp')}>
                      ↑
                    </button>
                    <button
                      type="button"
                      className={S.iconBtn}
                      disabled={i === cols.length - 1}
                      onClick={() => move(i, 1)}
                      aria-label={t('edit.moveDown')} title={t('edit.moveDown')}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={S.iconBtn}
                      onClick={() => update(cols.filter((x, j) => j !== i), aggs.filter((x, j) => j !== i))}
                      aria-label={t('edit.remove')}
                      title={t('edit.remove')}
                    >
                      ✕
                    </button>
                  </div>
                  <Aggregation
                    dim={dim}
                    column={c}
                    profiles={profiles}
                    value={aggs[i]}
                    onChange={(v) => update(cols, aggs.map((x, j) => (j === i ? v : x)))}
                  />
                </div>
              ))}
            </div>
          )}
          <ColumnSelect
            dim={dim}
            profiles={profiles}
            nRows={nRows}
            exclude={cols}
            placeholder={cols.length ? t('edit.add') : t('edit.choose')}
            onChange={(v) => v && update([...cols, v], aggs)}
          />
        </>
      ) : (
        <>
          <ColumnSelect
            dim={dim}
            profiles={profiles}
            nRows={nRows}
            value={cols[0]}
            placeholder={dim.required ? t('edit.choose') : t('edit.none')}
            onChange={(v) => update(v ? [v] : [])}
          />
          <Aggregation
            dim={dim}
            column={cols[0]}
            profiles={profiles}
            value={aggs[0]}
            onChange={(v) => update(cols, [v])}
          />
          {!dim.required && dim.aggregation && cols.length === 0 && (
            <div className={S.small} style={{ marginTop: 6 }}>
              {t('edit.countRows')}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function MappingPanel({ chart, data, profiles, mapping, setMapping, onAuto, dragCol, notice }) {
  const t = useT()
  const dims = chart.dimensions || []
  const ordered = [...dims.filter((d) => d.required), ...dims.filter((d) => !d.required)]
  return (
    <div>
      {notice}
      <p className={S.paneHint}>{t('edit.dataHelp')}</p>
      {ordered.map((dim) => (
        <Dimension
          key={dim.id}
          dim={dim}
          data={data}
          profiles={profiles}
          mapping={mapping}
          setMapping={setMapping}
          dragCol={dragCol}
        />
      ))}
      <div className={S.sideActions}>
        <button type="button" className={S.link} onClick={onAuto}>
          ↻ {t('edit.auto')}
        </button>
        <button type="button" className={S.link} onClick={() => setMapping({})}>
          {t('edit.clear')}
        </button>
      </div>
    </div>
  )
}
