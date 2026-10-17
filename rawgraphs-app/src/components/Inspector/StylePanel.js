import React, { useState } from 'react'
import S from './Inspector.module.scss'
import {
  ColorField,
  Group,
  SelectField,
  SliderField,
  TextField,
  ToggleField,
} from './controls'
import {
  DEFAULT_STYLE,
  FONT_OPTIONS,
  PALETTES,
  paletteColors,
  STYLE_PRESETS,
} from '../../igraphs/globalStyle'
import { useT } from '../../igraphs/i18n'

/** Chart-independent styling: titles, colours, text, frame. Works for every chart. */
export default function StylePanel({ style, setStyle, categories }) {
  const t = useT()
  const [open, setOpen] = useState({ titles: true, colors: true, text: true, frame: false })
  const set = (key) => (value) => setStyle((prev) => ({ ...prev, [key]: value }))
  const toggle = (g) => () => setOpen((o) => ({ ...o, [g]: !o[g] }))
  const changed = Object.keys(DEFAULT_STYLE).some((k) => style[k] !== DEFAULT_STYLE[k])

  const palettes = PALETTES.map((p) => ({
    value: p.id,
    label: p.id ? t('palette.' + p.id) : t('style.default'),
  }))
  // font names stay as they are; only the generic ones are translated
  const fonts = FONT_OPTIONS.map((f) => ({
    ...f,
    label: !f.value ? t('style.default') : f.mono ? t('style.fontMono') : f.label,
  }))
  const pal = PALETTES.find((p) => p.id === style.palette)
  const custom = style.customColors && style.customColors.length ? style.customColors : null
  const base = custom || paletteColors(pal, categories || 8)
  const shown = style.paletteReverse ? [...base].reverse() : base
  // editing a swatch freezes what is on screen as a custom list
  const editColor = (i, value) =>
    setStyle((prev) => ({ ...prev, customColors: shown.map((c, j) => (j === i ? value : c)), paletteReverse: false }))
  const align = ['left', 'center', 'right'].map((a) => ({ value: a, label: t('style.' + a) }))

  return (
    <div className={S.panel}>
      <div className={S.panelHeader}>
        <span className={S.label}>{t('style.presets')}</span>
        <button type="button" className={S.link} disabled={!changed} onClick={() => setStyle({ ...DEFAULT_STYLE })}>
          {t('style.reset')}
        </button>
      </div>
      <div className={S.presets}>
        {STYLE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={S.chip}
            onClick={() =>
              setStyle((prev) => ({
                ...DEFAULT_STYLE,
                title: prev.title,
                subtitle: prev.subtitle,
                caption: prev.caption,
                ...p.style,
              }))
            }
          >
            {t('preset.' + p.id)}
          </button>
        ))}
      </div>

      <Group title={t('style.titles')} open={open.titles} onToggle={toggle('titles')}>
        <TextField label={t('style.titleLabel')} value={style.title} onChange={set('title')} placeholder={t('style.titlePh')} />
        <TextField label={t('style.subtitle')} value={style.subtitle} onChange={set('subtitle')} placeholder={t('style.optional')} />
        <TextField label={t('style.caption')} value={style.caption} onChange={set('caption')} placeholder={t('style.captionPh')} />
        <SliderField label={t('style.titleSize')} value={style.titleSize} onChange={set('titleSize')} min={12} max={48} unit=" px" />
        <SelectField label={t('style.align')} value={style.titleAlign} onChange={set('titleAlign')} options={align} />
      </Group>

      <Group title={t('style.colors')} open={open.colors} onToggle={toggle('colors')}>
        <SelectField label={t('style.palette')} value={style.palette} onChange={(v) => setStyle((prev) => ({ ...prev, palette: v, customColors: null }))} options={palettes} />
        {style.palette && (
          <>
            <div className={S.swatches}>
              {shown.map((c, i) => (
                <input
                  key={i}
                  type="color"
                  className={S.swatch}
                  value={c.length === 7 ? c : '#000000'}
                  title={t('style.editColor')}
                  onChange={(e) => editColor(i, e.target.value)}
                />
              ))}
            </div>
            {custom && (
              <button type="button" className={S.link} onClick={() => setStyle((prev) => ({ ...prev, customColors: null }))}>
                {t('style.resetColors')}
              </button>
            )}
            <ToggleField label={t('style.reverse')} value={style.paletteReverse} onChange={set('paletteReverse')} />
          </>
        )}
      </Group>

      <Group title={t('style.text')} open={open.text} onToggle={toggle('text')}>
        <SelectField label={t('style.font')} value={style.fontFamily} onChange={set('fontFamily')} options={fonts} />
        <SliderField label={t('style.textSize')} value={style.fontScale} onChange={set('fontScale')} min={50} max={200} step={5} unit="%" />
        <ColorField
          label={t('style.textColor')}
          value={style.textColor}
          onChange={set('textColor')}
          allowEmpty
          emptyLabel={t('style.auto')}
          clearLabel={t('style.clear')}
        />
      </Group>

      <Group title={t('style.frame')} open={open.frame} onToggle={toggle('frame')}>
        <SliderField label={t('style.padding')} value={style.padding} onChange={set('padding')} min={0} max={80} unit=" px" />
        <ToggleField label={t('style.border')} value={style.borderShow} onChange={set('borderShow')} />
        {style.borderShow && (
          <>
            <ColorField label={t('style.borderColor')} value={style.borderColor} onChange={set('borderColor')} />
            <SliderField label={t('style.borderWidth')} value={style.borderWidth} onChange={set('borderWidth')} min={1} max={8} unit=" px" />
          </>
        )}
      </Group>
    </div>
  )
}
