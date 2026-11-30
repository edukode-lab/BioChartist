import React from 'react'
import S from './Inspector.module.scss'
import { ColorInput } from './ColorPicker'

/** Label + control row. `as="div"` when the control holds several buttons
 * (a <label> would send every click to the first one). */
export function Field({ label, children, hint, as: Tag = 'label' }) {
  return (
    <Tag className={S.field}>
      <span className={S.label}>{label}</span>
      <span className={S.control}>{children}</span>
      {hint && <span className={S.hint}>{hint}</span>}
    </Tag>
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

/** On/off switch (a button with role="switch"). */
export function Switch({ id, checked, onChange, disabled, label }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={!!checked}
      aria-label={label}
      disabled={disabled}
      className={`${S.switch} ${checked ? S.switchOn : ''}`}
      onClick={() => onChange(!checked)}
    />
  )
}

export function ToggleField({ label, value, onChange, disabled, hint }) {
  return (
    <Field label={label} hint={hint}>
      <Switch checked={value} onChange={onChange} disabled={disabled} />
    </Field>
  )
}

/** A few mutually exclusive choices shown side by side. */
export function Segmented({ value, onChange, options, label, disabled }) {
  return (
    <span className={S.segmented} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          disabled={disabled}
          title={o.title || (typeof o.label === 'string' ? o.label : undefined)}
          aria-label={o.title}
          className={o.value === value ? S.segOn : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </span>
  )
}

export function SegmentedField({ label, value, onChange, options }) {
  return (
    <Field label={label} as="div">
      <Segmented value={value} onChange={onChange} options={options} label={label} />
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
  palette,
  paletteName,
  disabled,
}) {
  return (
    <Field label={label} as="div">
      <span className={S.colorRow}>
        <ColorInput
          value={value}
          onChange={onChange}
          title={label}
          palette={palette}
          paletteName={paletteName}
          emptyLabel={emptyLabel}
          disabled={disabled}
        />
        {allowEmpty && value && (
          <button type="button" className={S.link} onClick={() => onChange('')}>
            {clearLabel}
          </button>
        )}
      </span>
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
