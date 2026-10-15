import React from 'react'
import ChartOptionSelect from './ChartOptionSelect'
import { Field } from '../../Inspector/controls'
import S from '../../Inspector/Inspector.module.scss'

const ChartOptionText = ({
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
      <input
        className={S.input}
        type="text"
        value={value ?? ''}
        disabled={!isEnabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={defaultValue}
      />
    </Field>
  )
}

export default React.memo(ChartOptionText)

