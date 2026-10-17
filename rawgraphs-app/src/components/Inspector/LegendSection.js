// Where the legend goes (see igraphs/legendPlace.js).
import React from 'react'
import S from './Inspector.module.scss'
import { Section, Segmented } from './controls'
import { useT } from '../../igraphs/i18n'
import { LEGEND_POSITIONS } from '../../igraphs/legendPlace'

export default function LegendSection({ style, setStyle, legendOn }) {
  const t = useT()
  const options = LEGEND_POSITIONS.map((v) => ({ value: v, label: t('legend.pos.' + v) }))
  return (
    <Section title={t('legend.position')}>
      <Segmented
        label={t('legend.position')}
        value={style.legendPosition || 'right'}
        onChange={(v) => setStyle((prev) => ({ ...prev, legendPosition: v }))}
        options={options}
      />
      {!legendOn && <p className={S.note}>{t('legend.off')}</p>}
    </Section>
  )
}
