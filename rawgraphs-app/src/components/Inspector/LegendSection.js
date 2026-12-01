// Where the legend goes (see biochartist/legendPlace.js).
import React from 'react'
import S from './Inspector.module.scss'
import { Section, Segmented, SegmentedField, SliderField, TextField } from './controls'
import { useT } from '../../biochartist/i18n'
import { LEGEND_POSITIONS } from '../../biochartist/legendPlace'
import { LEGEND_ORDERS } from '../../biochartist/legendStyle'

export default function LegendSection({ style, setStyle, legendOn }) {
  const t = useT()
  const options = LEGEND_POSITIONS.map((v) => ({ value: v, label: t('legend.pos.' + v) }))
  const orders = LEGEND_ORDERS.map((v) => ({ value: v, label: t('legend.order.' + v) }))
  return (
    <Section title={t('legend.position')}>
      <Segmented
        label={t('legend.position')}
        value={style.legendPosition || 'right'}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendPosition: v }))}
        options={options}
      />
      <div style={{ height: 14 }} />
      <TextField
        label={t('legend.title')}
        value={style.legendTitle || ''}
        placeholder={t('legend.titleAuto')}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendTitle: v }))}
      />
      <SegmentedField
        label={t('legend.order')}
        value={style.legendOrder || 'original'}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendOrder: v }))}
        options={orders}
      />
      <SliderField
        label={t('legend.columns')}
        value={Number(style.legendColumns) || 1}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendColumns: v }))}
        min={1}
        max={6}
        step={1}
      />
      <SliderField
        label={t('legend.spacing')}
        value={Number(style.legendSpacing) || 0}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendSpacing: v }))}
        min={-12}
        max={30}
        step={1}
        unit=" px"
      />
      {!legendOn && <p className={S.note}>{t('legend.off')}</p>}
    </Section>
  )
}
