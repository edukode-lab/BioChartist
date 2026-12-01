// one point per row: the classes depend on the thresholds, so the render assigns them
export const mapData = function (data, mapping) {
  'label' in mapping ? null : (mapping.label = { value: undefined })
  return data.map((d) => ({
    effect: d[mapping.effect.value],
    p: d[mapping.pvalue.value],
    label: mapping.label.value ? d[mapping.label.value] : undefined,
  }))
}
