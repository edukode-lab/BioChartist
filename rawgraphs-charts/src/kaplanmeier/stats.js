// BioChartist: Kaplan-Meier estimate with its interval, and the log-rank test.
import { toNumber } from '../statchart'
import { chi2Upper } from '../significance/significance'
import { invert } from '../linalg'

const text = (v) => (v === null || v === undefined ? '' : String(v).trim())
const EVENT = ['1', 'true', 'yes', 'si', 'sí', 'event', 'evento', 'dead', 'death', 'died', 'muerto', 'muerte', 'failed', 'fallo']
const CENSORED = ['0', 'false', 'no', 'censored', 'censurado', 'censura', 'alive', 'vivo']

/**
 * Which value of the event column means that the event happened: the one the user wrote, else a
 * usual name for it, else the one that is not a usual name for censored.
 */
export function eventValue(values, chosen = '') {
  const found = [...new Set(values.map(text).filter((v) => v !== ''))].sort()
  const wanted = text(chosen).toLowerCase()
  if (wanted) return found.find((v) => v.toLowerCase() === wanted) ?? text(chosen)
  return (
    found.find((v) => EVENT.includes(v.toLowerCase())) ??
    found.filter((v) => !CENSORED.includes(v.toLowerCase())).pop() ??
    '1'
  )
}

/** The usable rows as {time, event: boolean}. */
export const survivalRows = (rows, event) =>
  rows
    .map((d) => ({ ...d, time: toNumber(d.time), event: text(d.event), known: text(d.event) !== '' }))
    .filter((d) => d.known && Number.isFinite(d.time) && d.time >= 0)
    .map((d) => ({ ...d, event: d.event === event }))

/**
 * @param rows [{time, event: boolean}]
 * @returns {{n, events, steps, censored, median}} steps are the estimate after each time with an
 *   event: {time, survival, lower, upper, atRisk, events}, with the 95% interval of the
 *   exponential Greenwood formula (as lifelines and R's "log-log"); median is the first time the
 *   estimate is 0.5 or less, or null
 */
export function kaplanMeier(rows) {
  const sorted = [...rows].sort((a, b) => a.time - b.time)
  const n = sorted.length
  const steps = []
  const censored = []
  let survival = 1
  let sum = 0
  let events = 0
  for (let i = 0; i < n; ) {
    const time = sorted[i].time
    let d = 0
    let j = i
    for (; j < n && sorted[j].time === time; j++) if (sorted[j].event) d++
    const atRisk = n - i
    if (d) {
      survival *= 1 - d / atRisk
      sum += atRisk > d ? d / (atRisk * (atRisk - d)) : Infinity
      events += d
      let lower = survival
      let upper = survival
      if (survival > 0 && survival < 1 && Number.isFinite(sum)) {
        const half = (1.959964 * Math.sqrt(sum)) / Math.abs(Math.log(survival))
        lower = Math.pow(survival, Math.exp(half))
        upper = Math.pow(survival, Math.exp(-half))
      }
      steps.push({ time, survival, lower, upper, atRisk, events: d })
    }
    if (j - i > d) censored.push({ time, survival, count: j - i - d })
    i = j
  }
  const half = steps.find((s) => s.survival <= 0.5 + 1e-12)
  return { n, events, steps, censored, median: half ? half.time : null }
}

/** How many are still followed at a time (those whose time is that or later). */
export const atRiskAt = (rows, time) => rows.filter((d) => d.time >= time).length

/**
 * Log-rank test of equal survival between two or more groups.
 * @param groups array of arrays of {time, event: boolean}
 * @returns {null | {chi2, df, p}}
 */
export function logRank(groups) {
  const k = groups.length
  if (k < 2 || groups.some((g) => !g.length)) return null
  const all = groups.flatMap((rows, g) => rows.map((d) => ({ time: d.time, event: d.event, g })))
  all.sort((a, b) => a.time - b.time)
  const risk = groups.map((g) => g.length)
  const diff = new Array(k).fill(0)
  const cov = Array.from({ length: k }, () => new Array(k).fill(0))
  for (let i = 0; i < all.length; ) {
    const time = all[i].time
    const deaths = new Array(k).fill(0)
    const leaving = new Array(k).fill(0)
    for (; i < all.length && all[i].time === time; i++) {
      leaving[all[i].g]++
      if (all[i].event) deaths[all[i].g]++
    }
    const total = risk.reduce((a, b) => a + b, 0)
    const d = deaths.reduce((a, b) => a + b, 0)
    if (d) {
      const spread = total > 1 ? (d * (total - d)) / (total - 1) : 0
      for (let g = 0; g < k; g++) {
        diff[g] += deaths[g] - (d * risk[g]) / total
        for (let h = 0; h < k; h++) cov[g][h] += spread * (risk[g] / total) * ((g === h ? 1 : 0) - risk[h] / total)
      }
    }
    for (let g = 0; g < k; g++) risk[g] -= leaving[g]
  }
  // the differences add up to zero: one group is left out
  const inverse = invert(cov.slice(0, -1).map((row) => row.slice(0, -1)))
  if (!inverse) return null
  const chi2 = inverse.reduce((a, row, g) => a + row.reduce((b, v, h) => b + diff[g] * v * diff[h], 0), 0)
  return { chi2, df: k - 1, p: chi2Upper(chi2, k - 1) }
}
