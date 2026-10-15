import React from 'react'
import ChartOptionSelect from './ChartOptionSelect'
import { Field } from '../../Inspector/controls'
import S from '../../Inspector/Inspector.module.scss'

const parse = (str) => {
  if (str === '') return undefined
  const n = parseFloat(str)
  return isNaN(n) ? undefined : n
}

const ChartOptionNumber = ({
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
  const { min, max, step } = props
  const hasRange = typeof min === 'number' && typeof max === 'number'
  const input = (
    <input
      className={hasRange ? S.numSmall : S.input}
      type="number"
      value={value ?? ''}
      step={step}
      min={min}
      max={max}
      disabled={!isEnabled}
      placeholder={defaultValue}
      onChange={(e) => onChange(parse(e.target.value))}
    />
  )
  return (
    <Field label={label} hint={error}>
      {hasRange ? (
        <span className={S.slider}>
          <input
            type="range"
            min={min}
            max={max}
            step={step ?? (max - min <= 2 ? 0.01 : 1)}
            value={value ?? defaultValue ?? min}
            disabled={!isEnabled}
            onChange={(e) => onChange(parse(e.target.value))}
          />
          {input}
        </span>
      ) : (
        input
      )}
    </Field>
  )
}

export default React.memo(ChartOptionNumber)

