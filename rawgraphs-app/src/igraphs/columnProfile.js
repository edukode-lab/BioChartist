// Quick statistics about each column, used to guess what a column is for
// (a category, a measurement, an identifier...) and to explain it in plain words.

const typeOf = (t) => (typeof t === 'string' ? t : t && t.type) || 'string'
const MAX_ROWS = 5000

const ID_NAME = /^(no\.?|nro\.?|n[°º]|#|id|index|indice|índice|num|numero|número|row|fila|consecutivo)$/i
// names of columns that count things: small whole numbers there are measurements, not codes
const COUNT_NAME = /\b(count|counts|number|num|total|seasons?|episodes?|cantidad|n[uú]mero|conteo|recuento|temporadas?|episodios?|edad|age)\b/i

export function profileColumns(dataset, dataTypes) {
  const rows = dataset.length > MAX_ROWS ? dataset.slice(0, MAX_ROWS) : dataset
  const profiles = {}
  Object.keys(dataTypes).forEach((name) => {
    const type = typeOf(dataTypes[name])
    const values = rows
      .map((r) => r[name])
      .filter((v) => v != null && v !== '' && !(typeof v === 'number' && isNaN(v)))
    const keys = values.map((v) => (v instanceof Date ? v.getTime() : v))
    const distinct = new Set(keys)
    const filled = values.length
    const uniqueRatio = filled ? distinct.size / filled : 0

    let isInteger = false
    let sequential = false
    let min
    let max
    if (type === 'number' && filled) {
      const nums = values.map(Number)
      isInteger = nums.every((n) => Number.isInteger(n))
      min = Math.min(...nums)
      max = Math.max(...nums)
      sequential = isInteger && uniqueRatio > 0.95 && max - min + 1 <= filled * 1.1
    }
    // years (2015..2024) are a time axis, not row numbers or codes, even when
    // the table has one row per year
    const yearLike = isInteger && min >= 1800 && max <= 2100
    // an identifier: numbered rows, or text that is different on every row
    const idLike =
      (type === 'number' && ((sequential && !yearLike) || (ID_NAME.test(name.trim()) && uniqueRatio > 0.9))) ||
      (type === 'string' && filled > 20 && uniqueRatio > 0.9)

    // a small set of integer codes (0/1/2, 1..5): a category, not a measurement
    // (unless the name says it counts something: seasons, episodes, number of...)
    const codeLike =
      type === 'number' && isInteger && !yearLike && distinct.size <= 10 && filled >= distinct.size * 3 && !COUNT_NAME.test(name.trim())

    // yes/no style columns (0/1, si/no, -/x): weak categories
    const flag = filled > 2 && distinct.size <= 2
    // ISO dates kept as text (the parser did not recognise them)
    const dateLike =
      type === 'string' && filled > 0 && values.every((v) => /^\d{4}-\d{2}-\d{2}/.test(String(v)))

    profiles[name] = {
      codeLike,
      flag,
      dateLike,
      name,
      type,
      filled,
      fillRatio: rows.length ? filled / rows.length : 0,
      distinct: distinct.size,
      uniqueRatio,
      isInteger,
      min,
      max,
      idLike,
      constant: distinct.size <= 1,
      sample: Array.from(distinct).slice(0, 3),
      valueSet: type === 'string' ? distinct : null,
    }
  })
  return profiles
}
