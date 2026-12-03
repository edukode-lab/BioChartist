// BioChartist: the little linear algebra the statistical charts need (small dense matrices).

/**
 * Inverse by Gauss-Jordan elimination with partial pivoting.
 * @param {number[][]} matrix square
 * @returns {number[][] | null} null when it is singular
 */
export function invert(matrix) {
  const n = matrix.length
  const a = matrix.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))])
  // singular is judged against the size of each column, so units do not matter
  const size = matrix.map((_, j) => Math.max(...matrix.map((row) => Math.abs(row[j]))))
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r
    if (!(Math.abs(a[pivot][col]) > 1e-12 * size[col])) return null
    ;[a[col], a[pivot]] = [a[pivot], a[col]]
    const d = a[col][col]
    a[col] = a[col].map((v) => v / d)
    for (let r = 0; r < n; r++) {
      const f = a[r][col]
      if (r === col || !f) continue
      a[r] = a[r].map((v, j) => v - f * a[col][j])
    }
  }
  return a.map((row) => row.slice(n))
}

/**
 * Eigenvalues and eigenvectors of a symmetric matrix (cyclic Jacobi rotations).
 * @returns {{values: number[], vectors: number[][]}} sorted from the largest value; vectors[k]
 *   belongs to values[k] and its largest component (in size) is positive
 */
export function jacobiEigen(matrix) {
  const n = matrix.length
  const a = matrix.map((row) => [...row])
  const v = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)))
  // done when what is left off the diagonal is rounding noise next to the whole matrix (sum of squares
  // against the Frobenius norm): the sum of |a_pq| against the largest diagonal term, used before, is
  // never reached past ~100 rows, so every call ran all 100 sweeps
  let norm2 = 0
  for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) norm2 += a[p][q] * a[p][q]
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q]
    if (off <= 1e-26 * norm2 || !(norm2 > 0)) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) <= 1e-300) continue
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const kp = a[k][p]
          const kq = a[k][q]
          a[k][p] = c * kp - s * kq
          a[k][q] = s * kp + c * kq
        }
        for (let k = 0; k < n; k++) {
          const pk = a[p][k]
          const qk = a[q][k]
          a[p][k] = c * pk - s * qk
          a[q][k] = s * pk + c * qk
        }
        for (let k = 0; k < n; k++) {
          const kp = v[k][p]
          const kq = v[k][q]
          v[k][p] = c * kp - s * kq
          v[k][q] = s * kp + c * kq
        }
      }
    }
  }
  const order = a.map((_, i) => i).sort((i, j) => a[j][j] - a[i][i])
  return {
    values: order.map((i) => a[i][i]),
    vectors: order.map((i) => {
      const column = v.map((row) => row[i])
      const top = column.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0)
      return top < 0 ? column.map((x) => -x) : column
    }),
  }
}
