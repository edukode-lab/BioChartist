// one row per observation: the sectors are counted in the render
export const mapData = function (data, mapping) {
  ;['magnitude', 'group'].forEach((id) => {
    id in mapping ? null : (mapping[id] = { value: undefined })
  })
  return data.map((d) => ({
    direction: d[mapping.direction.value],
    magnitude: mapping.magnitude.value ? d[mapping.magnitude.value] : undefined,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
  }))
}
