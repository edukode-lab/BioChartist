import React from 'react'
import { ColorInput } from '../../Inspector/ColorPicker'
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
    <Field label={label} hint={error} as="div">
      <ColorInput value={value ?? defaultValue} onChange={onChange} title={label} disabled={!isEnabled} />
    </Field>
  )
}

export default React.memo(ChartOptionColor)

