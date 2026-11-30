// Example table for every chart: how the data must be organised, which column
// goes to which variable, and buttons to download it or try it.
import React, { useEffect, useMemo, useState } from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import { chartInfo } from '../biochartist/chartGuide'
import { dimensionName } from '../biochartist/dimensionHelp'
import { downloadTemplate, hasTemplate, templateTable } from '../biochartist/templates'

const PREVIEW = 8

export default function TemplateDialog({ charts, initialChartId, onClose, onLoad, confirmReplace }) {
  const t = useT()
  const lang = useLang()
  const list = useMemo(
    () =>
      charts
        .filter((c) => hasTemplate(c.metadata.id))
        .map((c) => ({ chart: c, info: chartInfo(c, lang) }))
        .sort((a, b) => a.info.name.localeCompare(b.info.name, lang)),
    [charts, lang]
  )
  const [id, setId] = useState(initialChartId && hasTemplate(initialChartId) ? initialChartId : list[0].chart.metadata.id)
  const current = list.find((x) => x.chart.metadata.id === id) || list[0]
  const table = templateTable(id, lang)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const dimsByCol = {}
  Object.entries(table.map).forEach(([dimId, cols]) => {
    const dim = current.chart.dimensions.find((d) => d.id === dimId)
    cols.forEach((c) => (dimsByCol[c] = [...(dimsByCol[c] || []), dim ? dimensionName(dim, lang) : dimId]))
  })

  return (
    <div className={S.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`${S.dialog} ${S.dialogWide}`} role="dialog" aria-modal="true" aria-label={t('tpl.title')}>
        <div className={S.dialogHead}>
          <h2 className={S.h2}>{t('tpl.title')}</h2>
          <button type="button" className={S.iconBtn} onClick={onClose} aria-label={t('export.cancel')}>
            ✕
          </button>
        </div>
        <div className={S.tplLayout}>
          <ul className={S.tplList}>
            {list.map(({ chart, info }) => (
              <li key={chart.metadata.id}>
                <button
                  type="button"
                  className={`${S.tplItem} ${chart.metadata.id === id ? S.tplItemOn : ''}`}
                  onClick={() => setId(chart.metadata.id)}
                >
                  <img src={chart.metadata.thumbnail} alt="" />
                  {info.name}
                </button>
              </li>
            ))}
          </ul>
          <div className={S.tplMain}>
            <h3 className={S.tplName}>{current.info.name}</h3>
            <p className={S.muted}>{current.info.purpose}</p>
            <p className={S.small}>{t('tpl.help')}</p>
            <div className={S.tableWrap}>
              <table className={S.table}>
                <thead>
                  <tr>
                    {table.columns.map((c) => (
                      <th key={c}>
                        {c}
                        {dimsByCol[c] && <div className={S.tplDim}>→ {dimsByCol[c].join(', ')}</div>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.slice(0, PREVIEW).map((r, i) => (
                    <tr key={i}>
                      {table.columns.map((c) => (
                        <td key={c} className={typeof r[c] === 'number' ? 'n' : undefined}>
                          {r[c]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {table.rows.length > PREVIEW && (
              <p className={S.small}>{t('tpl.more', { n: table.rows.length - PREVIEW })}</p>
            )}
            <div className={S.dialogFoot}>
              <button type="button" className={S.btn} onClick={() => downloadTemplate(id, lang, 'xlsx')}>
                ⤓ Excel
              </button>
              <button type="button" className={S.btn} onClick={() => downloadTemplate(id, lang, 'csv')}>
                ⤓ CSV
              </button>
              <button
                type="button"
                className={`${S.btn} ${S.primary}`}
                onClick={() => {
                  if (confirmReplace && !window.confirm(t('tpl.confirm'))) return
                  onLoad(current.chart, table)
                }}
              >
                {t('tpl.load')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
