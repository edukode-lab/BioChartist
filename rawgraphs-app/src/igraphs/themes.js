// User themes: a style without its content (titles, names, order, panel
// letter), saved in this browser and shareable as a JSON file, so every
// figure of a paper or thesis can look the same. Also the style clipboard
// used to copy the look of one chart onto another.
import { CONTENT_KEYS, DEFAULT_STYLE } from './globalStyle'

const THEMES_KEY = 'ig-themes'
const COPY_KEY = 'ig-style-copy'
export const FILE_TAG = 'igraphs-themes'

/** The style keys a theme carries, with only known keys. */
export function themeStyle(style) {
  const out = {}
  Object.keys(DEFAULT_STYLE).forEach((k) => {
    if (!CONTENT_KEYS.includes(k) && style && k in style) out[k] = style[k]
  })
  return out
}

/** A theme applied on top of the current style: the content stays. */
export function applyTheme(current, themeStyleValues) {
  return {
    ...DEFAULT_STYLE,
    ...Object.fromEntries(CONTENT_KEYS.map((k) => [k, current[k]])),
    ...themeStyle(themeStyleValues),
  }
}

function read(key, fallback) {
  try {
    const v = JSON.parse(window.localStorage.getItem(key))
    return v ?? fallback
  } catch (e) {
    return fallback
  }
}
function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (e) {
    return false
  }
}

/** @returns {{id: string, name: string, style: object}[]} */
export function loadThemes() {
  const list = read(THEMES_KEY, [])
  return Array.isArray(list) ? list.filter((th) => th && typeof th.name === 'string' && th.style && typeof th.style === 'object') : []
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

/** A name not used yet: "Tesis", "Tesis (2)"… */
export function uniqueName(name, list) {
  const base = String(name || '').trim() || 'Tema'
  const taken = new Set(list.map((th) => th.name))
  if (!taken.has(base)) return base
  let i = 2
  while (taken.has(`${base} (${i})`)) i++
  return `${base} (${i})`
}

export function saveTheme(name, style) {
  const list = loadThemes()
  const theme = { id: newId(), name: uniqueName(name, list), style: themeStyle(style) }
  write(THEMES_KEY, [...list, theme])
  return loadThemes()
}

export function deleteTheme(id) {
  write(THEMES_KEY, loadThemes().filter((th) => th.id !== id))
  return loadThemes()
}

/** The text of a themes file. */
export function exportThemes(list) {
  return JSON.stringify({ format: FILE_TAG, version: 1, themes: list.map(({ name, style }) => ({ name, style: themeStyle(style) })) }, null, 2)
}

/**
 * Adds the themes of a file to the saved ones (names made unique).
 * @returns {{list: object[], added: number}}
 * @throws when the text is not a themes file
 */
export function importThemes(text) {
  const data = JSON.parse(text)
  if (!data || data.format !== FILE_TAG || !Array.isArray(data.themes)) throw new Error('not a themes file')
  let list = loadThemes()
  let added = 0
  data.themes.forEach((th) => {
    if (!th || !th.style || typeof th.style !== 'object') return
    list = [...list, { id: newId(), name: uniqueName(th.name, list), style: themeStyle(th.style) }]
    added++
  })
  write(THEMES_KEY, list)
  return { list: loadThemes(), added }
}

export function copyStyle(style) {
  return write(COPY_KEY, themeStyle(style))
}

/** The copied style, or null. */
export function copiedStyle() {
  const s = read(COPY_KEY, null)
  return s && typeof s === 'object' ? s : null
}
