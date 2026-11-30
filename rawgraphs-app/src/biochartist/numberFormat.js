// Which decimal separator does a table use? Lab sheets come from Spanish and
// English Excel alike, and reading "0,125" with the English convention turns it
// into 125. Only values that can be read one way count as evidence ("0,5",
// "3,75", "1.234,5"); "2,250" could be either and is ignored.

const COMMA_DECIMAL = /^[-+]?(\d+,(\d{1,2}|\d{4,})|0,\d+|,\d+|\d{1,3}(\.\d{3})+,\d+|\d{1,3}(\.\d{3}){2,})$/
const DOT_DECIMAL = /^[-+]?(\d+\.(\d{1,2}|\d{4,})|0\.\d+|\.\d+|\d{1,3}(,\d{3})+\.\d+|\d{1,3}(,\d{3}){2,})$/
const MAX_ROWS = 2000

/**
 * @param {object[]} rows  raw rows (values as written by the user)
 * @returns {{decimal: string, group: string}} parsing options for rawgraphs-core
 */
export function detectNumberFormat(rows) {
  let comma = 0
  let dot = 0
  ;(rows || []).slice(0, MAX_ROWS).forEach((r) => {
    Object.values(r || {}).forEach((v) => {
      if (typeof v !== 'string') return
      const s = v.trim()
      if (COMMA_DECIMAL.test(s)) comma++
      else if (DOT_DECIMAL.test(s)) dot++
    })
  })
  if (comma > dot) return { decimal: ',', group: dot ? '' : '.' }
  // No thousands separator unless the table clearly uses one: a stray "0,125"
  // stays as text (the format assistant offers to fix it) instead of 125.
  return { decimal: '.', group: dot && !comma ? ',' : '' }
}
