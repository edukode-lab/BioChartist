import { rowColor, toNumber } from '../statchart'

// one row per composition: three parts that need not add up to 100 (they are closed in the render)
export const mapData = function (data, mapping, dataTypes, dimensions) {
  ;['group', 'label', 'color'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  const color = rowColor(mapping, dataTypes, dimensions)
  return data.map((d) => ({
    a: toNumber(d[mapping.partA.value]),
    b: toNumber(d[mapping.partB.value]),
    c: toNumber(d[mapping.partC.value]),
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    label: mapping.label.value ? d[mapping.label.value] : undefined,
    color: color(d),
  }))
}
