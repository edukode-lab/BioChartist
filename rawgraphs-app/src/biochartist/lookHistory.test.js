import { describe, expect, it } from 'vitest'
import { DEFAULT_STYLE } from './globalStyle'
import { clockAtInput, emptyHistory, HISTORY, LOOK_PAUSE, pushUndo, recordNeeded, renameStyle, stepHistory } from './lookHistory'
import { alignKeys, hideKeys, rotateKeys } from './selection'
import { applyOffsets } from './labelDrag'

// The studio, reduced to what undo touches: a style, a history and the clock of the last edit. Every
// edit is made the way the studio makes it (recordLook, then the change); undo and redo as restore().
function studio(initial = {}) {
  const s = { style: { ...DEFAULT_STYLE, ...initial }, history: emptyHistory(), last: 0, now: 10_000 }
  const snapshot = (look) => ({ style: s.style, look })
  const api = {
    get style() {
      return s.style
    },
    get history() {
      return s.history
    },
    wait: (ms) => (s.now += ms),
    edit(change) {
      if (recordNeeded(s.last, s.now)) s.history = pushUndo(s.history, snapshot(true))
      s.last = s.now
      s.style = change(s.style)
    },
    rename: (e) => api.edit((st) => renameStyle(st, e)),
    offsets: (next) => api.edit((st) => ({ ...st, labelOffsets: next })),
    groups: (g) => api.edit((st) => ({ ...st, groups: g })),
    option: (patch) => api.edit((st) => ({ ...st, ...patch })),
    undo() {
      const back = stepHistory(s.history, 'undo', 'redo', snapshot())
      if (!back) return false
      s.history = back.history
      s.style = back.step.style
      s.last = s.now // what adjusts itself right after joins this step (see clockAtInput for the user's edits)
      return true
    },
    redo() {
      const back = stepHistory(s.history, 'redo', 'undo', snapshot())
      if (!back) return false
      s.history = back.history
      s.style = back.step.style
      s.last = s.now
      return true
    },
  }
  return api
}

// separate edits are made after a pause, as a person does them
const step = (st, fn) => {
  st.wait(LOOK_PAUSE + 100)
  fn()
}

const NS = 'http://www.w3.org/2000/svg'
function figure() {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', 300)
  svg.setAttribute('height', 200)
  ;['Axis title', 'Legend', 'Caption'].forEach((w) => {
    const t = document.createElementNS(NS, 'text')
    t.textContent = w
    svg.appendChild(t)
  })
  document.body.appendChild(svg)
  return svg
}

describe('undo covers what is edited on the canvas', () => {
  it('a renamed text, an axis title', () => {
    const st = studio()
    st.rename({ orig: 'Legend', axis: null, text: 'Leyenda' })
    expect(st.style.labels).toEqual({ Legend: 'Leyenda' })
    step(st, () => st.rename({ orig: 'x', axis: 'y', text: ' Altura (cm) ' }))
    expect(st.style.axisTitleY).toBe('Altura (cm)')
    expect(st.undo()).toBe(true)
    expect(st.style.axisTitleY).toBe(DEFAULT_STYLE.axisTitleY)
    expect(st.style.labels).toEqual({ Legend: 'Leyenda' })
    expect(st.undo()).toBe(true)
    expect(st.style.labels).toBe(DEFAULT_STYLE.labels)
    expect(st.undo()).toBe(false)
  })

  it('writing the original text back removes the rename', () => {
    const st = studio()
    st.rename({ orig: 'Legend', axis: null, text: 'Leyenda' })
    step(st, () => st.rename({ orig: 'Legend', axis: null, text: 'Legend' }))
    expect(st.style.labels).toBeNull()
    st.undo()
    expect(st.style.labels).toEqual({ Legend: 'Leyenda' })
  })

  it('a part moved, then turned, hidden and aligned', () => {
    const svg = figure()
    const st = studio()
    const moved = { 'Legend#1': { dx: 12, dy: -4, rot: 0 } }
    st.offsets(moved)
    applyOffsets(svg, moved)
    step(st, () => st.offsets(rotateKeys(svg, 1, st.style.labelOffsets, ['Legend#1'], 30)))
    expect(st.style.labelOffsets['Legend#1'].rot).toBe(30)
    step(st, () => st.offsets(hideKeys(st.style.labelOffsets, ['Caption#1'])))
    expect(st.style.labelOffsets['Caption#1'].hide).toBe(true)
    step(st, () => st.offsets(alignKeys(svg, 1, st.style.labelOffsets, ['Legend#1', 'Axis title#1'], 'left')))

    // back one step at a time: each undo drops exactly the last edit
    expect(st.undo()).toBe(true)
    expect(st.style.labelOffsets['Caption#1'].hide).toBe(true)
    expect(st.undo()).toBe(true)
    expect(st.style.labelOffsets['Caption#1']).toBeUndefined()
    expect(st.style.labelOffsets['Legend#1'].rot).toBe(30)
    expect(st.undo()).toBe(true)
    expect(st.style.labelOffsets).toEqual(moved)
    expect(st.undo()).toBe(true)
    expect(st.style.labelOffsets).toBe(DEFAULT_STYLE.labelOffsets)
    svg.remove()
  })

  it('groups: making one, and taking it apart', () => {
    const st = studio()
    st.groups([['a', 'b']])
    step(st, () => st.groups(null))
    expect(st.style.groups).toBeNull()
    st.undo()
    expect(st.style.groups).toEqual([['a', 'b']])
    st.undo()
    expect(st.style.groups).toBe(DEFAULT_STYLE.groups)
  })

  it('redo brings every kind of edit back exactly', () => {
    const st = studio()
    st.rename({ orig: 'Legend', axis: null, text: 'Leyenda' })
    step(st, () => st.offsets({ 'Legend#1': { dx: 3, dy: 3, rot: 15 } }))
    step(st, () => st.groups([['Legend#1', 'Caption#1']]))
    const final = st.style
    while (st.undo());
    expect(st.style.labels).toBe(DEFAULT_STYLE.labels)
    expect(st.style.labelOffsets).toBe(DEFAULT_STYLE.labelOffsets)
    expect(st.style.groups).toBe(DEFAULT_STYLE.groups)
    while (st.redo());
    expect(st.style).toEqual(final)
  })

  it('an edit made at once after an undo joins it, one made after the pause is a step of its own', () => {
    const st = studio()
    st.option({ title: 'A' })
    step(st, () => st.option({ title: 'B' }))
    st.undo()
    st.wait(100)
    st.option({ title: 'C' }) // the pause has not passed: not a new step
    expect(st.history.undo).toHaveLength(1)
    step(st, () => st.option({ title: 'D' }))
    expect(st.history.undo).toHaveLength(2)
    expect(st.history.redo).toHaveLength(0)
  })

  it('a new edit after an undo drops what could have been redone', () => {
    const st = studio()
    st.option({ title: 'A' })
    step(st, () => st.option({ title: 'B' }))
    st.undo()
    st.wait(LOOK_PAUSE + 100)
    st.option({ title: 'C' })
    expect(st.history.redo).toHaveLength(0)
    expect(st.redo()).toBe(false)
    st.undo()
    expect(st.style.title).toBe('A')
  })
})

describe('what makes a step', () => {
  it('edits that come one after another are one step (an arrow key held down, a slider)', () => {
    const st = studio()
    for (let i = 1; i <= 5; i++) {
      st.offsets({ 'Legend#1': { dx: i, dy: 0, rot: 0 } })
      st.wait(80)
    }
    expect(st.history.undo).toHaveLength(1)
    st.undo()
    expect(st.style.labelOffsets).toBe(DEFAULT_STYLE.labelOffsets)
  })

  it('edits after a pause are separate steps', () => {
    const st = studio()
    st.option({ title: 'A' })
    step(st, () => st.option({ title: 'B' }))
    step(st, () => st.option({ title: 'C' }))
    expect(st.history.undo).toHaveLength(3)
  })

  it('keeps the last forty steps', () => {
    const st = studio()
    for (let i = 0; i < HISTORY + 10; i++) step(st, () => st.option({ title: `t${i}` }))
    expect(st.history.undo).toHaveLength(HISTORY)
    let n = 0
    while (st.undo()) n++
    expect(n).toBe(HISTORY)
  })

  it('pauses are measured from the last edit', () => {
    expect(recordNeeded(1000, 1000 + LOOK_PAUSE)).toBe(false)
    expect(recordNeeded(1000, 1001 + LOOK_PAUSE)).toBe(true)
  })

  it('the snapshot kept for redo marks whether the step was a look or a data edit', () => {
    const h = pushUndo(emptyHistory(), { style: 1, look: true })
    const back = stepHistory(h, 'undo', 'redo', { style: 2 })
    expect(back.history.redo).toEqual([{ style: 2, look: true }])
    expect(stepHistory(emptyHistory(), 'undo', 'redo', {})).toBeNull()
  })
})

describe('renameStyle', () => {
  it('does not touch the style it receives', () => {
    const style = { ...DEFAULT_STYLE, labels: { a: 'b' } }
    const out = renameStyle(style, { orig: 'c', axis: null, text: 'd' })
    expect(style.labels).toEqual({ a: 'b' })
    expect(out.labels).toEqual({ a: 'b', c: 'd' })
  })
})

describe('an edit right after an undo', () => {
  it('is a step of its own once the user touches the page', () => {
    const now = 50_000
    // restore() leaves the clock at "now": what adjusts itself joins the step brought back
    expect(recordNeeded(now, now + 100)).toBe(false)
    expect(recordNeeded(clockAtInput(now, true), now + 100)).toBe(true)
    // also while a change of data is still settling
    expect(recordNeeded(clockAtInput(now + LOOK_PAUSE, true), now + 100)).toBe(true)
  })

  it('leaves the clock alone when nothing was brought back', () => {
    expect(clockAtInput(1234, false)).toBe(1234)
  })
})
