import { toNumber } from '../statchart'

// one row per observation: the response and every predictor
export const mapData = function (data, mapping) {
  'label' in mapping ? null : (mapping.label = { value: undefined })
  const xs = [].concat(mapping.predictors.value || [])
  return data.map((d, row) => ({
    y: toNumber(d[mapping.dependent.value]),
    xs: xs.map((c) => toNumber(d[c])),
    label: mapping.label.value ? d[mapping.label.value] : undefined,
    row,
  }))
}
