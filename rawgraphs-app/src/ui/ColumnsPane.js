// Left pane, top: the table's columns as draggable chips. Clicking a chip
// shows what we understood about it and lets the user fix it.
import React, { useEffect, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../igraphs/i18n'
import { typeOf } from '../igraphs/autoMap'
import { ROLE_ICON, columnRole, roleDescription } from './columnRoles'

export const DRAG_TYPE = 'application/x-igraphs-column'

export function startColumnDrag(e, name, onDrag) {
  e.dataTransfer.setData(DRAG_TYPE, name)
  e.dataTransfer.setData('text/plain', name)
  e.dataTransfer.effectAllowed = 'copy'
  onDrag && onDrag(name)
}

function ColumnEditor({ name, type, profile, nRows, ops }) {
  const t = useT()
  const [draft, setDraft] = useState(name)
  useEffect(() => setDraft(name), [name])
  const role = columnRole(profile, nRows)
  const commit = () => {
    // a name already taken is refused: show the current one again
    if (!(draft.trim() && draft !== name && ops.rename(name, draft))) setDraft(name)
  }
  return (
    <div className={S.colEditor}>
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

export default function ColumnsPane({ data, profiles, selected, setSelected, used, onDrag, ops }) {
  const t = useT()
  const nRows = data.dataset.length
  const names = Object.keys(data.dataTypes)
  return (
    <div className={S.paneBody}>
      <p className={S.paneHint}>{t('cols.hint')}</p>
      <ul className={S.chipList}>
        {names.map((name) => {
          const p = profiles[name]
          const role = columnRole(p, nRows)
          const open = selected === name
          return (
            <li key={name} className={open ? S.chipItemOpen : undefined}>
              <button
                type="button"
                draggable
                onDragStart={(e) => startColumnDrag(e, name, onDrag)}
                onDragEnd={() => onDrag(null)}
                className={`${S.colChip} ${S['chip_' + role]} ${open ? S.colChipOn : ''}`}
                onClick={() => setSelected(open ? null : name)}
                title={p ? roleDescription(t, role, p) : name}
              >
                <span className={S.chipIcon}>{ROLE_ICON[role]}</span>
                <span className={S.chipName}>{name || '—'}</span>
                {used.has(name) && <span className={S.chipUsed} title={t('cols.used')} />}
                <span className={S.chipRole}>{t('role.' + role)}</span>
              </button>
              {open && (
                <ColumnEditor
                  name={name}
                  type={typeOf(data.dataTypes[name])}
                  profile={p}
                  nRows={nRows}
                  ops={ops}
                />
              )}
            </li>
          )
        })}
      </ul>
      <button type="button" className={S.link} onClick={ops.addColumn}>
        + {t('col.add')}
      </button>
    </div>
  )
}
