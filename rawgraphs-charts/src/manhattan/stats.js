// BioChartist: the layout of a Manhattan plot: chromosomes in their order, laid end to end.
import { toNumber } from '../statchart'

const SEXUAL = ['X', 'Y', 'XY', 'MT', 'M']

/** "chr7" and "Chromosome 7" are both "7". */
export const chromosomeName = (v) =>
  String(v ?? '')
    .trim()
    .replace(/^(chromosome|cromosoma|chrom|chr)[\s_.-]*/i, '')

/** Numbers first, then X, Y and mitochondrial, then any other name alphabetically. */
export function compareChromosomes(a, b) {
  const rank = (name) => {
    if (/^\d+$/.test(name)) return [0, Number(name)]
    const k = SEXUAL.indexOf(name.toUpperCase())
    return k >= 0 ? [1, k] : [2, 0]
  }
  const [ga, na] = rank(a)
  const [gb, nb] = rank(b)
  return ga - gb || na - nb || a.localeCompare(b, undefined, { numeric: true })
}

/**
 * @param rows    [{chromosome, position, p, label}]
 * @param options logged: the p column already holds -log10(p)
 *                gap: space between chromosomes, as a share of the whole length
 * @returns {{points, chromosomes, length}} points have x (position along all chromosomes), y
 *   (-log10 p; a p of 0 at a tenth of the smallest positive p) and index (of their chromosome);
 *   chromosomes are {name, start, end}. Rows without chromosome, position or a usable p are left out.
 */
export function manhattanLayout(rows, { logged = false, gap = 0.008 } = {}) {
  const clean = rows
    .map((d) => ({ name: chromosomeName(d.chromosome), position: toNumber(d.position), v: toNumber(d.p), label: d.label }))
    .filter((d) => d.name !== '' && d.position >= 0 && d.v >= 0 && Number.isFinite(d.position + d.v) && (logged || d.v <= 1))
  let smallest = 1
  const span = new Map() // chromosome -> [first, last] position
  clean.forEach((d) => {
    if (d.v > 0 && d.v < smallest) smallest = d.v
    const s = span.get(d.name)
    if (!s) span.set(d.name, [d.position, d.position])
    else {
      if (d.position < s[0]) s[0] = d.position
      if (d.position > s[1]) s[1] = d.position
    }
  })
  const names = [...span.keys()].sort(compareChromosomes)
  const total = names.reduce((a, n) => a + (span.get(n)[1] - span.get(n)[0]), 0)
  // chromosomes with a single marker still take some room
  const least = (total || 1) * 0.004
  const space = (total || 1) * gap
  let at = 0
  const chromosomes = names.map((name, index) => {
    const [first, last] = span.get(name)
    const width = Math.max(last - first, least)
    const c = { name, index, first: first - (width - (last - first)) / 2, start: at, end: at + width }
    at += width + space
    return c
  })
  const of = new Map(chromosomes.map((c) => [c.name, c]))
  const points = clean.map((d) => {
    const c = of.get(d.name)
    return {
      x: c.start + (d.position - c.first),
      y: logged ? d.v : -Math.log10(d.v > 0 ? d.v : smallest / 10),
      index: c.index,
      label: d.label,
    }
  })
  return { points, chromosomes, length: Math.max(0, at - space) }
}

/**
 * One point per cell of a grid for the points under `keepAbove`: where they sit on each other the
 * figure looks the same and stays light. Points at or over `keepAbove` are all kept.
 */
export function thinPoints(points, { xScale, yScale, keepAbove, cell = 1.2 }) {
  const taken = new Set()
  return points.filter((p) => {
    if (p.y >= keepAbove) return true
    const key = `${p.index}:${Math.round(xScale(p.x) / cell)}:${Math.round(yScale(p.y) / cell)}`
    if (taken.has(key)) return false
    taken.add(key)
    return true
  })
}
