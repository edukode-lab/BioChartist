// one row per sample with its measurements: the correlations are computed in the render
export const mapData = function (data, mapping) {
  const columns = [].concat(mapping.variables.value || [])
  return data.map((d) => ({ values: columns.map((c) => d[c]) }))
}
