
export function objectsToMatrix(listOfObjects, columns) {
  return listOfObjects.map((obj) => {
    return columns.map((col) => obj[col])
  })
}

export function matrixToObjects(matrix, columns) {
  return matrix.map((record) => {
    const obj = {}
    for (let i = 0; i < columns.length; i++) {
      // BioChartist: a column called "__proto__" would set the prototype of the row (or vanish)
      if (columns[i] !== "__proto__") obj[columns[i]] = record[i]
      else Object.defineProperty(obj, columns[i], {
        value: record[i],
        writable: true,
        enumerable: true,
        configurable: true,
      })
    }
    return obj
  })
}