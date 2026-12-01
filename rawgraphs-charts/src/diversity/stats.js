// BioChartist: diversity profiles from Hill numbers (Hill 1973; Jost 2006)

/**
 * The effective number of species of order q: (sum p^q)^(1 / (1 - q)).
 * q = 0 is the richness, q -> 1 the exponential of Shannon, q = 2 the inverse of Simpson.
 * @param {number[]} counts abundance of each species; zeros are absent species
 */
export function hillNumber(counts, q) {
  const present = counts.filter((v) => v > 0)
  const total = present.reduce((a, v) => a + v, 0)
  if (!total) return 0
  if (Math.abs(q - 1) < 1e-9) {
    return Math.exp(present.reduce((a, v) => a - (v / total) * Math.log(v / total), 0))
  }
  return Math.pow(present.reduce((a, v) => a + Math.pow(v / total, q), 0), 1 / (1 - q))
}

/**
 * One profile per site. Rows add up by species; without a count each row is one individual.
 * @returns {{group, color, richness, total, points: {q, d}[]}[]} in order of appearance
 */
export function profiles(rows, { qMax = 3, steps = 60 } = {}) {
  const sites = new Map()
  rows.forEach((row) => {
    if (row.species === undefined || row.species === null || row.species === '') return
    const empty = row.count === undefined
    const count = empty ? 1 : row.count === null || row.count === '' ? 0 : Number(row.count)
    if (!(count > 0)) return
    if (!sites.has(row.group)) sites.set(row.group, { group: row.group, color: row.color, species: new Map() })
    const species = sites.get(row.group).species
    species.set(row.species, (species.get(row.species) || 0) + count)
  })
  const top = qMax > 0 ? qMax : 3
  // the orders usually read (0, 1, 2) are always evaluated exactly
  const qs = Array.from(
    new Set([...Array.from({ length: steps + 1 }, (_, i) => (top * i) / steps), 1, 2].filter((q) => q <= top))
  ).sort((a, b) => a - b)
  return Array.from(sites.values()).map(({ group, color, species }) => {
    const counts = Array.from(species.values())
    return {
      group,
      color,
      richness: counts.length,
      total: counts.reduce((a, v) => a + v, 0),
      points: qs.map((q) => ({ q, d: hillNumber(counts, q) })),
    }
  })
}
