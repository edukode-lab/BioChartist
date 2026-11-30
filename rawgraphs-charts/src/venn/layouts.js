// BioChartist: shapes of the Venn diagram for 2, 3 and 4 sets, in a box from -1 to 1.
// Each shape is an ellipse {cx, cy, a, b, rot} (rot in radians); circles have a = b.
// The 4-set layout is the classic one with four tilted ellipses: all 15 regions exist.

const circle = (cx, cy, r) => ({ cx, cy, a: r, b: r, rot: 0 })

export function layoutFor(n) {
  if (n === 2) return [circle(-0.32, 0, 0.6), circle(0.32, 0, 0.6)]
  if (n === 3) return [circle(0, -0.3, 0.62), circle(-0.27, 0.16, 0.62), circle(0.27, 0.16, 0.62)]
  if (n === 4) {
    const a = 0.8
    const b = a * 0.45
    const t = (40 * Math.PI) / 180
    return [
      { cx: -0.35, cy: 0.05, a, b, rot: t },
      { cx: -0.15, cy: -0.1, a, b, rot: t },
      { cx: 0.15, cy: -0.1, a, b, rot: -t },
      { cx: 0.35, cy: 0.05, a, b, rot: -t },
    ]
  }
  return null
}

export function inside(e, x, y) {
  const c = Math.cos(-e.rot)
  const s = Math.sin(-e.rot)
  const dx = x - e.cx
  const dy = y - e.cy
  const u = dx * c - dy * s
  const v = dx * s + dy * c
  return (u * u) / (e.a * e.a) + (v * v) / (e.b * e.b) <= 1
}

// SVG path of an ellipse in the box's units
export function ellipsePath(e) {
  const deg = (e.rot * 180) / Math.PI
  return (
    `M${e.cx - e.a * Math.cos(e.rot)},${e.cy - e.a * Math.sin(e.rot)}` +
    `a${e.a},${e.b} ${deg} 1,0 ${2 * e.a * Math.cos(e.rot)},${2 * e.a * Math.sin(e.rot)}` +
    `a${e.a},${e.b} ${deg} 1,0 ${-2 * e.a * Math.cos(e.rot)},${-2 * e.a * Math.sin(e.rot)}Z`
  )
}

// For every region (a bit mask of the sets it belongs to) the point farthest from its
// borders, found on a grid: that is where its number fits best, also for crescent shapes.
export function regionAnchors(shapes, size = 200) {
  const grid = new Int32Array(size * size)
  const cell = 2 / size
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = -1 + (i + 0.5) * cell
      const y = -1 + (j + 0.5) * cell
      let mask = 0
      shapes.forEach((e, n) => {
        if (inside(e, x, y)) mask |= 1 << n
      })
      grid[j * size + i] = mask
    }
  }
  const masks = Array.from(new Set(grid)).filter((m) => m !== 0)
  const anchors = new Map()
  masks.forEach((mask) => {
    // distance to the nearest cell outside the region (two-pass chamfer)
    const d = new Float32Array(size * size)
    const big = 1e6
    for (let k = 0; k < d.length; k++) d[k] = grid[k] === mask ? big : 0
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const k = j * size + i
        if (!d[k]) continue
        let v = d[k]
        v = Math.min(v, i > 0 ? d[k - 1] + 1 : 1)
        v = Math.min(v, j > 0 ? d[k - size] + 1 : 1)
        v = Math.min(v, i > 0 && j > 0 ? d[k - size - 1] + 1.4 : 1)
        v = Math.min(v, i < size - 1 && j > 0 ? d[k - size + 1] + 1.4 : 1)
        d[k] = v
      }
    }
    for (let j = size - 1; j >= 0; j--) {
      for (let i = size - 1; i >= 0; i--) {
        const k = j * size + i
        if (!d[k]) continue
        let v = d[k]
        v = Math.min(v, i < size - 1 ? d[k + 1] + 1 : 1)
        v = Math.min(v, j < size - 1 ? d[k + size] + 1 : 1)
        v = Math.min(v, i < size - 1 && j < size - 1 ? d[k + size + 1] + 1.4 : 1)
        v = Math.min(v, i > 0 && j < size - 1 ? d[k + size - 1] + 1.4 : 1)
        d[k] = v
      }
    }
    let best = -1
    let at = 0
    let cells = 0
    for (let k = 0; k < d.length; k++) {
      if (grid[k] !== mask) continue
      cells++
      if (d[k] > best) {
        best = d[k]
        at = k
      }
    }
    anchors.set(mask, {
      x: -1 + ((at % size) + 0.5) * cell,
      y: -1 + (Math.floor(at / size) + 0.5) * cell,
      room: best * cell,
      area: cells * cell * cell,
    })
  })
  return anchors
}
