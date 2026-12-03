// BioChartist: hierarchical clustering of the rows and columns of a matrix, no dependencies.
// The merges follow the conventions of scipy.cluster.hierarchy.linkage so they can be compared.

const sum = (v) => v.reduce((a, b) => a + b, 0)
const mean = (v) => sum(v) / v.length

/** Distance between two vectors. metric: euclidean | cityblock | correlation | braycurtis */
export function distance(a, b, metric = 'euclidean') {
  const n = a.length
  switch (metric) {
    case 'cityblock':
      return sum(a.map((x, i) => Math.abs(x - b[i])))
    case 'braycurtis': {
      const den = sum(a.map((x, i) => Math.abs(x + b[i])))
      return den === 0 ? 0 : sum(a.map((x, i) => Math.abs(x - b[i]))) / den
    }
    case 'correlation': {
      const ma = mean(a)
      const mb = mean(b)
      let ab = 0
      let aa = 0
      let bb = 0
      for (let i = 0; i < n; i++) {
        ab += (a[i] - ma) * (b[i] - mb)
        aa += (a[i] - ma) ** 2
        bb += (b[i] - mb) ** 2
      }
      return aa > 0 && bb > 0 ? 1 - ab / Math.sqrt(aa * bb) : 0
    }
    default:
      return Math.sqrt(sum(a.map((x, i) => (x - b[i]) ** 2)))
  }
}

/** Square matrix of the distances between the vectors. */
export function distanceMatrix(vectors, metric = 'euclidean') {
  const n = vectors.length
  const d = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = distance(vectors[i], vectors[j], metric)
  }
  return d
}

/**
 * Agglomerative clustering from a distance matrix.
 * method: average (UPGMA) | complete | single | ward (the distances must be euclidean)
 * @returns {number[][]} n - 1 rows [a, b, distance, size]; the leaves are 0..n-1 and the cluster
 *   made in row i is n + i, with a < b in every row (the linkage matrix of SciPy)
 */
export function linkage(dist, method = 'average') {
  const n = dist.length
  if (n < 2) return []
  // the distances between the current clusters live in one n x n typed array; a new cluster takes the
  // slot of the first of the two it joins (a Map keyed by "i|j" strings, used before, was ~10x slower
  // and kept every pair ever made). Same scan order, so the same ties win.
  const d = new Float64Array(n * n)
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i * n + j] = dist[i][j]
  const slot = new Int32Array(2 * n - 1)
  const size = new Float64Array(2 * n - 1)
  for (let i = 0; i < n; i++) {
    slot[i] = i
    size[i] = 1
  }
  let active = Array.from({ length: n }, (_, i) => i)
  const rows = []
  for (let step = 0; step < n - 1; step++) {
    let best = Infinity
    let bi = -1
    let bj = -1
    for (let x = 0; x < active.length; x++) {
      const row = slot[active[x]] * n
      for (let y = x + 1; y < active.length; y++) {
        const v = d[row + slot[active[y]]]
        if (v < best) {
          best = v
          bi = active[x]
          bj = active[y]
        }
      }
    }
    const id = n + step
    const ni = size[bi]
    const nj = size[bj]
    const si = slot[bi]
    const sj = slot[bj]
    active.forEach((k) => {
      if (k === bi || k === bj) return
      const sk = slot[k]
      const dik = d[si * n + sk]
      const djk = d[sj * n + sk]
      const nk = size[k]
      let v
      if (method === 'single') v = Math.min(dik, djk)
      else if (method === 'complete') v = Math.max(dik, djk)
      else if (method === 'ward') v = Math.sqrt(Math.max(0, ((ni + nk) * dik * dik + (nj + nk) * djk * djk - nk * best * best) / (ni + nj + nk)))
      else v = (ni * dik + nj * djk) / (ni + nj)
      d[si * n + sk] = v
      d[sk * n + si] = v
    })
    slot[id] = si
    size[id] = ni + nj
    active = active.filter((k) => k !== bi && k !== bj).concat(id)
    rows.push([Math.min(bi, bj), Math.max(bi, bj), best, ni + nj])
  }
  return rows
}

/** Order of the leaves: the first of the two joined clusters comes first (as leaves_list of SciPy). */
export function leafOrder(Z) {
  const n = Z.length + 1
  if (n === 1) return [0]
  // walked with a stack: a chain of single linkage is as deep as the rows, too deep for recursion
  const out = []
  const stack = [2 * n - 2]
  while (stack.length) {
    const id = stack.pop()
    if (id < n) out.push(id)
    else stack.push(Z[id - n][1], Z[id - n][0])
  }
  return out
}

/**
 * The segments of the dendrogram: each merge joins two branches at its distance.
 * @returns {{a: {pos, h}, b: {pos, h}, h}[]} pos is the place along the leaves (0 = the first leaf)
 *   and h the height each branch starts from (0 for a leaf)
 */
export function dendrogramSegments(Z) {
  const n = Z.length + 1
  const order = leafOrder(Z)
  const place = new Map(order.map((leaf, i) => [leaf, i]))
  const at = new Map()
  const node = (id) => (id < n ? { pos: place.get(id), h: 0 } : at.get(id))
  const out = []
  Z.forEach(([a, b, h], i) => {
    const na = node(a)
    const nb = node(b)
    out.push({ a: na, b: nb, h })
    at.set(n + i, { pos: (na.pos + nb.pos) / 2, h })
  })
  return out
}

/** Standardise a matrix by rows or columns as z scores (n - 1); missing values (null) are left alone. */
export function zScore(matrix, by) {
  if (by !== 'rows' && by !== 'columns') return matrix.map((r) => r.slice())
  const lines = by === 'rows' ? matrix : matrix[0].map((_, j) => matrix.map((r) => r[j]))
  const scaled = lines.map((line) => {
    const v = line.filter((x) => Number.isFinite(x))
    if (v.length < 2) return line.map((x) => (Number.isFinite(x) ? 0 : x))
    const m = mean(v)
    const sd = Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / (v.length - 1))
    return line.map((x) => (Number.isFinite(x) ? (sd > 0 ? (x - m) / sd : 0) : x))
  })
  return by === 'rows' ? scaled : matrix.map((_, i) => scaled.map((col) => col[i]))
}
