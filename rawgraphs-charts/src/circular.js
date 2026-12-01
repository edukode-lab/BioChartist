// BioChartist: shared by the circular charts (activity patterns, rose diagram):
// reading clock times and circular statistics. Angles are in radians.

const TAU = 2 * Math.PI

/**
 * The hour of the day (0 to 24, with its fraction) of a cell: a date, "21:35",
 * "2026-03-12 21:35:10", "9:15 p.m.", "21h35" or a number of hours. NaN otherwise.
 */
export function parseHour(value) {
  if (value instanceof Date) return value.getHours() + value.getMinutes() / 60 + value.getSeconds() / 3600
  if (typeof value === 'number') return value >= 0 && value <= 24 ? value % 24 : NaN
  const text = String(value ?? '').trim()
  const clock = text.match(/(\d{1,2})(?::|\s?h\s?)(\d{2})(?::(\d{2}(?:\.\d+)?))?\s*([ap])?\.?(?:\s?m\.?)?/i)
  if (clock) {
    let hour = Number(clock[1])
    const minutes = Number(clock[2])
    if (clock[4]) hour = (hour % 12) + (clock[4].toLowerCase() === 'p' ? 12 : 0)
    if (hour > 24 || minutes > 59) return NaN
    return (hour + minutes / 60 + Number(clock[3] || 0) / 3600) % 24
  }
  if (!/^\d+([.,]\d+)?$/.test(text)) return NaN
  return parseHour(Number(text.replace(',', '.')))
}

/** Resultant of the angles (k = 2 for orientations, where opposite directions are the same). */
export function resultant(angles, k = 1) {
  let c = 0
  let s = 0
  for (let i = 0; i < angles.length; i++) {
    c += Math.cos(k * angles[i])
    s += Math.sin(k * angles[i])
  }
  return { length: Math.hypot(c, s), angle: Math.atan2(s, c) }
}

/**
 * Mean direction, mean resultant length r and the Rayleigh test of uniformity
 * (p approximated as in Zar, Biostatistical Analysis, eq. 27.4).
 * @param axial the angles are orientations: the mean is between 0 and 180 degrees
 */
export function circularStats(angles, axial = false) {
  const n = angles.length
  if (!n) return null
  const k = axial ? 2 : 1
  const { length, angle } = resultant(angles, k)
  const r = length / n
  const p = Math.min(1, Math.exp(Math.sqrt(1 + 4 * n + 4 * (n * n - length * length)) - (1 + 2 * n)))
  const mean = (((angle % TAU) + TAU) % TAU) / k
  return { n, r, mean, p }
}
