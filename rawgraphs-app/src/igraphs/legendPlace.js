// Where the legend goes. The charts always draw it to the right of the plot
// (a #legend group at x = width, with the svg widened by legendWidth); this
// moves it below, above or inside the plot after the chart is drawn.
// Category legends laid out below or above flow in rows instead of a column.

export const LEGEND_POSITIONS = ['right', 'bottom', 'top', 'inside']

const NS = 'http://www.w3.org/2000/svg'

function bbox(node, fallback) {
  try {
    const b = node.getBBox()
    if (b && (b.width || b.height)) return b
  } catch (e) {
    // not in the document (or jsdom): estimate
  }
  return fallback
}

const textWidth = (t) => bbox(t, { width: (t.textContent || '').length * 6 }).width

/** Lays the cells of one legend block in rows no wider than maxWidth. @returns its height */
function flowBlock(block, maxWidth, extra = 0) {
  const cells = block.querySelector('.legendCells')
  let rows = 0
  let rowH = 20
  if (cells) {
    let x = 0
    let row = 0
    const list = Array.from(cells.children).filter((n) => n.classList && n.classList.contains('cell'))
    // circles of a size legend are taller than a colour swatch
    rowH = Math.max(20, ...list.map((c) => bbox(c, { height: 15 }).height + 6)) + extra / 2
    list.forEach((cell) => {
      const text = cell.querySelector('text')
      const shape = cell.querySelector('rect, circle, path')
      const shapeW = shape ? bbox(shape, { width: 15 }).width || 15 : 15
      const w = shapeW + 5 + (text ? textWidth(text) : 0) + 16 + extra
      if (x > 0 && x + w > maxWidth) {
        x = 0
        row++
      }
      cell.setAttribute('transform', `translate(${x},${row * rowH})`)
      x += w
    })
    rows = list.length ? row + 1 : 0
  }
  const title = block.querySelector('.legendTitle')
  const estimate = rows * rowH + (title ? 20 : 0)
  return Math.max(estimate, bbox(block, { height: estimate }).height)
}

/** Category legends in rows, size and colour blocks stacked. @returns the height used */
function flowCells(legend, maxWidth, extra = 0) {
  let y = 0
  legend.querySelectorAll('.legendSize, .legendColor').forEach((block) => {
    block.setAttribute('transform', `translate(0,${y})`)
    y += flowBlock(block, maxWidth, extra) + 10
  })
  return Math.max(0, y - 10)
}

/**
 * @param {SVGSVGElement} svg  the chart, just drawn
 * @param {string} position    one of LEGEND_POSITIONS
 * @param {object} options     the chart's visual options (width, height, margins, legendWidth)
 */
export function placeLegend(svg, position, options = {}) {
  if (!position || position === 'right' || !options.showLegend) return
  const legend = Array.from(svg.children).find((n) => n.getAttribute && n.getAttribute('id') === 'legend')
  if (!legend) return
  const width = Number(options.width)
  const height = Number(options.height)
  if (!width || !height) return
  const left = Number(options.marginLeft) || 0
  const right = Number(options.marginRight) || 0
  const top = Number(options.marginTop) || 0
  const legendWidth = Number(options.legendWidth) || 200

  // the plot no longer needs the extra width on the right
  svg.setAttribute('width', width)
  const bg = Array.from(svg.children).find((n) => n.getAttribute && n.getAttribute('id') === 'background')
  if (bg) bg.setAttribute('width', width)

  if (position === 'inside') {
    const b = bbox(legend, { width: legendWidth, height: legend.querySelectorAll('.cell').length * 20 + 20 })
    const x = width - right - legendWidth
    legend.setAttribute('transform', `translate(${x},${top + 4})`)
    const back = document.createElementNS(NS, 'rect')
    back.setAttribute('class', 'ig-legend-back')
    back.setAttribute('x', -4)
    back.setAttribute('y', -4)
    back.setAttribute('width', Math.min(legendWidth, b.width + 8))
    back.setAttribute('height', b.height + 8)
    back.setAttribute('fill', (bg && bg.getAttribute('fill')) || '#ffffff')
    back.setAttribute('fill-opacity', 0.85)
    legend.insertBefore(back, legend.firstChild)
    return
  }

  const flowed = flowCells(legend, width - left - right, Number(options.legendSpacing) || 0)
  // the title sits above y = 0: measure the real box when the browser can
  const box = bbox(legend, { y: 0, height: flowed })
  const used = box.height
  const lift = -Math.min(0, box.y)
  const gap = 12
  if (position === 'bottom') {
    legend.setAttribute('transform', `translate(${left},${height + gap / 2 + lift})`)
  } else {
    // above: everything else moves down to make room
    const shift = used + gap
    Array.from(svg.children).forEach((n) => {
      if (n === legend || n === bg || n.nodeName.toLowerCase() === 'defs') return
      const t = n.getAttribute('transform') || ''
      n.setAttribute('transform', `translate(0,${shift}) ${t}`.trim())
    })
    legend.setAttribute('transform', `translate(${left},${gap / 2 + lift})`)
  }
  const total = height + used + gap
  svg.setAttribute('height', total)
  if (bg) bg.setAttribute('height', total)
  svg.removeAttribute('viewBox')
}
