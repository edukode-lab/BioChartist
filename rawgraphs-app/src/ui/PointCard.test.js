import { afterEach, describe, expect, it, vi } from 'vitest'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import PointCard from './PointCard'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// invented data
const rows = [
  { site: 'A1', group: 'x', value: 1 },
  { site: 'B2', group: 'y', value: 2 },
  { site: 'C3', group: 'x', value: 3 },
]
const types = { site: 'string', group: 'string', value: 'number' }
const mapping = { x: { value: ['value'] }, color: { value: ['group'] } }
const items = [
  { key: 'p1', index: 0 },
  { key: 'p2', index: 1 },
  { key: 'p3', index: 2 },
]

let root, host
const show = (props) => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(<PointCard rows={rows} types={types} mapping={mapping} onPin={() => {}} {...props} />))
  return host
}
const buttons = (el) => [...el.querySelectorAll('button')]
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('removing pinned labels from the point card', () => {
  it('one point: a button removes its label, only when it has one', () => {
    const onUnpin = vi.fn()
    let el = show({ items: [items[1]], pinned: new Set(['p2']), onUnpin })
    const remove = buttons(el).find((b) => b.textContent === 'Quitar etiqueta')
    act(() => remove.click())
    expect(onUnpin).toHaveBeenCalledWith(['p2'])
    act(() => root.unmount())
    host.remove()
    el = show({ items: [items[0]], pinned: new Set(['p2']), onUnpin })
    expect(buttons(el).some((b) => b.textContent === 'Quitar etiqueta')).toBe(false)
  })

  it('several points: a cross on each labelled line and one button for all of them', () => {
    const onUnpin = vi.fn()
    const el = show({ items, pinned: new Set(['p1', 'p3', 'other']), onUnpin })
    const crosses = buttons(el).filter((b) => b.getAttribute('aria-label')?.startsWith('Quitar la etiqueta'))
    expect(crosses.map((b) => b.getAttribute('aria-label'))).toEqual(['Quitar la etiqueta de la fila 1', 'Quitar la etiqueta de la fila 3'])
    act(() => crosses[1].click())
    expect(onUnpin).toHaveBeenLastCalledWith(['p3'])
    const all = buttons(el).find((b) => b.textContent === 'Quitar etiquetas (2)')
    act(() => all.click())
    expect(onUnpin).toHaveBeenLastCalledWith(['p1', 'p3'])
  })

  it('nothing to remove where no point has a label or labels cannot be changed', () => {
    let el = show({ items, pinned: new Set(), onUnpin: () => {} })
    expect(buttons(el).some((b) => /Quitar/.test(b.textContent + b.getAttribute('aria-label')))).toBe(false)
    act(() => root.unmount())
    host.remove()
    el = show({ items, pinned: new Set(['p1']), onUnpin: null })
    expect(buttons(el).some((b) => /Quitar/.test(b.textContent + b.getAttribute('aria-label')))).toBe(false)
  })
})
