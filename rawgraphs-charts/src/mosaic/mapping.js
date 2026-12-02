// one row per record, or per pair of categories with the number of records in `size`;
// the cells are coloured by the category of the rows
export const mapData = function (data, mapping) {
  'size' in mapping ? null : (mapping.size = { value: undefined })
  return data.map((d) => ({
    column: d[mapping.colVar.value],
    row: d[mapping.rowVar.value],
    size: mapping.size.value ? d[mapping.size.value] : undefined,
    color: d[mapping.rowVar.value],
  }))
}
