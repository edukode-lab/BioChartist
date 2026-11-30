// Axes page (lines, gridlines, tick labels, numbers) and the shape outline and
// patterns of the Shapes page. They work on the drawn figure, for every chart
// that has d3 axes or data shapes (see biochartist/axesStyle.js).
import React from 'react'
import S from './Inspector.module.scss'
import { ColorField, Section, SegmentedField, SelectField, SliderField, TextField, ToggleField } from './controls'
import { useT } from '../../biochartist/i18n'
import PatternList from './PatternList'
import { strokeFor } from '../../biochartist/globalStyle'

const setter = (setStyle) => (key) => (value) => setStyle((prev) => ({ ...prev, [key]: value }))

export function AxesSection({ style, setStyle, hasAxes }) {
  const t = useT()
  const set = setter(setStyle)
  const grid = ['none', 'y', 'x', 'both'].map((v) => ({ value: v, label: t('axes.grid.' + v) }))
  const dash = ['solid', 'dashed', 'dotted'].map((v) => ({ value: v, label: t('axes.dash.' + v) }))
  const valuesOptions = ['all', 'x', 'y', 'none'].map((v) => ({ value: v, label: t('axes.values.' + v), title: t('axes.values.' + v + '.d') }))
  const shown = ['all', 'x', 'y', 'none'].map((v) => ({ value: v, label: t('axes.show.' + v), title: t('axes.show.' + v + '.d') }))
  const marks = [
    { value: 'point', label: '1.5', title: t('axes.point') },
    { value: 'comma', label: '1,5', title: t('axes.comma') },
  ]
  const decimals = ['auto', 0, 1, 2, 3].map((v) => ({ value: v, label: v === 'auto' ? t('axes.auto') : String(v) }))
  return (
    <>
      {hasAxes === false && <p className={S.note}>{t('axes.none')}</p>}
      {hasAxes !== false && (
        <>
          <Section title={t('axes.lines')}>
            <SelectField label={t('axes.show')} value={style.axisLines} onChange={set('axisLines')} options={shown} />
            <SelectField label={t('axes.values')} value={style.axisValues} onChange={set('axisValues')} options={valuesOptions} />
            <ToggleField label={t('axes.ticks')} value={style.axisTicks !== false} onChange={set('axisTicks')} />
            <SliderField
              label={t('axes.width')}
              value={style.axisWidth}
              onChange={set('axisWidth')}
              min={0}
              max={4}
              step={0.5}
              unit={style.axisWidth ? ' px' : ` · ${t('axes.auto')}`}
            />
            <ColorField
              label={t('axes.color')}
              value={style.axisColor}
              onChange={set('axisColor')}
              allowEmpty
              emptyLabel={t('style.auto')}
              clearLabel={t('style.clear')}
            />
            <SliderField label={t('axes.fontScale')} value={style.axisFontScale} onChange={set('axisFontScale')} min={50} max={200} step={5} unit="%" />
            <TextField label={t('axes.titleX')} value={style.axisTitleX || ''} placeholder={t('axes.titleAuto')} onChange={set('axisTitleX')} />
            <TextField label={t('axes.titleY')} value={style.axisTitleY || ''} placeholder={t('axes.titleAuto')} onChange={set('axisTitleY')} />
            <SliderField label={t('axes.titleScale')} value={style.axisTitleScale || 100} onChange={set('axisTitleScale')} min={50} max={250} step={5} unit="%" />
            <ColorField
              label={t('axes.textColor')}
              value={style.axisTextColor}
              onChange={set('axisTextColor')}
              allowEmpty
              emptyLabel={t('style.auto')}
              clearLabel={t('style.clear')}
            />
          </Section>
          <Section title={t('axes.gridTitle')}>
            <SelectField label={t('axes.grid')} value={style.axisGrid} onChange={set('axisGrid')} options={grid} />
            {style.axisGrid !== 'none' && (
              <>
                <SelectField label={t('axes.dash')} value={style.gridDash} onChange={set('gridDash')} options={dash} />
                <SliderField label={t('axes.gridWidth')} value={Number(style.gridWidth) || 1} onChange={set('gridWidth')} min={0.5} max={4} step={0.5} unit=" px" />
                <ColorField label={t('axes.gridColor')} value={style.gridColor} onChange={set('gridColor')} />
              </>
            )}
          </Section>
        </>
      )}
      <Section title={t('axes.numbers')}>
        <SegmentedField label={t('axes.decimalMark')} value={style.decimalMark} onChange={set('decimalMark')} options={marks} />
        <SelectField label={t('axes.decimals')} value={style.decimals} onChange={set('decimals')} options={decimals} />
        <p className={S.note}>{t('axes.numbersHelp')}</p>
      </Section>
    </>
  )
}

export function ShapesSection({ style, setStyle, hasRects, hasFills, chartId, categories }) {
  const t = useT()
  const stroke = strokeFor(style, chartId)
  const set = setter(setStyle)
  return (
    <Section title={t('shapes.title')}>
      {hasRects !== false && (
        <SliderField
          label={t('shapes.radius')}
          value={style.barRadius}
          onChange={set('barRadius')}
          min={0}
          max={16}
          unit={style.barRadius ? ' px' : t('shapes.radiusNone')}
        />
      )}
      {hasRects !== false && Number(style.barRadius) > 0 && (
        <SegmentedField
          label={t('shapes.corners')}
          value={style.barCorners}
          onChange={set('barCorners')}
          options={['all', 'end'].map((v) => ({ value: v, label: t('shapes.corners.' + v) }))}
        />
      )}
      {hasFills !== false && (
        <>
          <SliderField
            label={t('shapes.stroke')}
            value={stroke}
            onChange={set('shapeStroke')}
            min={0}
            max={4}
            step={0.5}
            unit={stroke ? ' px' : ` · ${t('shapes.noStroke')}`}
          />
          {stroke > 0 && (
            <ToggleField label={t('shapes.strokeMatch')} value={!!style.shapeStrokeMatch} onChange={set('shapeStrokeMatch')} />
          )}
          {stroke > 0 && style.shapeStrokeMatch && (
            <SliderField label={t('shapes.strokeDarken')} value={style.shapeStrokeDarken} onChange={set('shapeStrokeDarken')} min={0} max={60} step={5} unit="%" />
          )}
          {stroke > 0 && !style.shapeStrokeMatch && (
            <ColorField label={t('shapes.strokeColor')} value={style.shapeStrokeColor} onChange={set('shapeStrokeColor')} />
          )}
          <ToggleField label={t('shapes.patterns')} value={style.patterns} onChange={set('patterns')} />
          <p className={S.note}>{t('shapes.patternsHelp')}</p>
          {style.patterns && categories && categories.length > 0 && <PatternList style={style} setStyle={setStyle} items={categories} />}
        </>
      )}
      {hasFills === false && <p className={S.note}>{t('shapes.noFills')}</p>}
    </Section>
  )
}
