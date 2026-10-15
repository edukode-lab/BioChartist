// Resizable panes: a size in px remembered per pane, and a draggable gutter.
import React, { useCallback, useRef, useState } from 'react'
import S from './ui.module.scss'

const KEY = 'ig-pane-'

function load(key, fallback) {
  try {
    const v = parseFloat(window.localStorage.getItem(KEY + key))
    return Number.isFinite(v) ? v : fallback
  } catch (e) {
    return fallback
  }
}

/** [size, setSize, reset] clamped to [min, max] and saved in localStorage. */
export function usePaneSize(key, initial, min, max) {
  const [size, setRaw] = useState(() => Math.min(max, Math.max(min, load(key, initial))))
  const setSize = useCallback(
    (v) => {
      const next = Math.round(Math.min(max, Math.max(min, v)))
      setRaw(next)
      try {
        window.localStorage.setItem(KEY + key, String(next))
      } catch (e) {
        // not critical
      }
    },
    [key, min, max]
  )
  const reset = useCallback(() => setSize(initial), [setSize, initial])
  return [size, setSize, reset]
}

/**
 * Draggable divider. `direction` is the axis it resizes: 'x' (vertical bar)
 * or 'y' (horizontal bar). `sign` = -1 when the pane grows towards the start.
 */
export function Gutter({ direction = 'x', size, setSize, reset, sign = 1, label, className = '' }) {
  const start = useRef(null)
  const [active, setActive] = useState(false)

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { pos: direction === 'x' ? e.clientX : e.clientY, size }
    setActive(true)
  }
  const onPointerMove = (e) => {
    if (!start.current) return
    const pos = direction === 'x' ? e.clientX : e.clientY
    setSize(start.current.size + sign * (pos - start.current.pos))
  }
  const end = () => {
    start.current = null
    setActive(false)
  }
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 50 : 10
    const back = direction === 'x' ? 'ArrowLeft' : 'ArrowUp'
    const fwd = direction === 'x' ? 'ArrowRight' : 'ArrowDown'
    if (e.key === back) setSize(size - sign * step)
    else if (e.key === fwd) setSize(size + sign * step)
    else return
    e.preventDefault()
  }

  return (
    <div
      role="separator"
      aria-orientation={direction === 'x' ? 'vertical' : 'horizontal'}
      aria-label={label}
      aria-valuenow={size}
      tabIndex={0}
      title={label}
      className={`${S.gutter} ${direction === 'x' ? S.gutterX : S.gutterY} ${active ? S.gutterActive : ''} ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    />
  )
}
