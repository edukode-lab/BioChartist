// BioChartist: monthly climate of a place and the scale of the Walter-Lieth diagram
import { parseMonth } from '../rose/stats'

const mean = (values) => (values.length ? values.reduce((a, v) => a + v, 0) / values.length : NaN)
const number = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v))

/**
 * Twelve months from rows of {month, temperature, precipitation}. When the month cell
 * carries the year (dates), the precipitation of each month of each year is added up first
 * (daily records work) and then averaged over the years; temperatures are averaged. Without
 * a year every row is taken as a monthly value and both are averaged.
 * @returns {{months: {month, temperature, precipitation}[], years: number, complete: boolean,
 *   meanTemperature: number, totalPrecipitation: number}} NaN where a month has no data
 */
export function monthlyClimate(rows) {
  const months = Array.from({ length: 12 }, () => new Map())
  const years = new Set()
  rows.forEach((row, i) => {
    const when = parseMonth(row.month)
    if (!when) return
    const dated = when.year !== undefined
    if (dated) years.add(when.year)
    const key = dated ? when.year : `row ${i}`
    const bucket = months[when.month - 1]
    if (!bucket.has(key)) bucket.set(key, { t: [], p: [] })
    const t = number(row.temperature)
    const p = number(row.precipitation)
    if (Number.isFinite(t)) bucket.get(key).t.push(t)
    if (Number.isFinite(p)) bucket.get(key).p.push(p)
  })
  const out = months.map((bucket, i) => {
    const entries = Array.from(bucket.values())
    return {
      month: i + 1,
      temperature: mean(entries.map((e) => mean(e.t)).filter(Number.isFinite)),
      precipitation: mean(entries.filter((e) => e.p.length).map((e) => e.p.reduce((a, v) => a + v, 0))),
    }
  })
  const complete = out.every((m) => Number.isFinite(m.temperature) && Number.isFinite(m.precipitation))
  return {
    months: out,
    years: years.size,
    complete,
    meanTemperature: complete ? mean(out.map((m) => m.temperature)) : NaN,
    totalPrecipitation: complete ? out.reduce((a, m) => a + m.precipitation, 0) : NaN,
  }
}

/**
 * Walter-Lieth: where a precipitation (mm) falls on the temperature axis. 10 °C match
 * 20 mm, and above 100 mm the scale is compressed ten times.
 */
export const toTemperatureScale = (mm) => (mm <= 100 ? mm / 2 : 50 + (mm - 100) / 20)

/** The precipitation written next to a temperature tick. */
export const fromTemperatureScale = (t) => (t <= 50 ? t * 2 : 100 + (t - 50) * 20)
