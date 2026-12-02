// BioChartist: compositions in three parts, closed to one, and their centres.

/**
 * Each row as shares of its total. A row with a missing or negative part, or with nothing at all,
 * is left out.
 * @returns {{kept: [{a, b, c, row}], dropped: number}} a + b + c = 1 in every kept row
 */
export function closeRows(rows) {
  const kept = []
  rows.forEach((r, row) => {
    const parts = [r.a, r.b, r.c]
    const total = parts[0] + parts[1] + parts[2]
    if (!parts.every((v) => Number.isFinite(v) && v >= 0) || !(total > 0)) return
    kept.push({ ...r, a: parts[0] / total, b: parts[1] / total, c: parts[2] / total, row })
  })
  return { kept, dropped: rows.length - kept.length }
}

/**
 * The centre of closed compositions.
 * @param kind mean (arithmetic mean of the shares) | geometric (geometric mean of each part, closed
 *   again: the centre of compositional data analysis; it needs every part above zero)
 * @returns {null | {a, b, c, n}} n: the compositions it was taken over
 */
export function centre(points, kind = 'mean') {
  const use = kind === 'geometric' ? points.filter((p) => p.a > 0 && p.b > 0 && p.c > 0) : points
  if (!use.length) return null
  const avg = (f) => use.reduce((s, p) => s + f(p), 0) / use.length
  const m =
    kind === 'geometric'
      ? ['a', 'b', 'c'].map((k) => Math.exp(avg((p) => Math.log(p[k]))))
      : ['a', 'b', 'c'].map((k) => avg((p) => p[k]))
  const total = m[0] + m[1] + m[2]
  return { a: m[0] / total, b: m[1] / total, c: m[2] / total, n: use.length }
}
