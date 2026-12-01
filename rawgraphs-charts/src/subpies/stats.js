// BioChartist: the groups of a pie with sub-pies, and the parts inside each one

const empty = (v) => v === undefined || v === null || v === ''

/**
 * Adds up the rows by group and by subgroup. Without a size each row counts as 1.
 * @param rows [{group, subgroup, size, color}]
 * @param maxParts the largest number of parts shown in a sub-pie: the smallest ones are
 *   added up as "others" (0: no limit)
 * @returns {{groups: {group, color, total, parts: {name, value, other?: number}[]}[], total}}
 *   biggest group first with `sort: 'size'`, in order of appearance otherwise
 */
export function groupParts(rows, { sort = 'size', maxParts = 8 } = {}) {
  const groups = new Map()
  rows.forEach((row) => {
    if (empty(row.group) || empty(row.subgroup)) return
    const value = row.size === undefined ? 1 : empty(row.size) ? 0 : Number(row.size)
    if (!(value > 0)) return
    if (!groups.has(row.group)) groups.set(row.group, { group: row.group, color: row.color, parts: new Map() })
    const parts = groups.get(row.group).parts
    parts.set(row.subgroup, (parts.get(row.subgroup) || 0) + value)
  })
  const out = Array.from(groups.values()).map(({ group, color, parts }) => {
    let list = Array.from(parts, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
    if (maxParts >= 2 && list.length > maxParts) {
      const rest = list.slice(maxParts - 1)
      list = [...list.slice(0, maxParts - 1), { name: 'Others', value: rest.reduce((a, p) => a + p.value, 0), other: rest.length }]
    }
    return { group, color, parts: list, total: list.reduce((a, p) => a + p.value, 0) }
  })
  if (sort === 'size') out.sort((a, b) => b.total - a.total)
  return { groups: out, total: out.reduce((a, g) => a + g.total, 0) }
}
