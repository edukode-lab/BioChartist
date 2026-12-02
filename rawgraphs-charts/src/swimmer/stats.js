// BioChartist: the bars and events of a swimmer plot from one row per subject or per event.

const YES = /^(1|y|yes|s|si|sí|true|t|x|ongoing|en curso|continua|continúa)$/i

/** Whether a cell says yes (a true boolean, a number other than 0 or a word such as yes, sí, true). */
export const isYes = (v) =>
  v === true || (typeof v === 'number' ? v !== 0 && Number.isFinite(v) : v !== null && v !== undefined && YES.test(String(v).trim()))

/**
 * @param rows [{subject, start, end, group, color, eventTime, event, ongoing}]
 * @param order descending | ascending | group | data
 * @returns [{subject, start, end, group, color, ongoing, events: [{time, kind}]}] the bar of a
 *   subject goes from its earliest start to its latest end; rows without a subject or an end are
 *   left out, but their events still count when the subject has a bar
 */
export function swimmers(rows, order = 'descending') {
  const by = new Map()
  rows.forEach((r) => {
    const key = r.subject === null || r.subject === undefined ? '' : String(r.subject).trim()
    if (key === '') return
    if (!by.has(key)) by.set(key, { subject: key, start: Infinity, end: -Infinity, group: r.group, color: r.color, ongoing: false, events: [] })
    const s = by.get(key)
    if (Number.isFinite(r.end)) s.end = Math.max(s.end, r.end)
    s.start = Math.min(s.start, Number.isFinite(r.start) ? r.start : 0)
    if (isYes(r.ongoing)) s.ongoing = true
    if (Number.isFinite(r.eventTime)) {
      const kind = r.event === null || r.event === undefined || String(r.event).trim() === '' ? 'Event' : String(r.event).trim()
      s.events.push({ time: r.eventTime, kind })
    }
  })
  const bars = [...by.values()].filter((s) => Number.isFinite(s.end) && s.end >= s.start)
  const length = (s) => s.end - s.start
  if (order === 'ascending') bars.sort((a, b) => length(a) - length(b))
  else if (order === 'group') {
    const name = (s) => (s.group === null || s.group === undefined ? '' : String(s.group))
    const groups = [...new Set(bars.map(name))]
    bars.sort((a, b) => groups.indexOf(name(a)) - groups.indexOf(name(b)) || length(b) - length(a))
  } else if (order !== 'data') bars.sort((a, b) => length(b) - length(a))
  return bars
}
