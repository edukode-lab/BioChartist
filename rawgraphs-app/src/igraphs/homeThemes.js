// Backgrounds of the home screen's top band. The user picks one from the top
// bar; the choice is remembered in this browser.

// `swatch` is the little preview in the picker
export const HOME_THEMES = [
  { id: 'mosaic', name: 'home.theme.mosaic', swatch: 'linear-gradient(120deg, #1f5f86, #1f9e8a)' },
  { id: 'waves', name: 'home.theme.waves', swatch: 'linear-gradient(160deg, #1d4d6b, #0f2233)' },
  { id: 'grid', name: 'home.theme.grid', swatch: 'linear-gradient(180deg, #e7f0f7, #f7f8fa)' },
  {
    id: 'aurora',
    name: 'home.theme.aurora',
    swatch: 'radial-gradient(circle at 20% 30%, #a5a1f3, transparent 60%), radial-gradient(circle at 80% 30%, #8fdcea, transparent 60%), #f7f8fa',
  },
  { id: 'contour', name: 'home.theme.contour', swatch: '#efece1' },
  { id: 'network', name: 'home.theme.network', swatch: 'linear-gradient(160deg, #4f46e5, #0b1020 70%)' },
]

const KEY = 'ig-home-theme'
export const DEFAULT_HOME_THEME = HOME_THEMES[0].id // the first of the list

export const isHomeTheme = (id) => HOME_THEMES.some((t) => t.id === id)

export function loadHomeTheme() {
  try {
    const saved = window.localStorage.getItem(KEY)
    if (isHomeTheme(saved)) return saved
  } catch (e) {
    // storage may be blocked: use the default
  }
  return DEFAULT_HOME_THEME
}

export function saveHomeTheme(id) {
  try {
    window.localStorage.setItem(KEY, id)
  } catch (e) {
    // not critical
  }
}
