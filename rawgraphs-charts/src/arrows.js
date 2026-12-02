// BioChartist: arrows for variables drawn over a plot of samples (biplot, ordination).
import { sized } from './statchart'

/**
 * Arrows from the origin of the data to the tips, all stretched by the same factor so the longest
 * reaches near the edge of the plot; names that would sit on each other move apart.
 * @param tips    [{name, x, y}] in any common unit
 * @param options {xScale, yScale, xDomain, yDomain, length, labels, styles, prefix, color}
 */
export function drawArrows(svg, tips, { xScale, yScale, xDomain, yDomain, length, labels = true, styles, prefix, color = '#333333' }) {
  const room = (v, [a, b]) => (v > 0 ? Math.max(0, b) / v : v < 0 ? Math.min(0, a) / v : Infinity)
  const fit = Math.min(...tips.flatMap((t) => [room(t.x, xDomain), room(t.y, yDomain)]))
  const k = (Number.isFinite(fit) && fit > 0 ? fit : 1) * 0.86 * Math.abs(sized(length, 1))
  const arrows = svg.append('g').attr('class', `${prefix}-arrows`)
  const placed = [] // boxes of the names written so far
  tips.forEach((t) => {
    const x0 = xScale(0)
    const y0 = yScale(0)
    const x1 = xScale(t.x * k)
    const y1 = yScale(t.y * k)
    const angle = Math.atan2(y1 - y0, x1 - x0)
    const head = (turn) => `${x1 - 8 * Math.cos(angle + turn)},${y1 - 8 * Math.sin(angle + turn)}`
    arrows
      .append('path')
      .attr('class', `${prefix}-arrow`)
      .attr('d', `M${x0},${y0}L${x1},${y1}M${head(0.42)}L${x1},${y1}L${head(-0.42)}`)
      .attr('stroke', color)
      .attr('stroke-width', 1.4)
      .attr('fill', 'none')
    if (!labels) return
    const right = Math.cos(angle) >= 0
    const down = Math.sin(angle) > 0
    const w = String(t.name).length * 6.2
    const box = { x: x1 + (right ? 4 : -4 - w), y: y1 + (down ? 10 : -3) }
    while (placed.some((p) => box.x < p.x + p.w && p.x < box.x + w && Math.abs(box.y - p.y) < 11)) box.y += down ? 11 : -11
    placed.push({ ...box, w })
    arrows
      .append('text')
      .attr('class', `${prefix}-variable`)
      .styles(styles.labelPrimary)
      .attr('x', x1 + (right ? 4 : -4))
      .attr('y', box.y)
      .attr('text-anchor', right ? 'start' : 'end')
      .text(t.name)
  })
}
