// Themes page: quick styles, the user's own themes (saved in this browser,
// shareable as a file), and copy / paste of a chart's look.
import React, { useRef, useState } from 'react'
import S from './Inspector.module.scss'
import { Section } from './controls'
import { PresetsSection } from './StylePanel'
import { FONT_OPTIONS, PALETTES, paletteColors } from '../../biochartist/globalStyle'
import {
  applyTheme,
  copiedStyle,
  copyStyle,
  deleteTheme,
  exportThemes,
  importThemes,
  loadThemes,
  saveTheme,
} from '../../biochartist/themes'
import { useT } from '../../biochartist/i18n'
import { downloadText } from '../../ui/ExportDialog'

function ThemeSwatch({ style }) {
  const pal = PALETTES.find((p) => p.id === style.palette)
  const colors = pal && pal.id ? paletteColors(pal, 5).slice(0, 5) : ['#1f77b4', '#ff7f0e', '#2ca02c']
  return (
    <span className={S.strip} style={{ width: 54 }} aria-hidden="true">
      {colors.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  )
}

export default function ThemesPage({ style, setStyle }) {
  const t = useT()
  const [themes, setThemes] = useState(loadThemes)
  const [name, setName] = useState('')
  const [message, setMessage] = useState(null)
  const [hasCopy, setHasCopy] = useState(() => !!copiedStyle())
  const file = useRef(null)

  const say = (text) => {
    setMessage(text)
    window.setTimeout(() => setMessage((m) => (m === text ? null : m)), 3500)
  }
  const fontName = (f) => (FONT_OPTIONS.find((o) => o.value === f) || {}).label || t('style.default')

  const save = () => {
    const list = saveTheme(name || t('themes.defaultName'), style)
    setThemes(list)
    setName('')
    say(t('themes.saved', { name: list[list.length - 1].name }))
  }
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!f) return
    try {
      const { list, added } = importThemes(await f.text())
      setThemes(list)
      say(t('themes.imported', { n: added }))
    } catch (err) {
      say(t('themes.importError'))
    }
  }

  return (
    <>
      <PresetsSection style={style} setStyle={setStyle} />
      <Section title={t('themes.mine')}>
        {themes.length === 0 ? (
          <p className={S.note}>{t('themes.none')}</p>
        ) : (
          <ul className={S.themeList}>
            {themes.map((th) => (
              <li key={th.id} className={S.themeRow}>
                <ThemeSwatch style={th.style} />
                <span className={S.themeName} title={th.name}>
                  {th.name}
                  <small>{fontName(th.style.fontFamily)}</small>
                </span>
                <button type="button" className={S.link} onClick={() => setStyle((prev) => applyTheme(prev, th.style))}>
                  {t('themes.apply')}
                </button>
                <button
                  type="button"
                  className={S.catReset}
                  title={t('themes.delete', { name: th.name })}
                  aria-label={t('themes.delete', { name: th.name })}
                  onClick={() => {
                    if (window.confirm(t('themes.deleteConfirm', { name: th.name }))) setThemes(deleteTheme(th.id))
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={S.themeSave}>
          <input
            className={S.input}
            value={name}
            placeholder={t('themes.namePh')}
            aria-label={t('themes.name')}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && save()}
          />
          <button type="button" className={S.chip} onClick={save}>
            {t('themes.save')}
          </button>
        </div>
        <div className={S.themeActions}>
          <button type="button" className={S.link} disabled={!themes.length} onClick={() => downloadText(exportThemes(themes), 'biochartist-temas.json')}>
            {t('themes.export')}
          </button>
          <button type="button" className={S.link} onClick={() => file.current && file.current.click()}>
            {t('themes.import')}
          </button>
          <input ref={file} type="file" accept=".json,application/json" hidden onChange={onFile} />
        </div>
      </Section>
      <Section title={t('themes.copyTitle')}>
        <p className={S.note}>{t('themes.copyHelp')}</p>
        <div className={S.themeActions}>
          <button
            type="button"
            className={S.chip}
            onClick={() => {
              copyStyle(style)
              setHasCopy(true)
              say(t('themes.copied'))
            }}
          >
            {t('themes.copy')}
          </button>
          <button
            type="button"
            className={S.chip}
            disabled={!hasCopy}
            onClick={() => {
              const copied = copiedStyle()
              if (copied) {
                setStyle((prev) => applyTheme(prev, copied))
                say(t('themes.pasted'))
              }
            }}
          >
            {t('themes.paste')}
          </button>
        </div>
      </Section>
      {message && (
        <p className={S.toast} role="status">
          {message}
        </p>
      )}
    </>
  )
}
