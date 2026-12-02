// Full-screen figure editor: the same chart and customisation panel as the
// studio, with room to look at the figure. It keeps no state of its own
// beyond the screen-only colour-vision preview, so every change is the
// studio's change too.
import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { CVD_MODES } from '../biochartist/figurePick'
import { Icon } from './Canvas'

export default function FigureEditor({ chartName, canvas, inspector, onClose, onExport, onPreview, dialogOpen, history }) {
  const t = useT()
  const [vision, setVision] = useState('none')
  const [grid, setGrid] = useState(0) // step of the alignment grid, 0 = off
  const [snap, setSnap] = useState(false)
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
        {history && (
          <div className={S.undo} role="group" aria-label={t('top.history')}>
            <button type="button" disabled={!history.canUndo} onClick={history.undo} title={t('top.undo') + ' (Ctrl+Z)'} aria-label={t('top.undo')}>
              <Icon name="undo" />
            </button>
            <button type="button" disabled={!history.canRedo} onClick={history.redo} title={t('top.redo') + ' (Ctrl+Y)'} aria-label={t('top.redo')}>
              <Icon name="redo" />
            </button>
          </div>
        )}
        <label className={S.editorVision} title={t('editor.visionHint')}>
          <span>{t('editor.vision')}</span>
          <select className={S.select} value={vision} onChange={(e) => setVision(e.target.value)}>
            {CVD_MODES.map((m) => (
              <option key={m} value={m}>
                {t('vision.' + m)}
              </option>
            ))}
          </select>
        </label>
        <label className={S.editorVision} title={t('editor.gridHint')}>
          <span>{t('editor.grid')}</span>
          <select className={S.select} value={grid} onChange={(e) => setGrid(Number(e.target.value))}>
            <option value={0}>{t('editor.gridOff')}</option>
            {[10, 20, 50, 100].map((g) => (
              <option key={g} value={g}>
                {g} px
              </option>
            ))}
          </select>
        </label>
        {grid > 0 && (
          <label className={S.editorVision}>
            <input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} />
            <span>{t('editor.snap')}</span>
          </label>
        )}
        {onPreview && (
          <button type="button" className={S.btn} onClick={onPreview} title={t('editor.previewHint')}>
            ⧉ {t('editor.preview')}
          </button>
        )}
        <span className={S.editorHint}>{t('editor.escHint')}</span>
        <button type="button" className={`${S.btn} ${S.primary}`} disabled={!onExport} onClick={onExport}>
          {t('top.export')}
        </button>
      </header>
      {vision !== 'none' && <p className={S.editorVisionNote}>{t('editor.visionNote', { mode: t('vision.' + vision) })}</p>}
      <div className={S.editorBody}>
        <main className={S.editorStage}>{React.cloneElement(canvas, { vision, grid, snap, rotate: true })}</main>
        <aside className={S.editorSide}>{inspector}</aside>
      </div>
    </div>
  )
}
