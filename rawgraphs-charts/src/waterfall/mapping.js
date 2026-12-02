import { toNumber } from '../statchart'

// one row per subject, or several (one per visit) that the render reduces to one value
export const mapData = function (data, mapping) {
  'color' in mapping ? null : (mapping.color = { value: undefined })
  return data.map((d) => ({
    subject: d[mapping.subject.value],
    value: toNumber(d[mapping.change.value]),
    color: mapping.color.value ? d[mapping.color.value] : undefined,
  }))
}
