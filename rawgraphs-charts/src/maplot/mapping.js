// one row per measurement, or per feature when its results are already computed: the
// comparison depends on the options, so the render makes it
export const mapData = function (data, mapping) {
  ;['feature', 'condition', 'measurement', 'average', 'effect', 'pvalue', 'label'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const read = (d, id) => (mapping[id].value ? d[mapping[id].value] : undefined)
  return data.map((d) => ({
    feature: read(d, 'feature'),
    condition: read(d, 'condition'),
    measurement: read(d, 'measurement'),
    average: read(d, 'average'),
    effect: read(d, 'effect'),
    p: read(d, 'pvalue'),
    label: read(d, 'label'),
  }))
}
