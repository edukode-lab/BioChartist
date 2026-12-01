// Left pane: the table's columns, and what each one does in the chart.
// Column first: every row says "this column is the X axis / the colour…" and a
// click on it opens "Use as…". A strip on top lists the chart's parts and what
// is missing; clicking a part marks the columns that fit it.
import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import { dimensionsOf, typeOf } from '../biochartist/autoMap'
import { acceptedTypes, dimensionHelp, dimensionName } from '../biochartist/dimensionHelp'
import { assign, aggsOf, columnsOf, isDone, missingDims, moveIn, relation, setAggregation, unassign, usesOf } from '../biochartist/useAs'
import { ROLE_ICON, columnRole, roleDescription } from './columnRoles'

export const DRAG_TYPE = 'application/x-biochartist-column'

export function startColumnDrag(e, name, onDrag) {
  e.dataTransfer.setData(DRAG_TYPE, name)
  e.dataTransfer.setData('text/plain', name)
  e.dataTransfer.effectAllowed = 'copy'
  onDrag && onDrag(name)
}

const AGG_NUMBER = ['sum', 'mean', 'median', 'max', 'min', 'count', 'countDistinct']
const AGG_OTHER = ['count', 'countDistinct', 'csvDistinct', 'csv']

// a block that opens at the bottom of the list scrolls itself into view
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current && ref.current.scrollIntoView) ref.current.scrollIntoView({ block: 'nearest' })
  }, [])
  return ref
}

function ColumnEditor({ name, type, profile, nRows, ops }) {
  const t = useT()
  const reveal = useReveal()
  const [draft, setDraft] = useState(name)
  useEffect(() => setDraft(name), [name])
  const role = columnRole(profile, nRows)
  const commit = () => {
    // a name already taken is refused: show the current one again
    if (!(draft.trim() && draft !== name && ops.rename(name, draft))) setDraft(name)
  }
  return (
    <div ref={reveal} className={S.colEditor}>
      <div className={S.colDesc}>{profile ? roleDescription(t, role, profile) : ''}</div>
      <label className={S.fieldRow}>
        {t('col.name')}
        <input
          className={S.input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') setDraft(name)
          }}
        />
      </label>
      <label className={S.fieldRow}>
        {t('col.type')}
        <select className={S.select} value={type} onChange={(e) => ops.setType(name, e.target.value)}>
          <option value="string">{t('type.string')}</option>
          <option value="number">{t('type.number')}</option>
          <option value="date">{t('type.date')}</option>
        </select>
      </label>
      {type === 'date' && <p className={S.small}>{t('col.dateHint')}</p>}
      <div className={S.colActions}>
        {(type === 'string' || role === 'code') && (
          <button type="button" className={S.btn} onClick={() => ops.editCategories(name)}>
            {t('col.categories')}
          </button>
        )}
        <button type="button" className={`${S.btn} ${S.danger}`} onClick={() => ops.deleteColumn(name)}>
          {t('col.delete')}
        </button>
      </div>
    </div>
  )
}

// "Use as…": every variable of the chart, in the order of the chart, with what choosing this column would do
function UseMenu({ chart, col, data, mapping, setMapping, onClose, roleClass }) {
  const t = useT()
  const reveal = useReveal()
  const lang = useLang()
  const types = data.dataTypes
  const dims = chart.dimensions || []
  const rows = dims.map((dim) => ({ dim, rel: relation(mapping, dim, col, types) }))
  const fits = rows.filter((r) => r.rel !== 'no')
  const notFit = rows.filter((r) => r.rel === 'no')

  const toggle = ({ dim, rel }) => {
    setMapping((prev) => (rel === 'here' ? unassign(prev, dim, col, types) : assign(prev, dim, col, types)))
    onClose()
  }
  const note = ({ dim, rel }) => {
    const others = columnsOf(mapping, dim)
    if (rel === 'here') return t('use.here')
    if (rel === 'replace') return t('use.replace', { col: others[0] })
    if (rel === 'add') return t('use.add')
    return dimensionHelp(dim, lang)
  }
  const item = (r, disabled) => {
    const here = r.rel === 'here'
    const cols = columnsOf(mapping, r.dim)
    const pos = cols.indexOf(col)
    return (
      <li key={r.dim.id} className={here ? S.useOptHere : undefined}>
        <button type="button" className={S.useOpt} disabled={disabled} onClick={() => toggle(r)}>
          <span className={`${S.roleTag} ${roleClass(r.dim)}`}>{dimensionName(r.dim, lang)}</span>
          <span className={S.useNote}>
            {disabled ? t('use.needs', { types: acceptedTypes(r.dim, lang).join(' / ') }) : note(r)}
          </span>
          {here && <span className={S.useRemove}>{t('use.remove')}</span>}
        </button>
        {here && r.dim.multiple && cols.length > 1 && (
          <span className={S.useMove}>
            <button type="button" className={S.iconBtn} disabled={pos === 0} title={t('edit.moveUp')} aria-label={t('edit.moveUp')}
              onClick={() => setMapping((prev) => moveIn(prev, r.dim, col, -1, types))}>
              ↑
            </button>
            <button type="button" className={S.iconBtn} disabled={pos === cols.length - 1} title={t('edit.moveDown')} aria-label={t('edit.moveDown')}
              onClick={() => setMapping((prev) => moveIn(prev, r.dim, col, 1, types))}>
              ↓
            </button>
          </span>
        )}
      </li>
    )
  }
  return (
    <div ref={reveal} className={S.useMenu} role="menu">
      <div className={S.useGroup}>{t('use.canBe')}</div>
      <ul className={S.useList}>{fits.map((r) => item(r, false))}</ul>
      {notFit.length > 0 && (
        <>
          <div className={S.useGroup}>{t('use.cannot')}</div>
          <ul className={S.useList}>{notFit.map((r) => item(r, true))}</ul>
        </>
      )}
    </div>
  )
}

function Combine({ dim, col, profile, value, onChange }) {
  const t = useT()
  const lang = useLang()
  const options = profile && profile.type === 'number' ? AGG_NUMBER : AGG_OTHER
  return (
    <label className={S.agg}>
      {t('use.combine', { dim: dimensionName(dim, lang) })}
      <select className={S.select} value={value || options[0]} onChange={(e) => onChange(e.target.value)} aria-label={col}>
        {options.map((a) => (
          <option key={a} value={a}>
            {t('agg.' + a)}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function ColumnsPane({
  chart,
  data,
  profiles,
  mapping,
  setMapping,
  selected,
  setSelected,
  dragCol,
  onDrag,
  ops,
  onAuto,
  notice,
}) {
  const t = useT()
  const lang = useLang()
  const nRows = data.dataset.length
  const names = Object.keys(data.dataTypes)
  const dims = chart ? dimensionsOf(chart, mapping) : []
  const ordered = [...dims.filter((d) => d.required), ...dims.filter((d) => !d.required)]
  const [menuCol, setMenuCol] = useState(null)
  const [armed, setArmed] = useState(null) // a part of the chart chosen on the strip: its columns are marked
  const [over, setOver] = useState(null)
  const roleClass = (dim) => S['role' + (dims.indexOf(dim) % 6)]
  const armedDim = armed && dims.find((d) => d.id === armed)
  const missing = chart ? missingDims(chart, mapping) : []

  // a new chart or a deleted column leaves nothing open
  useEffect(() => {
    setArmed(null)
    setMenuCol(null)
  }, [chart])
  useEffect(() => {
    if (menuCol && !names.includes(menuCol)) setMenuCol(null)
  }, [names.join('\u0001')]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!menuCol && !armed) return undefined
    const key = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        setMenuCol(null)
        setArmed(null)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [menuCol, armed])

  const put = (dim, col) => setMapping((prev) => assign(prev, dim, col, data.dataTypes))
  const dragFits = (dim) => dragCol != null && relation(mapping, dim, dragCol, data.dataTypes) !== 'no'

  const partProps = (dim) => ({
    onDragOver: (e) => {
      if (!e.dataTransfer.types.includes(DRAG_TYPE) || !dragFits(dim)) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
      setOver(dim.id)
    },
    onDragLeave: () => setOver(null),
    onDrop: (e) => {
      e.preventDefault()
      setOver(null)
      const c = e.dataTransfer.getData(DRAG_TYPE)
      if (c && relation(mapping, dim, c, data.dataTypes) !== 'no') put(dim, c)
    },
  })

  const part = (dim) => {
    const done = isDone(mapping, dim)
    const n = columnsOf(mapping, dim).length
    const cls = [
      S.part,
      done ? `${S.partOn} ${roleClass(dim)}` : dim.required ? S.partNeed : S.partOff,
      armed === dim.id ? S.partArmed : '',
      dragCol != null ? (dragFits(dim) ? S.partDropOk : S.partDropNo) : '',
      over === dim.id ? S.partDropOver : '',
    ].join(' ')
    const name = dimensionName(dim, lang)
    return (
      <button
        key={dim.id}
        type="button"
        className={cls}
        aria-pressed={armed === dim.id}
        title={dimensionHelp(dim, lang)}
        onClick={() => {
          setMenuCol(null)
          setArmed(armed === dim.id ? null : dim.id)
        }}
        {...partProps(dim)}
      >
        {done ? `✓ ${name}${dim.multiple && n > 1 ? ` (${n})` : ''}` : dim.required ? t('use.missing', { dim: name }) : `+ ${name}`}
      </button>
    )
  }

  const status = !chart ? null : missing.length ? (
    <span className={`${S.useStatus} ${S.useStatusBad}`}>
      {t('use.statusMissing', { dims: missing.map((d) => dimensionName(d, lang)).join(', ') })}
    </span>
  ) : (
    <span className={S.useStatus}>{t('use.statusOk')}</span>
  )

  return (
    <>
      <div className={S.paneHead}>
        <h2 className={S.paneTitle}>
          {t('pane.columns')}
          <span className={S.paneExtra}>{names.length}</span>
        </h2>
        <div className={S.paneTools}>{status}</div>
      </div>
      <div className={S.paneBody}>
        {notice}
        {chart ? (
          <>
            <div className={S.partsLabel}>{armedDim ? t('use.armed', { dim: dimensionName(armedDim, lang) }) : t('use.parts')}</div>
            <div className={S.parts}>{ordered.map(part)}</div>
            {armedDim && <p className={S.partsHelp}>{dimensionHelp(armedDim, lang)}</p>}
          </>
        ) : (
          <p className={S.paneHint}>{t('pane.noChart')}</p>
        )}
        <ul className={S.useRows}>
          {names.map((name) => {
            const p = profiles[name]
            const type = typeOf(data.dataTypes[name])
            const role = columnRole(p, nRows)
            const uses = chart ? usesOf(chart, mapping, name) : []
            const menuOpen = menuCol === name
            const editing = selected === name && !menuOpen
            const rel = armedDim ? relation(mapping, armedDim, name, data.dataTypes) : null
            const aggUses = uses.filter((u) => u.dim.aggregation)
            return (
              <li
                key={name}
                className={[S.useRow, S['chip_' + role], menuOpen || editing ? S.useRowOpen : '', rel === 'no' ? S.useRowOff : '', rel && rel !== 'no' ? S.useRowFit : ''].join(' ')}
              >
                <div className={S.useRowMain}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => startColumnDrag(e, name, onDrag)}
                    onDragEnd={() => onDrag(null)}
                    className={S.useName}
                    onClick={() => {
                      if (!chart) return setSelected(selected === name ? null : name)
                      setSelected(null)
                      setMenuCol(menuOpen ? null : name)
                    }}
                    title={p ? roleDescription(t, role, p) : name}
                    aria-expanded={menuOpen}
                  >
                    <span className={S.chipIcon} title={t('role.' + role)}>
                      {ROLE_ICON[role]}
                    </span>
                    <span className={S.useText}>
                      <span className={S.chipName}>{name || '—'}</span>
                      <span className={S.useSub}>{p ? roleDescription(t, role, p) : ''}</span>
                    </span>
                  </button>
                  <span className={S.useTags}>
                    {armedDim ? (
                      rel === 'no' ? (
                        <span className={S.useNo}>{t('use.noFit')}</span>
                      ) : (
                        <button
                          type="button"
                          className={`${S.btnSm} ${S.useHere}`}
                          onClick={() => {
                            if (rel === 'here') setMapping((prev) => unassign(prev, armedDim, name, data.dataTypes))
                            else put(armedDim, name)
                            setArmed(null)
                          }}
                        >
                          {rel === 'here' ? t('use.removeShort') : rel === 'replace' ? t('use.replaceShort') : rel === 'add' ? t('use.addShort') : t('use.putHere')}
                        </button>
                      )
                    ) : (
                      <>
                        {uses.map(({ dim, index }) => (
                          <button
                            key={dim.id}
                            type="button"
                            className={`${S.roleTag} ${roleClass(dim)}`}
                            onClick={() => {
                              setSelected(null)
                              setMenuCol(menuOpen ? null : name)
                            }}
                            title={t('use.change')}
                          >
                            {dim.multiple && columnsOf(mapping, dim).length > 1 ? `${index + 1}. ` : ''}
                            {dimensionName(dim, lang)} <i>▾</i>
                          </button>
                        ))}
                        {chart && uses.length === 0 && (
                          <button
                            type="button"
                            className={`${S.roleTag} ${S.roleGhost}`}
                            onClick={() => {
                              setSelected(null)
                              setMenuCol(menuOpen ? null : name)
                            }}
                          >
                            {t('use.useAs')} <i>▾</i>
                          </button>
                        )}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    className={S.kebab}
                    aria-label={t('use.edit')}
                    title={t('use.edit')}
                    aria-expanded={editing}
                    onClick={() => {
                      setMenuCol(null)
                      setSelected(selected === name ? null : name)
                    }}
                  >
                    ⋯
                  </button>
                </div>
                {!armedDim &&
                  aggUses.map(({ dim }) => (
                    <Combine
                      key={dim.id}
                      dim={dim}
                      col={name}
                      profile={p}
                      value={aggsOf(mapping, dim)[columnsOf(mapping, dim).indexOf(name)]}
                      onChange={(v) => setMapping((prev) => setAggregation(prev, dim, name, v, data.dataTypes))}
                    />
                  ))}
                {menuOpen && chart && (
                  <UseMenu chart={chart} col={name} data={data} mapping={mapping} setMapping={setMapping} roleClass={roleClass} onClose={() => setMenuCol(null)} />
                )}
                {editing && <ColumnEditor name={name} type={type} profile={p} nRows={nRows} ops={ops} />}
              </li>
            )
          })}
        </ul>
      </div>
      {/* outside the scrolling list: the actions stay in view whatever the number of columns */}
      <div className={S.sideActions}>
        <button type="button" className={S.link} onClick={ops.addColumn}>
          + {t('col.add')}
        </button>
        {chart && (
          <>
            <button type="button" className={S.link} onClick={onAuto}>
              ↻ {t('edit.auto')}
            </button>
            <button type="button" className={S.link} onClick={() => setMapping({})}>
              {t('edit.clear')}
            </button>
          </>
        )}
      </div>
    </>
  )
}
