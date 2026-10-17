import React from 'react'
import S from './Inspector.module.scss'

export function Field({ label, children, hint }) {
  return (
    <label className={S.field}>
      <span className={S.label}>{label}</span>
      <span className={S.control}>{children}</span>
      {hint && <span className={S.hint}>{hint}</span>}
    </label>
  )
}

export function TextField({ label, value, onChange, placeholder }) {
  return (
    <Field label={label}>
      <input
        className={S.input}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  )
}

export function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select
        className={S.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = '',
}) {
  return (
    <Field label={label}>
      <span className={S.slider}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
        />
        <span className={S.readout}>
          {value}
          {unit}
        </span>
      </span>
    </Field>
  )
}

export function ColorField({
  label,
  value,
  onChange,
  allowEmpty,
  emptyLabel = 'Auto',
  clearLabel = 'Clear',
}) {
  return (
    <Field label={label}>
      <span className={S.colorRow}>
        <input
          type="color"
          className={S.color}
          value={value || '#000000'}
          onChange={(e) => onChange(e.target.value)}
        />
        {allowEmpty && (
          <button
            type="button"
            className={S.link}
            disabled={!value}
            onClick={() => onChange('')}
          >
            {value ? clearLabel : emptyLabel}
          </button>
        )}
      </span>
    </Field>
  )
}

export function ToggleField({ label, value, onChange }) {
  return (
    <Field label={label}>
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
      />
    </Field>
  )
}

export function Group({ title, open, onToggle, children }) {
  return (
    <section className={S.group}>
      <button
        type="button"
        className={S.groupHeader}
        onClick={onToggle}
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className={S.chev}>{open ? '–' : '+'}</span>
      </button>
      {open && <div className={S.groupBody}>{children}</div>}
    </section>
  )
}

/** A titled block inside a page of the customisation panel (always open). */
export function Section({ title, extra, children }) {
  return (
    <section className={S.section}>
      {(title || extra) && (
        <div className={S.sectionHead}>
          <h4 className={S.sectionTitle}>{title}</h4>
          {extra}
        </div>
      )}
      {children}
    </section>
  )
}
