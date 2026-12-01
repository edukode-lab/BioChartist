// BioChartist: age (or size) classes and the two sides of a population pyramid
import * as d3 from 'd3'

const empty = (v) => v === undefined || v === null || v === ''

/**
 * The classes of the ages, youngest first, and which class each value falls in. Numbers are
 * grouped in classes of `width` (0: a round width giving about 16 classes); text is taken as
 * classes already made, ordered by the number each one starts with when all have one.
 * @returns {{labels: string[], width: number|null, classOf: (value) => number}} -1: no class
 */
export function ageClasses(values, width = 0) {
  const given = values.filter((v) => !empty(v))
  const numeric = given.length > 0 && given.every((v) => Number.isFinite(Number(v)))
  if (!numeric) {
    const names = Array.from(new Set(given.map((v) => String(v))))
    const start = (name) => {
      const found = name.match(/\d+(\.\d+)?/)
      if (!found) return NaN
      // "<5" goes before "5-9"
      return Number(found[0]) - (/^\s*[<≤]/.test(name) ? 0.5 : 0)
    }
    if (names.every((n) => Number.isFinite(start(n)))) names.sort((a, b) => start(a) - start(b))
    const index = new Map(names.map((n, i) => [n, i]))
    return { labels: names, width: null, classOf: (v) => (empty(v) ? -1 : index.get(String(v)) ?? -1) }
  }
  const numbers = given.map(Number)
  const [low, high] = d3.extent(numbers)
  const whole = numbers.every(Number.isInteger)
  let step = width > 0 ? width : d3.tickStep(low, high > low ? high : low + 1, 16)
  if (!(width > 0) && whole) step = Math.max(1, Math.round(step))
  // never more classes than can be drawn
  if ((high - low) / step > 200) step = (high - low) / 200
  const first = Math.floor(low / step + 1e-9) * step
  const count = Math.floor((high - first) / step + 1e-9) + 1
  const round = (v) => +v.toFixed(6)
  const integers = whole && Number.isInteger(step)
  const labels = d3.range(count).map((i) => {
    const from = round(first + i * step)
    if (!integers) return `${from}–${round(from + step)}`
    return step === 1 ? String(from) : `${from}–${from + step - 1}`
  })
  return {
    labels,
    width: step,
    classOf: (v) => (empty(v) || !Number.isFinite(Number(v)) ? -1 : Math.floor((Number(v) - first) / step + 1e-9)),
  }
}

const MALE = /^(male|man|men|boy|masculin|hombre|var[oó]n|macho|♂|h$)/i

/** The two sides, left first: the one the user writes, else the males, else the first to appear. */
export function sideOrder(names, left = '') {
  const wanted = String(left).trim().toLowerCase()
  const lower = names.map((n) => String(n).trim().toLowerCase())
  // "M" means male only next to "F": next to "H" it means mujer
  const letterM = lower.includes('f') ? names[lower.indexOf('m')] : undefined
  const first =
    names.find((n, i) => wanted && lower[i] === wanted) ??
    names.find((n) => MALE.test(String(n).trim())) ??
    letterM ??
    names[0]
  return [first, ...names.filter((n) => n !== first)]
}

/**
 * Individuals per class and side. Without a count each row is one individual.
 * @param rows [{age, sex, count, color}]
 * @returns {{counts: number[][], totals: number[]}} counts[side][class]
 */
export function countPyramid(rows, classes, sides) {
  const counts = sides.map(() => new Array(classes.labels.length).fill(0))
  rows.forEach((row) => {
    const side = sides.indexOf(row.sex)
    const at = classes.classOf(row.age)
    const n = row.count === undefined ? 1 : empty(row.count) ? 0 : Number(row.count)
    if (side >= 0 && at >= 0 && n > 0) counts[side][at] += n
  })
  return { counts, totals: counts.map((c) => d3.sum(c)) }
}
