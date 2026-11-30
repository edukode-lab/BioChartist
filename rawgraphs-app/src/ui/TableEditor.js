// Full-screen table editor: the same data grid as the studio's bottom pane,
// with room to work on it. It keeps no state of its own: every edit is the
// studio's edit too.
import React, { useEffect, useRef } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'

export default function TableEditor({ fileName, summary, table, onClose, onWindow, children, dialogOpen }) {
  const t = useT()
  // a dialog opened from here (adjust format) handles its own Escape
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
    <div className={S.editor} role="dialog" aria-modal="true" aria-label={t('tableEditor.title')}>
      <header className={S.editorTop}>
        <button ref={back} type="button" className={S.btn} onClick={onClose}>
          ← {t('editor.back')}
        </button>
        <h2 className={S.editorTitle}>
          {t('tableEditor.title')}
          {fileName && <span> · {fileName}</span>}
          {summary && <span> · {summary}</span>}
        </h2>
        {children}
        {onWindow && (
          <button type="button" className={S.btn} onClick={onWindow} title={t('tableEditor.windowHint')}>
            ⧉ {t('editor.preview')}
          </button>
        )}
        <span className={S.editorHint}>{t('editor.escHint')}</span>
      </header>
      <div className={S.tableEditorBody}>{table}</div>
    </div>
  )
}
