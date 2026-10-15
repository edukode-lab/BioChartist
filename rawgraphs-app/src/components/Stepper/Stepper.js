import React from 'react'
import S from './Stepper.module.scss'

/**
 * steps: [{ id, label, enabled }]; the bar offers Back / Next between enabled steps.
 */
export default function Stepper({ steps, current, onChange, nextLabel }) {
  const index = steps.findIndex((s) => s.id === current)
  const prev = steps[index - 1]
  const next = steps[index + 1]
  return (
    <div className={S.bar}>
      <ol className={S.steps}>
        {steps.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              disabled={!s.enabled}
              aria-current={s.id === current ? 'step' : undefined}
              className={`${S.step} ${s.id === current ? S.active : ''} ${
                i < index ? S.done : ''
              }`}
              onClick={() => onChange(s.id)}
            >
              <span className={S.num}>{i + 1}</span>
              {s.label}
            </button>
          </li>
        ))}
      </ol>
      <div className={S.actions}>
        {prev && (
          <button type="button" className={S.btn} onClick={() => onChange(prev.id)}>
            Back
          </button>
        )}
        {next && (
          <button
            type="button"
            className={`${S.btn} ${S.primary}`}
            disabled={!next.enabled}
            onClick={() => onChange(next.id)}
          >
            {nextLabel || `Next: ${next.label}`}
          </button>
        )}
      </div>
    </div>
  )
}
