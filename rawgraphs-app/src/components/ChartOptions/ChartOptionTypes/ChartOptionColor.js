import React from 'react'
import InilineColorPicker from '../../InlineColorPicker'
import ChartOptionSelect from './ChartOptionSelect'
import { Field } from '../../Inspector/controls'

const ChartOptionColor = ({
  value,
  error,
  onChange,
  default: defaultValue,
  label,
  isEnabled,
  ...props
}) => {
  if (props.options) {
    return (
      <ChartOptionSelect
        value={value}
        error={error}
        onChange={onChange}
        default={defaultValue}
        label={label}
        isEnabled={isEnabled}
        {...props}
      />
    )
  }
  return (
    <Field label={label} hint={error}>
      <InilineColorPicker
        disabled={!isEnabled}
        color={value}
        onChange={onChange}
      />
    </Field>
  )
}

export default React.memo(ChartOptionColor)

