// one row per measurement, or per feature when its results are already computed: the
// comparisons and the classes depend on the options, so the render makes them
export const mapData = function (data, mapping) {
  ;['feature', 'condition', 'measurement', 'effect', 'pvalue', 'label'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const read = (d, id) => (mapping[id].value ? d[mapping[id].value] : undefined)
  return data.map((d) => ({
    feature: read(d, 'feature'),
    condition: read(d, 'condition'),
    measurement: read(d, 'measurement'),
    effect: read(d, 'effect'),
    p: read(d, 'pvalue'),
    label: read(d, 'label'),
  }))
}
