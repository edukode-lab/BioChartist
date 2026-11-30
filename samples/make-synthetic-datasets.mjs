// Writes the synthetic example datasets of rawgraphs-app/public/sample-datasets.
// Everything is invented (names, codes and values) and deterministic, so the files never change between runs.
//   node samples/make-synthetic-datasets.mjs
import fs from 'node:fs'
import { templateTable } from '../rawgraphs-app/src/biochartist/templates.js'

const OUT = new URL('../rawgraphs-app/public/sample-datasets/', import.meta.url)
const write = (name, columns, rows) =>
  fs.writeFileSync(new URL(name, OUT), [columns.join('\t'), ...rows.map((r) => r.join('\t'))].join('\r\n') + '\r\n')

// the same tables the chart templates use
for (const [name, id] of [
  ['Rarefaction - Insect survey (synthetic).tsv', 'igraphs.rarefaction'],
  ['Venn - BINs shared among four sites (synthetic).tsv', 'igraphs.venn'],
]) {
  const t = templateTable(id, 'en')
  write(name, t.columns, t.rows.map((r) => t.columns.map((c) => r[c])))
}

// one count per day of 2025: a yearly cycle, a weekly dip and noise
let a = 97
const rand = () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rows = []
for (let d = 0; d < 365; d++) {
  const day = new Date(Date.UTC(2025, 0, 1 + d))
  const season = 14 + 12 * Math.sin(((d - 60) / 365) * 2 * Math.PI)
  const weekend = [0, 6].includes(day.getUTCDay()) ? 0.45 : 1
  const noise = 1 + (rand() - 0.5) * 0.9
  rows.push([day.toISOString().slice(0, 10), Math.max(0, Math.round(season * weekend * noise))])
}
write('Calendar heatmap - Daily trap catches (synthetic).tsv', ['date', 'catches'], rows)
console.log('wrote 3 datasets')
