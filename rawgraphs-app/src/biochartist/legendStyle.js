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

// the width of a cell: measured when the browser can, else a guess from the name
const widthOf = (cell) => {
  try {
    const w = cell.getBBox().width
    if (w > 0) return w
  } catch (e) {
    // not drawn: fall through
  }
  return labelOf(cell).length * 6.5 + 24
}

/**
 * @param {SVGSVGElement} svg
 * @param {string} order   'original' | 'az' | 'za'
 * @param {number} spacing extra pixels between categories (0 = as the chart draws it)
 * @param {number} columns categories in a vertical legend flow down this many columns (1 = one list)
 */
export function styleLegend(svg, order = 'original', spacing = 0, columns = 1) {
  const extra = Number(spacing) || 0
  const cols = Math.max(1, Math.min(6, Math.round(Number(columns)) || 1))
  if (!svg || (order === 'original' && !extra && cols < 2)) return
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
    // columns: the list is cut into equal runs, each one a column as wide as its longest name
    const flow = cols > 1 && !horizontal
    const rows = flow ? Math.ceil(cells.length / cols) : cells.length
    const colWidth = flow ? Math.max(...cells.map(widthOf)) + 16 : 0
    sorted.forEach((cell, i) => {
      group.appendChild(cell)
      if (flow) {
        const first = spots[0]
        const step = spots.length > 1 ? spots[1].y - spots[0].y : 20
        cell.setAttribute(
          'transform',
          `translate(${first.x + Math.floor(i / rows) * colWidth},${first.y + (i % rows) * (step + extra)})`
        )
        return
      }
      const p = spots[i]
      const dx = horizontal ? i * extra : 0
      const dy = horizontal ? 0 : i * extra
      cell.setAttribute('transform', `translate(${p.x + dx},${p.y + dy})`)
    })
  })
}

/**
 * A legend at the right of the plot that columns made wider than the figure: widen the figure
 * (and its background) to hold it. Needs a browser to measure; elsewhere it does nothing.
 */
export function fitLegendWidth(svg) {
  const legend = svg && Array.from(svg.children).find((n) => n.getAttribute && n.getAttribute('id') === 'legend')
  if (!legend || !legend.getBoundingClientRect) return
  const box = svg.getBoundingClientRect()
  const need = legend.getBoundingClientRect().right - box.left
  const width = Number(svg.getAttribute('width'))
  if (!(need > 0) || !width || need <= width - 4) return
  const w = Math.ceil(need + 12)
  svg.setAttribute('width', w)
  const bg = Array.from(svg.children).find((n) => n.getAttribute && n.getAttribute('id') === 'background')
  if (bg) bg.setAttribute('width', w)
  svg.removeAttribute('viewBox')
}
