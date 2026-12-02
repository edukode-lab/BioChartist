import { rowColor } from '../statchart'

// one row per record, or per pair of classes with the number of records in `size`
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['size', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    actual: d[mapping.actual.value],
    predicted: d[mapping.predicted.value],
    size: mapping.size.value ? d[mapping.size.value] : undefined,
    color: color(d),
  }))
}
