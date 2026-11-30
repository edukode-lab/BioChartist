import React from 'react'
import isObject from 'lodash/isObject'
import { Field } from '../../Inspector/controls'
import S from '../../Inspector/Inspector.module.scss'
import { useOptionText } from '../../../biochartist/i18n'

const ChartOptionSelect = ({
  options = [],
  value,
  error,
  onChange,
  default: defaultValue,
  label,
  isEnabled = true,
  disabled,
  ...props
}) => {
  const tr = useOptionText()
  return (
  <Field label={label} hint={error}>
    <select
      className={S.input}
      value={value ?? defaultValue}
      disabled={disabled ?? !isEnabled}
      onChange={(e) => {
        const stringValue = e.target.value
        onChange(props.type === 'number' ? Number(stringValue) : stringValue)
      }}
    >
      {options.map((option) =>
        isObject(option) ? (
          <option key={option.value} value={option.value}>
            {tr(option.label, 'value')}
          </option>
        ) : (
          <option key={option} value={option}>
            {tr(option, 'value')}
          </option>
        )
      )}
    </select>
  </Field>
  )
}

export default React.memo(ChartOptionSelect)

