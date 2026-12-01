// Colours page: palettes shown as strips and grouped by use, the chart's
// categories with the colour each one gets (editable one by one), and the
// fill opacity. Category colours are stored by name (style.colorsByCategory),
// so they survive reordering and new rows.
import React, { useState } from 'react'
import S from './Inspector.module.scss'
import { ColorField, Section, SegmentedField, SelectField, SliderField } from './controls'
import { ColorInput } from './ColorPicker'
import { cssToHex, PALETTE_GROUPS, PALETTES, paletteColors } from '../../biochartist/globalStyle'
import { useT } from '../../biochartist/i18n'

const CATS_SHOWN = 12

const stripColors = (p) => (p.interpolate ? paletteColors(p, 7) : p.colors.slice(0, 12))

function Strip({ colors }) {
  return (
    <span className={S.strip} aria-hidden="true">
      {colors.map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  )
}

const REVERSE_ICON = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M3 5h9l-2.5-2.5M13 11H4l2.5 2.5" />
  </svg>
)

const START = PALETTES.find((p) => p.id === 'petroleo')

function PaletteList({ style, setStyle, defaultColors }) {
  const t = useT()
  const [all, setAll] = useState(false)
  const selected = PALETTES.find((p) => p.id === style.palette) || PALETTES[0]
  // collapsed: the most useful groups, plus the one holding the current palette
  const groups = all ? PALETTE_GROUPS : PALETTE_GROUPS.filter((g) => g === 'safe' || g === 'journals' || g === 'pastel' || g === selected.group)
  const choose = (id) => setStyle((prev) => ({ ...prev, palette: id, customColors: null }))
  const row = (p, colors) => (
    <button
      key={p.id || 'default'}
      type="button"
      role="radio"
      aria-checked={p.id === selected.id}
      className={`${S.palRow} ${p.id === selected.id ? S.palOn : ''}`}
      onClick={() => choose(p.id)}
    >
      <span className={S.palName}>{t('paln.' + (p.id || 'default'))}</span>
      <Strip colors={colors} />
    </button>
  )
  return (
    <div className={S.palList} role="radiogroup" aria-label={t('style.palette')}>
      {row(PALETTES[0], defaultColors.length ? defaultColors : ['#1f77b4', '#ff7f0e', '#2ca02c'])}
      {/* the colours new figures start with, always at hand */}
      {row(START, stripColors(START))}
      {groups.map((g) => (
        <React.Fragment key={g}>
          <div className={S.palHead}>{t('palg.' + g)}</div>
          {PALETTES.filter((p) => p.group === g && p.id !== START.id).map((p) => row(p, stripColors(p)))}
        </React.Fragment>
      ))}
      <button type="button" className={S.palMore} onClick={() => setAll((v) => !v)}>
        {all ? t('colors.fewer') : t('colors.all', { n: PALETTES.length - 1 })}
      </button>
    </div>
  )
}

export default function ColorsPage({ style, setStyle, palette, colors, continuous }) {
  const t = useT()
  const [allCats, setAllCats] = useState(false)
  const selected = PALETTES.find((p) => p.id === style.palette)
  const custom = style.customColors && style.customColors.length ? style.customColors : null
  const defaults = ((colors && colors.items) || []).map((it) => ({ name: it.name, color: cssToHex(it.color), default: cssToHex(it.color), custom: false }))
  const items = palette && palette.items && palette.items.length ? palette.items : defaults
  const overrides = style.colorsByCategory || {}
  const anyOverride = Object.keys(overrides).length > 0
  const field = colors && colors.field
  // the swatches offered in each category's colour picker
  const popColors = selected && selected.id ? custom || paletteColors(selected, Math.max(items.length, 8)) : defaults.map((d) => d.color)
  const popName = selected && selected.id ? t('paln.' + selected.id) : t('paln.default')

  const setCat = (name, hex) =>
    setStyle((prev) => ({ ...prev, colorsByCategory: { ...(prev.colorsByCategory || {}), [name]: hex } }))
  const resetCat = (name) =>
    setStyle((prev) => {
      const next = { ...(prev.colorsByCategory || {}) }
      delete next[name]
      return { ...prev, colorsByCategory: Object.keys(next).length ? next : null }
    })
  const single = items.length === 1 && !field
  const shown = allCats ? items : items.slice(0, CATS_SHOWN)

  // a gradient over numbers or dates: the colour scheme below is chosen with the chart's own
  // scale editor; the category palettes do not apply, so they are not offered
  if (continuous) {
    return (
      <Section title={t('style.palette')}>
        <p className={S.note}>{t('colors.continuousHelp')}</p>
      </Section>
    )
  }

  return (
    <>
      {items.length > 1 && !single && (
        <Section title={t('colors.highlightTitle')}>
          <>
                <SelectField
                  label={t('colors.highlight')}
                  value={style.highlight && items.some((it) => it.name === style.highlight) ? style.highlight : ''}
                  onChange={(v) => setStyle((prev) => ({ ...prev, highlight: v || null }))}
                  options={[{ value: '', label: t('colors.highlightNone') }, ...items.map((it) => ({ value: it.name, label: it.name }))]}
                />
                {style.highlight && items.some((it) => it.name === style.highlight) && (
                  <SegmentedField
                    label={t('colors.highlightRest')}
                    value={style.highlightRest}
                    onChange={(v) => setStyle((prev) => ({ ...prev, highlightRest: v }))}
                    options={['light', 'grey'].map((v) => ({ value: v, label: t('colors.highlightRest.' + v) }))}
                  />
                )}
          </>
          <p className={S.note}>{t('colors.highlightHelp')}</p>
        </Section>
      )}

      <Section
        title={t('style.palette')}
        extra={
          <button
            type="button"
            className={`${S.iconBtn} ${style.paletteReverse ? S.iconBtnOn : ''}`}
            disabled={!style.palette}
            aria-pressed={!!style.paletteReverse}
            title={t('style.reverse')}
            aria-label={t('style.reverse')}
            onClick={() => setStyle((prev) => ({ ...prev, paletteReverse: !prev.paletteReverse }))}
          >
            {REVERSE_ICON}
          </button>
        }
      >
        <PaletteList style={style} setStyle={setStyle} defaultColors={defaults.map((d) => d.default)} />
        {custom && (
          <p className={S.note}>
            {t('colors.legacyCustom')}{' '}
            <button type="button" className={S.link} onClick={() => setStyle((prev) => ({ ...prev, customColors: null }))}>
              {t('style.resetColors')}
            </button>
          </p>
        )}
      </Section>

      {palette && palette.status === 'continuous' ? (
        <Section>
          <p className={S.note}>{t('style.paletteContinuous')}</p>
        </Section>
      ) : (
        items.length > 0 && (
          <Section
            title={single ? t('colors.shapes') : field ? t('colors.byCategory', { field }) : t('colors.byCategoryNoField')}
            extra={
              anyOverride && (
                <button type="button" className={S.link} onClick={() => setStyle((prev) => ({ ...prev, colorsByCategory: null }))}>
                  {t('colors.resetAll')}
                </button>
              )
            }
          >
            <ul className={S.catList}>
              {shown.map((it) => (
                <li key={it.name} className={S.catRow}>
                  <ColorInput
                    compact
                    value={it.color}
                    onChange={(hex) => setCat(it.name, hex)}
                    title={single ? t('colors.allShapes') : it.name}
                    palette={popColors}
                    paletteName={popName}
                  />
                  <span className={S.catName} title={it.name}>
                    {single ? t('colors.allShapes') : it.name}
                  </span>
                  <span className={S.catHex}>{(it.color || '').toUpperCase()}</span>
                  {it.custom ? (
                    <button type="button" className={S.catReset} onClick={() => resetCat(it.name)} title={t('colors.resetOne')} aria-label={t('colors.resetOne')}>
                      ↺
                    </button>
                  ) : (
                    <span className={S.catReset} aria-hidden="true" />
                  )}
                </li>
              ))}
            </ul>
            {items.length > CATS_SHOWN && (
              <button type="button" className={S.link} onClick={() => setAllCats((v) => !v)}>
                {allCats ? t('colors.fewerCats') : t('colors.allCats', { n: items.length })}
              </button>
            )}
            {palette && palette.status === 'extended' && (
              <p className={S.note}>{t('style.paletteTooMany', { colors: palette.colors, n: palette.categories })}</p>
            )}
          </Section>
        )
      )}

      <Section title={t('colors.options')}>
        <ColorField
          label={t('colors.background')}
          value={style.background}
          onChange={(v) => setStyle((prev) => ({ ...prev, background: v }))}
          allowEmpty
          emptyLabel={t('colors.backgroundAuto')}
          clearLabel={t('style.clear')}
        />
        <SliderField
          label={t('colors.fillOpacity')}
          value={style.fillOpacity ?? 100}
          onChange={(v) => setStyle((prev) => ({ ...prev, fillOpacity: v }))}
          min={10}
          max={100}
          step={5}
          unit="%"
        />
      </Section>
    </>
  )
}
