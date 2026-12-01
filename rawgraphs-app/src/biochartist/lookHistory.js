// The undo history of the figure: what is saved, when a new step starts and how a step is brought back.
// The studio keeps two stacks of snapshots (undo and redo); every edit that changes how the figure
// looks (options, style, a text renamed, a part moved, turned, hidden, aligned or grouped on the
// canvas) goes through recordNeeded and pushUndo before it changes the state.

export const HISTORY = 40
// changes that come one after another (dragging a slider, an arrow key held down) are a single step:
// a new step starts after this pause
export const LOOK_PAUSE = 600

/** True when an edit made at `now` starts a new undo step (the last one was at `lastLook`). */
export const recordNeeded = (lastLook, now) => now - lastLook > LOOK_PAUSE

export const emptyHistory = () => ({ undo: [], redo: [] })

/**
 * The clock when the user touches the page. After bringing a step back the clock stays quiet, so the
 * figure can settle without recording anything; the first touch of the user ends that quiet time,
 * and what they edit next is a step of its own however soon it comes.
 * @param restored true when a step was brought back and the user has done nothing since
 */
export const clockAtInput = (lastLook, restored) => (restored ? 0 : lastLook)

/** The history after a new edit: the snapshot is saved and what could be redone is gone. */
export const pushUndo = (history, snapshot) => ({ undo: [...history.undo, snapshot].slice(-HISTORY), redo: [] })

/**
 * Take one step back (from = 'undo', to = 'redo') or forward (the other way round).
 * @param current the snapshot of the figure as it is now, kept on the other stack
 * @returns null when there is nothing to bring back; else {step, history} with the snapshot to restore
 */
export function stepHistory(history, from, to, current) {
  const stack = history[from]
  if (!stack.length) return null
  const step = stack[stack.length - 1]
  return { step, history: { [from]: stack.slice(0, -1), [to]: [...history[to], { ...current, look: step.look }] } }
}

/** A text edited on the canvas: an axis title is the axis own, any other name goes to the figure names. */
export function renameStyle(style, { orig, axis, text }) {
  if (axis) return { ...style, [axis === 'y' ? 'axisTitleY' : 'axisTitleX']: text.trim() }
  const next = { ...(style.labels || {}) }
  if (text.trim() && text.trim() !== orig) next[orig] = text.trim()
  else delete next[orig]
  return { ...style, labels: Object.keys(next).length ? next : null }
}
