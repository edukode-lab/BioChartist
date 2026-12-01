// one row per record: the monthly values are computed in the render
export const mapData = function (data, mapping) {
  'group' in mapping ? null : (mapping.group = { value: undefined })
  return data.map((d) => ({
    month: d[mapping.month.value],
    temperature: d[mapping.temperature.value],
    precipitation: d[mapping.precipitation.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
  }))
}
