// What a column is for (category, measure, date...), from its profile.

export function columnRole(p, nRows) {
  if (!p) return 'empty'
  if (p.fillRatio < 0.2) return 'empty'
  if (p.type === 'date' || p.dateLike) return 'date'
  if (p.type === 'number') return p.idLike ? 'id' : p.codeLike ? 'code' : 'measure'
  if (p.idLike) return 'id'
  return p.distinct <= Math.max(30, nRows * 0.5) ? 'category' : 'text'
}

export const fmt = (v) => {
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toLocaleString(undefined, { maximumFractionDigits: 4 })
  return v == null ? '' : String(v)
}

export function roleDescription(t, role, p) {
  const sample = p.sample.map(fmt).join(', ')
  switch (role) {
    case 'category':
      return t('role.category.d', { n: p.distinct, sample })
    case 'measure':
      return t('role.measure.d', { min: fmt(p.min), max: fmt(p.max) })
    case 'code':
      return t('role.code.d', { sample })
    case 'date':
      return t('role.date.d')
    case 'id':
      return t('role.id.d')
    case 'text':
      return t('role.text.d', { n: p.distinct })
    default:
      return t('role.empty.d', { pct: Math.round(p.fillRatio * 100) })
  }
}

// short glyph per role, used on column chips
export const ROLE_ICON = {
  category: 'Aa',
  measure: '#',
  code: '#',
  date: '◷',
  id: 'ID',
  text: 'T',
  empty: '∅',
}
