import * as d3 from 'd3'
import './d3-styles'

// BioChartist: the range typed by hand for an axis, or null when the chart picks it
export const manualRange = (manual, min, max) =>
  manual && Number.isFinite(min) && Number.isFinite(max) && min !== max ? [Math.min(min, max), Math.max(min, max)] : null

// BioChartist: an element id that depends only on what it names (e.g. a clip
// rectangle's geometry), so the same chart gives the same SVG every time it is
// drawn; two charts sharing one such id also share identical content.
export const geometryId = (prefix, ...parts) => {
  let h = 5381
  const s = parts.map((p) => (typeof p === 'number' ? +p.toFixed(3) : p)).join(',')
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return prefix + '-' + (h >>> 0).toString(36)
}

// Remove duplicate tick values when concatenating scale ticks with domains.
// Coerces to number to work consistently with time scales.
export const getUniqueTicks = (values) => {
  const seen = new Set()
  return values.filter((value) => {
    const key = +value
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

// Hides the labels that would be written over another one, keeping the ones
// with the highest priority. Works on the drawn text (screen boxes), so it needs
// the chart to be in the page; when it is not, every label stays.
export const hideOverlappingLabels = (
  nodes,
  priority = () => 0,
  gap = 2,
  obstacles = [] // texts that stay (axis labels): the others give way to them
) => {
  const items = Array.from(nodes)
    .map((node) => ({ node, box: node.getBoundingClientRect(), rank: priority(node) }))
    .filter((i) => i.box.width > 0 && i.box.height > 0)
    .sort((a, b) => b.rank - a.rank)
  const kept = Array.from(obstacles)
    .map((node) => node.getBoundingClientRect())
    .filter((b) => b.width > 0 && b.height > 0)
  items.forEach((i) => {
    const hit = kept.some(
      (k) =>
        i.box.left < k.right + gap &&
        i.box.right + gap > k.left &&
        i.box.top < k.bottom + gap &&
        i.box.bottom + gap > k.top
    )
    if (hit) i.node.setAttribute('display', 'none')
    else kept.push(i.box)
  })
}

// Compute tick values for continuous scales with optional outer ticks.
export const getAxisTickValues = ({
  scale,
  auto = true,
  amount,
  outer = false,
  count, // automatic ticks: about this many (a narrow axis gets fewer)
}) => {
  const hasTicks = typeof scale.ticks === 'function'

  if (auto) {
    return hasTicks ? scale.ticks(count) : scale.domain?.() ?? []
  }

  if (outer) {
    const ticks = hasTicks ? scale.ticks(amount) : scale.domain?.() ?? []
    const domain = scale.domain?.() ?? []
    return getUniqueTicks(ticks.concat(domain))
  }

  return hasTicks ? scale.ticks(amount) : scale.domain?.() ?? []
}

// Reusable bottom axis for temporal charts, including baseline handling and label.
export const createXAxis = ({
  xScale,
  yScale,
  serieHeight,
  serieWidth,
  yDomain,
  xTicksAuto,
  xTicksAmount,
  xTicksOuter,
  label,
  showLabel = true,
  axisLabelStyles = {},
  tickSizeOuter,
  position = 'bottom',
  labelOffset, // when given, the title is centred this far below the axis line
}) => {
  const tickValues = getAxisTickValues({
    scale: xScale,
    auto: xTicksAuto ?? true,
    amount: xTicksAmount,
    outer: xTicksOuter ?? false,
    // at most 10, and no more than fit with a label every 60 px
    count: serieWidth
      ? Math.max(2, Math.min(10, Math.floor(serieWidth / (xScale.domain()[0] instanceof Date ? 100 : 60))))
      : undefined,
  })

  const axis = d3.axisBottom(xScale).tickValues(tickValues)

  if (tickSizeOuter !== undefined) {
    axis.tickSizeOuter(tickSizeOuter)
  }

  return (g) =>
    g
      .attr(
        'transform',
        `translate(0,${
          position === 'top'
            ? 0
            : yDomain[0] >= 0
            ? serieHeight
            : yScale(0)
        })`
      )
      .call(position === 'top' ? d3.axisTop(xScale).tickValues(tickValues) : axis)
      .call((selection) => {
        if (!label) return
        const below = labelOffset !== undefined && position !== 'top'
        selection
          .append('text')
          .attr('x', below ? serieWidth / 2 : position === 'top' ? 0 : serieWidth)
          .attr('y', below ? labelOffset + (yDomain[0] >= 0 ? 0 : serieHeight - yScale(0)) : null)
          .attr('dy', below ? null : -5)
          .attr('text-anchor', below ? 'middle' : position === 'top' ? 'start' : 'end')
          .attr('display', showLabel ? null : 'none')
          .text(label)
          .styles(axisLabelStyles)
      })
}

// Reusable left axis for continuous charts with optional label.
export const createYAxis = ({
  yScale,
  xOffset = 0,
  yTicksAuto = true,
  yTicksAmount,
  yTicksOuter = false,
  label,
  showLabel = true,
  axisLabelStyles = {},
  tickSizeOuter,
  labelAbove, // when given, the title sits this far above the top of the axis
}) => {
  const tickValues = getAxisTickValues({
    scale: yScale,
    auto: yTicksAuto ?? true,
    amount: yTicksAmount,
    outer: yTicksOuter ?? false,
    // at most 10, and no more than fit with a label every 30 px
    count: Math.max(
      2,
      Math.min(10, Math.floor(Math.abs(yScale.range()[0] - yScale.range()[1]) / 30))
    ),
  })

  const axis = d3.axisLeft(yScale).tickValues(tickValues)

  if (tickSizeOuter !== undefined) {
    axis.tickSizeOuter(tickSizeOuter)
  }

  return (g) =>
    g
      .attr('transform', `translate(${xOffset},0)`)
      .call(axis)
      .call((selection) => {
        if (!label) return
        selection
          .append('text')
          .attr('x', labelAbove !== undefined ? 0 : 4)
          .attr('y', labelAbove !== undefined ? labelAbove : null)
          .attr('text-anchor', 'start')
          .attr('dominant-baseline', labelAbove !== undefined ? null : 'hanging')
          .attr('display', showLabel ? null : 'none')
          .text(label)
          .styles(axisLabelStyles)
      })
}
