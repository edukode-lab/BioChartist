// BioChartist: one value per subject for the waterfall plot, and the response category it means.

/**
 * @param rows   [{subject, value, color}]
 * @param reduce min (the best response) | last | mean, for subjects with several rows
 * @returns [{subject, value, color, rows}] subjects without a number are left out
 */
export function perSubject(rows, reduce = 'min') {
  const by = new Map()
  rows.forEach((r) => {
    const key = r.subject === null || r.subject === undefined ? '' : String(r.subject).trim()
    if (key === '' || !Number.isFinite(r.value)) return
    if (!by.has(key)) by.set(key, [])
    by.get(key).push(r)
  })
  return [...by].map(([subject, list]) => {
    const values = list.map((r) => r.value)
    const value =
      reduce === 'last' ? values[values.length - 1]
      : reduce === 'mean' ? values.reduce((a, b) => a + b, 0) / values.length
      : Math.min(...values)
    const row = reduce === 'min' ? list[values.indexOf(value)] : list[list.length - 1]
    return { subject, value, color: row.color, rows: list.length }
  })
}

/** RECIST-like category of a change in %: CR at -100, PR at or below `lower`, PD at or above `upper`. */
export function category(value, upper = 20, lower = -30) {
  if (value <= -100) return 'CR'
  if (value <= lower) return 'PR'
  if (value >= upper) return 'PD'
  return 'SD'
}

export const CATEGORY_COLORS = { PD: '#d73027', SD: '#bdbdbd', PR: '#91cf60', CR: '#1a9850' }
export const CATEGORY_NAMES = {
  PD: 'Progression',
  SD: 'Stable',
  PR: 'Partial response',
  CR: 'Complete response',
}
