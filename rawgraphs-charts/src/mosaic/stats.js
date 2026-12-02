// BioChartist: contingency table of two categorical variables and the tests of independence.
import { chi2Upper, lnGamma } from '../significance/significance'
import { toNumber } from '../statchart'

const text = (v) => (v === null || v === undefined ? '' : String(v).trim())

const sorted = (names) => {
  const numeric = names.every((n) => n !== '' && Number.isFinite(Number(n)))
  return [...names].sort(numeric ? (a, b) => Number(a) - Number(b) : (a, b) => a.localeCompare(b))
}

const lnChoose = (n, k) => lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1)

/**
 * Fisher's exact test of a 2 x 2 table of whole counts, two-sided as R and SciPy: the sum of the
 * tables with the same margins that are no more likely than the one seen.
 * @returns {{p, oddsRatio}} oddsRatio is the sample one, a d / (b c)
 */
export function fisherExact([[a, b], [c, d]]) {
  const r1 = a + b
  const r2 = c + d
  const c1 = a + c
  const n = r1 + r2
  const prob = (x) => Math.exp(lnChoose(r1, x) + lnChoose(r2, c1 - x) - lnChoose(n, c1))
  const seen = prob(a)
  let p = 0
  for (let x = Math.max(0, c1 - r2); x <= Math.min(r1, c1); x++) {
    const q = prob(x)
    if (q <= seen * (1 + 1e-7)) p += q
  }
  return { p: Math.min(1, p), oddsRatio: b * c === 0 ? (a * d === 0 ? NaN : Infinity) : (a * d) / (b * c) }
}

/**
 * @param records [{column, row, size}] one per record, or per amount when `size` is given
 * @param options order: alphabetical | frequency; yates: continuity correction for 2 x 2 tables
 *   (the default of SciPy's chi2_contingency and R's chisq.test)
 * @returns {null | {columns, rows, table, colSum, rowSum, total, expected, residuals, adjusted,
 *   chi2, df, p, yates, cramerV, smallExpected, fisher}} table[j][i] counts column j, row i;
 *   residuals are Pearson's (o - e) / sqrt(e) and `adjusted` the standardized ones (Haberman);
 *   smallExpected is the share of cells expected under 5; fisher only for 2 x 2 tables of whole counts
 */
export function contingency(records, { order = 'alphabetical', yates = true } = {}) {
  const use = records
    .map((d) => ({ c: text(d.column), r: text(d.row), w: d.size === undefined ? 1 : toNumber(d.size) }))
    .filter((d) => d.c !== '' && d.r !== '' && Number.isFinite(d.w) && d.w > 0)
  if (!use.length) return null
  const weight = (key, name) => use.filter((d) => d[key] === name).reduce((s, d) => s + d.w, 0)
  const arrange = (key) => {
    const names = sorted([...new Set(use.map((d) => d[key]))])
    return order === 'frequency' ? [...names].sort((a, b) => weight(key, b) - weight(key, a) || names.indexOf(a) - names.indexOf(b)) : names
  }
  const columns = arrange('c')
  const rows = arrange('r')
  const ci = new Map(columns.map((c, j) => [c, j]))
  const ri = new Map(rows.map((r, i) => [r, i]))
  const table = columns.map(() => new Array(rows.length).fill(0))
  use.forEach((d) => (table[ci.get(d.c)][ri.get(d.r)] += d.w))
  const colSum = table.map((col) => col.reduce((a, b) => a + b, 0))
  const rowSum = rows.map((_, i) => table.reduce((s, col) => s + col[i], 0))
  const total = colSum.reduce((a, b) => a + b, 0)
  const expected = table.map((col, j) => col.map((_, i) => (colSum[j] * rowSum[i]) / total))
  const residuals = table.map((col, j) => col.map((o, i) => (o - expected[j][i]) / Math.sqrt(expected[j][i])))
  const adjusted = table.map((col, j) =>
    col.map((o, i) => (o - expected[j][i]) / Math.sqrt(expected[j][i] * (1 - colSum[j] / total) * (1 - rowSum[i] / total)))
  )
  const df = (columns.length - 1) * (rows.length - 1)
  const corrected = yates && df === 1
  let chi2 = 0
  let raw = 0
  table.forEach((col, j) =>
    col.forEach((o, i) => {
      const e = expected[j][i]
      raw += (o - e) ** 2 / e
      // as SciPy: each count moves half a unit towards its expected value, never past it
      const dev = corrected ? Math.max(0, Math.abs(o - e) - 0.5) : Math.abs(o - e)
      chi2 += (dev * dev) / e
    })
  )
  const k = Math.min(columns.length, rows.length) - 1
  const whole = table.every((col) => col.every((v) => Number.isInteger(v)))
  return {
    columns,
    rows,
    table,
    colSum,
    rowSum,
    total,
    expected,
    residuals,
    adjusted,
    chi2,
    df,
    p: df > 0 ? chi2Upper(chi2, df) : NaN,
    yates: corrected,
    cramerV: k > 0 ? Math.sqrt(raw / (total * k)) : NaN,
    smallExpected: expected.flat().filter((e) => e < 5).length / (columns.length * rows.length),
    fisher: df === 1 && whole ? fisherExact([[table[0][0], table[0][1]], [table[1][0], table[1][1]]]) : null,
  }
}
