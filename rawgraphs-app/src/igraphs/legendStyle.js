// The order and the spacing of the categories of a legend. The charts draw the legend with
// d3-svg-legend (a .legendCells group with one .cell per category, each moved with a translate);
// this reorders those cells and spreads them, for every chart, after it is drawn.

export const LEGEND_ORDERS = ['original', 'az', 'za']

const NS_NUM = /translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)/

const position = (cell) => {
  const m = NS_NUM.exec(cell.getAttribute('transform') || '')
  return m ? { x: +m[1], y: +m[2] } : { x: 0, y: 0 }
}

const labelOf = (cell) => {
  const t = cell.querySelector('text')
  return t ? (t.textContent || '').trim() : ''
}

/**
 * @param {SVGSVGElement} svg
 * @param {string} order   'original' | 'az' | 'za'
 * @param {number} spacing extra pixels between categories (0 = as the chart draws it)
 */
export function styleLegend(svg, order = 'original', spacing = 0) {
  const extra = Number(spacing) || 0
  if (!svg || (order === 'original' && !extra)) return
  svg.querySelectorAll('#legend .legendColor .legendCells, #legend .legendSize .legendCells').forEach((group) => {
    const cells = Array.from(group.children).filter((n) => n.classList && n.classList.contains('cell'))
    if (cells.length < 2) return
    // the places the chart gave the cells, from first to last
    const spots = cells.map(position).sort((a, b) => a.y - b.y || a.x - b.x)
    const horizontal = spots.every((p) => p.y === spots[0].y)
    let sorted = cells
    if (order === 'az' || order === 'za') {
      sorted = cells
        .slice()
        .sort((a, b) => labelOf(a).localeCompare(labelOf(b), undefined, { numeric: true, sensitivity: 'base' }))
      if (order === 'za') sorted.reverse()
    }
    // a continuous scale is a gradient: most of its cells have no name, and it keeps its order
    if (cells.some((c) => !labelOf(c))) return
    sorted.forEach((cell, i) => {
      group.appendChild(cell)
      const p = spots[i]
      const dx = horizontal ? i * extra : 0
      const dy = horizontal ? 0 : i * extra
      cell.setAttribute('transform', `translate(${p.x + dx},${p.y + dy})`)
    })
  })
}
