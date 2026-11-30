// Tells whether the table has the layout the chosen chart needs, and offers
// the fix: change the layout, or look at (and download) an example table.
import React from 'react'
import S from './ui.module.scss'
import { useLang, useT } from '../biochartist/i18n'
import { acceptedTypes, dimensionName } from '../biochartist/dimensionHelp'
import { hasTemplate } from '../biochartist/templates'

function issueText(t, lang, issue) {
  const dim = issue.dim ? dimensionName(issue.dim, lang) : ''
  const types = issue.dim ? acceptedTypes(issue.dim, lang).join(' / ') : ''
  return t(issue.key, { ...issue, dim, types })
}

export default function FitNotice({ fit, chart, onReshape, onTemplate }) {
  const t = useT()
  const lang = useLang()
  if (!fit) return null
  const tpl = hasTemplate(chart.metadata.id)
  const cls = fit.status === 'ok' ? S.fitOk : fit.status === 'warn' ? S.fitWarn : S.fitBad

  return (
    <div className={`${S.fit} ${cls}`} role={fit.status === 'ok' ? undefined : 'status'}>
      <div className={S.fitHead}>
        <span aria-hidden="true">{fit.status === 'ok' ? '✓' : fit.status === 'warn' ? '!' : '✕'}</span>
        {t('fit.' + fit.status)}
      </div>
      {fit.issues.length > 0 && (
        <ul className={S.fitList}>
          {fit.issues.map((issue, i) => (
            <li key={i}>{issueText(t, lang, issue)}</li>
          ))}
        </ul>
      )}
      <div className={S.fitActions}>
        {fit.reshape && (
          <button type="button" className={`${S.btnSm} ${S.primary}`} onClick={() => onReshape(fit.reshape)}>
            {t(fit.reshape.kind === 'toLong' ? 'fit.toLong' : 'fit.toWide')}
          </button>
        )}
        {tpl && (
          <button type="button" className={fit.status === 'ok' ? S.link : S.btnSm} onClick={onTemplate}>
            {t('fit.template')}
          </button>
        )}
      </div>
    </div>
  )
}
