// Writes the fictional "treat.tsv" tables used by the harness scripts (invented groups and values).
import fs from 'node:fs'
let a = 5
const rand = () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const normal = (m, sd) => m + sd * Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand())
const table = (groups, n) => ['treatment\treplicate\theight_cm', ...groups.flatMap(([g, m, sd]) => Array.from({ length: n }, (_, i) => `${g}\t${i + 1}\t${(Math.round(normal(m, sd) * 10) / 10).toFixed(1).replace(/\.0$/, '')}`))].join('\n') + '\n'
fs.writeFileSync(new URL('./estilo/treat.tsv', import.meta.url), table([['Control', 18, 2.5], ['Tratamiento A', 22, 3], ['Tratamiento B', 20, 4]], 12))
fs.writeFileSync(new URL('./panel/treat.tsv', import.meta.url), table([['Control', 18, 2.5], ['A', 22, 3], ['B', 20, 4], ['C', 16, 3.5]], 6))
