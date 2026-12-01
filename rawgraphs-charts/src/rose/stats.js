// BioChartist: reading directions and months, and counting them in sectors
import { parseHour } from '../circular'

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
const WORDS = {
  NORTH: 'N', NORTE: 'N', SOUTH: 'S', SUR: 'S', EAST: 'E', ESTE: 'E', WEST: 'W', OESTE: 'W',
  NORTHEAST: 'NE', NORESTE: 'NE', NORDESTE: 'NE', NORTHWEST: 'NW', NOROESTE: 'NW',
  SOUTHEAST: 'SE', SURESTE: 'SE', SUDESTE: 'SE', SOUTHWEST: 'SW', SUROESTE: 'SW', SUDOESTE: 'SW',
}
const MONTHS = [
  ['jan', 'ene'], ['feb'], ['mar'], ['apr', 'abr'], ['may'], ['jun'],
  ['jul'], ['aug', 'ago'], ['sep', 'set'], ['oct'], ['nov'], ['dec', 'dic'],
]

/** Degrees clockwise from north: a number or a compass point (Spanish O means west). */
export function parseDegrees(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? ((value % 360) + 360) % 360 : NaN
  const text = String(value ?? '').trim().toUpperCase()
  if (/^-?\d+([.,]\d+)?\s*°?$/.test(text)) return parseDegrees(parseFloat(text.replace(',', '.')))
  const word = text.replace(/[\s.-]/g, '')
  const at = POINTS.indexOf(WORDS[word] || word.replace(/O/g, 'W'))
  return at < 0 ? NaN : at * 22.5
}

/**
 * Month (1 to 12) and, when the cell has it, the year: a date, "2024-03-15",
 * a number from 1 to 12 or a name in English or Spanish.
 */
export function parseMonth(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : { month: value.getMonth() + 1, year: value.getFullYear() }
  }
  const text = String(value ?? '').trim().toLowerCase()
  const iso = text.match(/^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?(?:[ t].*)?$/)
  if (iso) return Number(iso[2]) >= 1 && Number(iso[2]) <= 12 ? { month: Number(iso[2]), year: Number(iso[1]) } : null
  if (/^\d{1,2}$/.test(text)) return Number(text) >= 1 && Number(text) <= 12 ? { month: Number(text) } : null
  const at = MONTHS.findIndex((names) => names.some((name) => text.startsWith(name)))
  return at < 0 ? null : { month: at + 1 }
}

/** The angle in degrees of a value; months fall in the middle of their sector. */
export function toDegrees(value, unit) {
  if (unit === 'hours') return parseHour(value) * 15
  if (unit === 'months') {
    const m = parseMonth(value)
    return m ? (m.month - 0.5) * 30 : NaN
  }
  return parseDegrees(value)
}

/**
 * Class limits for the magnitudes: the ones written by the user ("2, 5, 8") or
 * round values that split the range in about `classes` parts.
 */
export function classLimits(values, text, classes = 4) {
  const written = String(text || '')
    .split(/[;,\s]+/)
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
  if (written.length) return Array.from(new Set(written))
  const low = Math.min(...values)
  const high = Math.max(...values)
  if (!(high > low) || classes < 2) return []
  const raw = (high - low) / classes
  const unit = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * unit).find((s) => s >= raw * 0.999)
  const out = []
  for (let v = Math.floor(low / step) * step + step; v < high - step * 1e-9; v += step) out.push(+v.toPrecision(12))
  return out
}

/**
 * Counts per sector and class. Sectors are `360 / sectors` degrees wide; with
 * `centered` the first one is centred on 0 (north), otherwise it starts there.
 * @param {{degrees, level}[]} rows level: index of the magnitude class
 */
export function countSectors(rows, { sectors, classes = 1, centered = true, axial = false }) {
  const width = 360 / sectors
  const counts = Array.from({ length: sectors }, () => new Array(classes).fill(0))
  rows.forEach(({ degrees, level = 0 }) => {
    // an orientation counts in both of its opposite directions, half in each
    const angles = axial ? [degrees % 360, (degrees + 180) % 360] : [degrees]
    angles.forEach((a) => {
      const shifted = (((a + (centered ? width / 2 : 0)) % 360) + 360) % 360
      counts[Math.floor(shifted / width + 1e-9) % sectors][level] += 1 / angles.length
    })
  })
  return counts
}
