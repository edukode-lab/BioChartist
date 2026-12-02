import React, { useEffect, useRef, useState } from 'react'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'
import { HOME_THEMES } from '../biochartist/homeThemes'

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
        <svg className={S.logo} viewBox="0 0 104 130" aria-hidden="true">
          <path d="M0 1.5Q0 0 1.5 0H34V13.5H13.2V116.5H34V130H1.5Q0 130 0 128.5Z" fill="#46bb8c"/>
          <path d="M43.5 0V26C43.5 42 52 52 69 65" fill="none" stroke="#2fb3ae" strokeWidth="12"/>
          <path d="M46 20H73" fill="none" stroke="#2fb3ae" strokeWidth="3.8"/>
          <path d="M73 20L94 7" fill="none" stroke="#46bb8c" strokeWidth="3.8" strokeLinecap="round"/>
          <path d="M69 65C86 78 94.5 88 94.5 100" fill="none" stroke="#2fb3ae" strokeWidth="8.4"/>
          <path d="M94.6 100L71 124.7M57 115L71 124.7" fill="none" stroke="#46bb8c" strokeWidth="3.6" strokeLinecap="round"/>
          <path d="M44 100H74" fill="none" stroke="#2fb3ae" strokeWidth="4"/>
          <circle cx="74" cy="100" r="5.6" fill="#2fb3ae"/>
          <path d="M94.5 25V26C94.5 42 86 52 69 65C52 78 43.5 88 43.5 104V130" fill="none" stroke="#1c3d57" strokeWidth="12.4" strokeLinecap="round"/>
          <path d="M58 36H92" fill="none" stroke="#1c3d57" strokeWidth="4" strokeLinecap="round"/>
          <path d="M50 85H70M46 115H57" fill="none" stroke="#1c3d57" strokeWidth="4"/>
          <circle cx="73" cy="20" r="5.2" fill="#47b789"/>
          <circle cx="58" cy="36" r="5.4" fill="#136e86"/>
          <circle cx="70" cy="85" r="5.2" fill="#1c3d57"/>
          <circle cx="57" cy="115" r="4.6" fill="#1c3d57"/>
          <circle cx="71" cy="124.7" r="5.6" fill="#2fb3ae"/>
          <circle cx="94" cy="7" r="6.4" fill="#f98466"/>
          <circle cx="94.6" cy="100" r="6.8" fill="#f98466"/>
        </svg>
        <span className={S.wordmark}>
          <span className={S.wordBio}>Bio</span>
          <span className={S.wordChart}>Chart</span>
          <span className={S.wordIst}>ist</span>
        </span>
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
            // where it leads: to the gallery of charts (Change) or, from the gallery, back to the studio (Back)
            title={galleryOpen && chartName ? t('editor.back') : t('edit.changeChart')}
          >
            {chartIcon && <img src={chartIcon} alt="" />}
            <span className={S.chartPickerText}>
              <span className={S.chartPickerLabel}>{t('top.chartType')}</span>
              <span className={S.chartPickerName}>{chartName || t('top.pickChart')}</span>
            </span>
            {chartName && (
              <span className={S.chartPickerAction}>
                {galleryOpen ? (
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M13 8H3.5M7.5 4L3.5 8L7.5 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M3 6h9.5M9.5 3L12.5 6L9.5 9M13 10H3.5M6.5 7L3.5 10L6.5 13"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {galleryOpen ? t('top.backToStudio') : t('top.changeChart')}
              </span>
            )}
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
          <button type="button" className={`${S.btn} ${S.saveBtn} ${S.hideNarrow}`} onClick={onSave}>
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
