// one point per marker: the chromosomes are laid end to end in the render
export const mapData = function (data, mapping) {
  'label' in mapping ? null : (mapping.label = { value: undefined })
  return data.map((d) => ({
    chromosome: d[mapping.chromosome.value],
    position: d[mapping.position.value],
    p: d[mapping.pvalue.value],
    label: mapping.label.value ? d[mapping.label.value] : undefined,
  }))
}
