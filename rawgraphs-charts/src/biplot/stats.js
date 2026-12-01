// BioChartist: principal component analysis of a table of measurements.
import { toNumber } from '../statchart'
import { jacobiEigen } from '../linalg'

/**
 * @param rows    [{values: [...]}] one row per sample; rows with a missing value are left out
 * @param names   the name of each variable
 * @param options scale: give every variable a variance of 1 (a PCA of the correlations)
 * @returns {null | {rows, names, dropped, explained, values, loadings, scores}} variables that do
 *   not vary are dropped; explained is the share of the variance of each component; loadings[k]
 *   is the unit eigenvector of component k (its largest part positive) and values[k] its
 *   variance; scores[i][k] is sample i on component k. null with fewer than 2 variables or 3 rows.
 */
export function pca(rows, names, { scale = true } = {}) {
  const clean = rows
    .map((d) => ({ ...d, values: d.values.map(toNumber) }))
    .filter((d) => d.values.every(Number.isFinite))
  const n = clean.length
  if (n < 3) return null
  const columns = names.map((name, j) => {
    const x = clean.map((d) => d.values[j])
    const mean = x.reduce((a, b) => a + b, 0) / n
    const sd = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1))
    return { name, j, mean, sd }
  })
  const used = columns.filter((c) => c.sd > 1e-12 * Math.max(1, Math.abs(c.mean)))
  const p = used.length
  if (p < 2) return null
  const z = clean.map((d) => used.map((c) => (d.values[c.j] - c.mean) / (scale ? c.sd : 1)))
  const cov = used.map((_, a) => used.map((__, b) => z.reduce((s, row) => s + row[a] * row[b], 0) / (n - 1)))
  const eig = jacobiEigen(cov)
  const values = eig.values.map((v) => Math.max(0, v))
  const total = values.reduce((a, b) => a + b, 0)
  return {
    rows: clean,
    names: used.map((c) => c.name),
    dropped: columns.filter((c) => !used.includes(c)).map((c) => c.name),
    values,
    explained: values.map((v) => v / total),
    loadings: eig.vectors,
    scores: z.map((row) => eig.vectors.map((v) => v.reduce((s, w, j) => s + w * row[j], 0))),
  }
}
