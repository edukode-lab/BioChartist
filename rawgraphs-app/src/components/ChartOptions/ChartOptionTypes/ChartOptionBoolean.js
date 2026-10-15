import React from 'react'
import { Field } from '../../Inspector/controls'

const ChartOptionBoolean = ({ optionId, label, value, error, onChange, isEnabled }) => (
  <Field label={label} hint={error}>
    <input
      id={optionId}
      type="checkbox"
      checked={!!value}
      disabled={!isEnabled}
      onChange={(e) => onChange(e.target.checked)}
    />
  </Field>
)

export default React.memo(ChartOptionBoolean)

