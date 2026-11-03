import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../igraphs/i18n'
import { HOME_THEMES } from '../igraphs/homeThemes'

// picker for the home page background
function ThemeMenu({ value, onChange }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const away = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  const current = HOME_THEMES.find((th) => th.id === value) || HOME_THEMES[0]
  return (
    <div className={S.themeMenu} ref={box}>
      <button
        type="button"
        className={`${S.btn} ${S.themeBtn}`}
        aria-haspopup="true"
        aria-expanded={open}
        title={t('home.themeTitle')}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={S.themeSwatch} style={{ background: current.swatch }} aria-hidden="true" />
        <span className={S.hideNarrow}>{t('home.theme')}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul className={S.themeList} role="menu">
          {HOME_THEMES.map((th) => (
            <li key={th.id} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={th.id === value}
                className={th.id === value ? S.themeOn : undefined}
                onClick={() => {
                  onChange(th.id)
                  setOpen(false)
                }}
              >
                <span className={S.themeSwatch} style={{ background: th.swatch }} aria-hidden="true" />
                {t(th.name)}
                {th.id === value && <span className={S.themeCheck}>✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function TopBar({
  lang,
  setLang,
  chartName,
  chartIcon,
  galleryOpen,
  onGallery,
  history,
  onTemplates,
  canExport,
  onExport,
  onSave,
  onNew,
  onOpen,
  homeTheme,
  setHomeTheme,
}) {
  const t = useT()
  const openInput = useRef(null)
  return (
    <header className={S.topbar}>
      <div className={S.brand}>
        {/* same mark as public/favicon.svg */}
        <svg className={S.logo} viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="currentColor" />
          <g transform="translate(-2.4 0)">
            <circle cx="18.5" cy="19" r="4.5" fill="#fff" />
            <rect x="14.5" y="27" width="8" height="22" rx="2" fill="#fff" />
            <path d="M48.4 27.6A12.5 12.5 0 1 0 50.5 36H40.5" fill="none" stroke="#6fd6c3" strokeWidth="7.5" strokeLinejoin="round" />
          </g>
        </svg>
        SciGraphs
        {onNew && (
          <button type="button" className={`${S.link} ${S.newLink}`} onClick={onNew}>
            {t('top.new')}
          </button>
        )}
      </div>

      <div className={S.topCenter}>
        {onGallery && (
          <button
            type="button"
            className={`${S.chartPicker} ${galleryOpen ? S.chartPickerOn : ''}`}
            onClick={onGallery}
            title={t('edit.changeChart')}
          >
            {chartIcon && <img src={chartIcon} alt="" />}
            <span>{chartName || t('top.pickChart')}</span>
            <span aria-hidden="true">▾</span>
          </button>
        )}
      </div>

      <div className={S.topActions}>
        {onOpen && (
          <>
            <button type="button" className={`${S.btn} ${S.hideNarrow}`} onClick={() => openInput.current && openInput.current.click()}>
              {t('top.open')}
            </button>
            <input
              ref={openInput}
              type="file"
              accept=".igraphs,.rawgraphs,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files && e.target.files[0]
                e.target.value = ''
                if (file) onOpen(file)
              }}
            />
          </>
        )}
        {history && (
          <div className={S.undo} role="group" aria-label={t('top.history')}>
            <button type="button" disabled={!history.canUndo} onClick={history.undo} title={t('top.undo') + ' (Ctrl+Z)'}>
              ↶
            </button>
            <button type="button" disabled={!history.canRedo} onClick={history.redo} title={t('top.redo') + ' (Ctrl+Y)'}>
              ↷
            </button>
          </div>
        )}
        <button type="button" className={`${S.btn} ${S.hideNarrow}`} onClick={onTemplates}>
          {t('tpl.short')}
        </button>
        {homeTheme && <ThemeMenu value={homeTheme} onChange={setHomeTheme} />}
        <div className={S.lang} role="group" aria-label={t('top.language')}>
          {['es', 'en'].map((l) => (
            <button key={l} type="button" className={l === lang ? S.langOn : ''} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        {onSave && (
          <button type="button" className={`${S.btn} ${S.hideNarrow}`} onClick={onSave}>
            {t('top.save')}
          </button>
        )}
        {onExport && (
          <button type="button" className={`${S.btn} ${S.primary}`} disabled={!canExport} onClick={onExport}>
            {t('top.export')}
          </button>
        )}
      </div>
    </header>
  )
}
