// Small colour helpers for the colour picker (hex <-> HSV) and its recent list.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/** "#abc", "abc", "#AABBCC" → "#aabbcc"; anything else → null */
export function normalizeHex(input) {
  const s = String(input || '').trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{3}$/.test(s)) return '#' + s.split('').map((c) => c + c).join('')
  if (/^[0-9a-f]{6}$/.test(s)) return '#' + s
  return null
}

/** @returns {{h: number, s: number, v: number}} h 0-360, s and v 0-1 */
export function hexToHsv(hex) {
  const n = normalizeHex(hex) || '#000000'
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? d / max : 0, v: max }
}

export function hsvToHex({ h, s, v }) {
  const hh = ((h % 360) + 360) % 360
  const ss = clamp(s, 0, 1)
  const vv = clamp(v, 0, 1)
  const f = (n) => {
    const k = (n + hh / 60) % 6
    return vv - vv * ss * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

const RECENT_KEY = 'ig-recent-colors'
const RECENT_MAX = 8

export function loadRecent() {
  try {
    const list = JSON.parse(window.localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(list) ? list.map(normalizeHex).filter(Boolean).slice(0, RECENT_MAX) : []
  } catch (e) {
    return []
  }
}

/** Puts a colour first in the recent list (no duplicates) and returns the list. */
export function pushRecent(hex) {
  const c = normalizeHex(hex)
  if (!c) return loadRecent()
  const list = [c, ...loadRecent().filter((x) => x !== c)].slice(0, RECENT_MAX)
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch (e) {
    // not critical
  }
  return list
}
