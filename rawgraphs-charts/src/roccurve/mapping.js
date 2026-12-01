// one row per record and score column; the name of its curve is also its color
export const mapData = function (data, mapping) {
  'group' in mapping ? null : (mapping.group = { value: undefined })
  const scores = [].concat(mapping.score.value || [])
  return scores.flatMap((column) =>
    data.map((d, row) => {
      const group = mapping.group.value ? d[mapping.group.value] : undefined
      let series = column
      if (mapping.group.value) series = scores.length > 1 ? `${column} · ${group}` : String(group)
      return { outcome: d[mapping.outcome.value], score: d[column], series, color: series, row, group }
    })
  )
}
