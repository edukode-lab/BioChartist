import React from 'react'
import S from './Inspector.module.scss'
import {
  ColorField,
  Section,
  SegmentedField,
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

// Chart-independent styling (titles, colours, text, frame), split in sections so
// each page of the customisation panel shows the ones that belong to it.

const alignIcon = (d) => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d={d} />
  </svg>
)
const ALIGN_ICONS = {
  left: alignIcon('M2 4h12M2 8h7M2 12h12'),
  center: alignIcon('M2 4h12M4.5 8h7M2 12h12'),
  right: alignIcon('M2 4h12M7 8h7M2 12h12'),
}

const setter = (setStyle) => (key) => (value) => setStyle((prev) => ({ ...prev, [key]: value }))

export function PresetsSection({ setStyle }) {
  const t = useT()
  return (
    <Section title={t('style.presets')}>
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
    </Section>
  )
}

export function TitlesSection({ style, setStyle }) {
  const t = useT()
  const set = setter(setStyle)
  const align = ['left', 'center', 'right'].map((a) => ({ value: a, title: t('style.' + a), label: ALIGN_ICONS[a] }))
  return (
    <Section title={t('style.titles')}>
      <TextField label={t('style.titleLabel')} value={style.title} onChange={set('title')} placeholder={t('style.titlePh')} />
      <TextField label={t('style.subtitle')} value={style.subtitle} onChange={set('subtitle')} placeholder={t('style.optional')} />
      <TextField label={t('style.caption')} value={style.caption} onChange={set('caption')} placeholder={t('style.captionPh')} />
      <SliderField label={t('style.titleSize')} value={style.titleSize} onChange={set('titleSize')} min={12} max={48} unit=" px" />
      <SegmentedField label={t('style.align')} value={style.titleAlign} onChange={set('titleAlign')} options={align} />
    </Section>
  )
}

export function ColorsSection({ style, setStyle, categories }) {
  const t = useT()
  const set = setter(setStyle)
  const palettes = PALETTES.map((p) => ({
    value: p.id,
    label: p.id ? t('palette.' + p.id) : t('style.default'),
  }))
  const pal = PALETTES.find((p) => p.id === style.palette)
  const custom = style.customColors && style.customColors.length ? style.customColors : null
  const base = custom || paletteColors(pal, categories || 8)
  const shown = style.paletteReverse ? [...base].reverse() : base
  // editing a swatch freezes what is on screen as a custom list
  const editColor = (i, value) =>
    setStyle((prev) => ({ ...prev, customColors: shown.map((c, j) => (j === i ? value : c)), paletteReverse: false }))
  return (
    <Section>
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
    </Section>
  )
}

export function TextSection({ style, setStyle }) {
  const t = useT()
  const set = setter(setStyle)
  // font names stay as they are; only the generic ones are translated
  const fonts = FONT_OPTIONS.map((f) => ({
    ...f,
    label: !f.value ? t('style.default') : f.mono ? t('style.fontMono') : f.label,
  }))
  return (
    <Section title={t('style.text')}>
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
    </Section>
  )
}

export function FrameSection({ style, setStyle }) {
  const t = useT()
  const set = setter(setStyle)
  return (
    <Section title={t('style.frame')}>
      <SliderField label={t('style.padding')} value={style.padding} onChange={set('padding')} min={0} max={80} unit=" px" />
      <ToggleField label={t('style.border')} value={style.borderShow} onChange={set('borderShow')} />
      {style.borderShow && (
        <>
          <ColorField label={t('style.borderColor')} value={style.borderColor} onChange={set('borderColor')} />
          <SliderField label={t('style.borderWidth')} value={style.borderWidth} onChange={set('borderWidth')} min={1} max={8} unit=" px" />
        </>
      )}
    </Section>
  )
}

/** All the sections in one column (used where there is no category rail). */
export default function StylePanel({ style, setStyle, categories }) {
  return (
    <div className={S.panel}>
      <PresetsSection setStyle={setStyle} />
      <TitlesSection style={style} setStyle={setStyle} />
      <ColorsSection style={style} setStyle={setStyle} categories={categories} />
      <TextSection style={style} setStyle={setStyle} />
      <FrameSection style={style} setStyle={setStyle} />
    </div>
  )
}
