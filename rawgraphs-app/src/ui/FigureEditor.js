// Full-screen figure editor: the same chart and customisation panel as the
// studio, with room to look at the figure. It keeps no state of its own, so
// every change is the studio's change too.
import React, { useEffect, useRef } from 'react'
import S from './ui.module.scss'
import { useT } from '../igraphs/i18n'

export default function FigureEditor({ chartName, canvas, inspector, onClose, onExport, dialogOpen }) {
  const t = useT()
  // a dialog opened from here (export) handles its own Escape
  const blocked = useRef(dialogOpen)
  blocked.current = dialogOpen
  const back = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !blocked.current) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  useEffect(() => {
    if (back.current) back.current.focus()
  }, [])

  return (
    <div className={S.editor} role="dialog" aria-modal="true" aria-label={t('editor.title')}>
      <header className={S.editorTop}>
        <button ref={back} type="button" className={S.btn} onClick={onClose}>
          ← {t('editor.back')}
        </button>
        <h2 className={S.editorTitle}>
          {t('editor.title')}
          {chartName && <span> · {chartName}</span>}
        </h2>
        <span className={S.editorHint}>{t('editor.escHint')}</span>
        <button type="button" className={`${S.btn} ${S.primary}`} disabled={!onExport} onClick={onExport}>
          {t('top.export')}
        </button>
      </header>
      <div className={S.editorBody}>
        <main className={S.editorStage}>{canvas}</main>
        <aside className={S.editorSide}>{inspector}</aside>
      </div>
    </div>
  )
}
