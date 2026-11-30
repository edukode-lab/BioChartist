import React from 'react'
import { Field, Switch } from '../../Inspector/controls'

const ChartOptionBoolean = ({ optionId, label, value, error, onChange, isEnabled }) => (
  <Field label={label} hint={error}>
    <Switch id={optionId} checked={!!value} disabled={!isEnabled} onChange={onChange} />
  </Field>
)

export default React.memo(ChartOptionBoolean)
