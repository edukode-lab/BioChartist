import * as d3 from 'd3'
import { frame, colorLegend, sized } from '../statchart'
import { contingency } from './stats'

// BioChartist: mosaic plot. Each column is as wide as its share of the records and is split down by
// the categories of the rows; cells are shaded by how far they are from independence.

const clip = (text, max) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text)
const percent = (v) => `${Math.round(v * 100)} %`
const num = (v) => String(+Number(v).toPrecision(3))
export const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 4 : 3)}`)

// Friendly's shading: blue where there are more records than independence expects, red where fewer
export const RESIDUAL_STEPS = [
  { min: 4, fill: '#2166ac', key: '> 4' },
  { min: 2, fill: '#92c5de', key: '2 to 4' },
  { min: -2, fill: '#e6e6e6', key: '-2 to 2' },
  { min: -4, fill: '#f4a582', key: '-4 to -2' },
  { min: -Infinity, fill: '#b2182b', key: '< -4' },
]
const residualFill = (r) => RESIDUAL_STEPS.find((s) => r > s.min || s.min === -Infinity).fill

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { fill, cellText, order, gap, yates, showNote, colorScale } = visualOptions
  const result = contingency(data, { order, yates: yates !== false })
  const notes = showNote && result && result.df > 0 ? 1 + (result.fisher ? 1 : 0) + (result.smallExpected > 0.2 ? 1 : 0) : 0
  const keyW = fill === 'residuals' ? 104 : 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginRight: visualOptions.marginRight + keyW,
    marginBottom: visualOptions.marginBottom + notes * 16,
  })

  if (!result || result.columns.length < 2 || result.rows.length < 2) {
    svg
      .append('text')
      .attr('class', 'ig-mos-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose two variables with two or more categories each')
    return
  }

  const space = Math.max(0, sized(gap, 3))
  const usableW = Math.max(10, chartWidth - space * (result.columns.length - 1))
  const lefts = []
  let x = 0
  result.colSum.forEach((s) => {
    lefts.push(x)
    x += (s / result.total) * usableW + space
  })
  const cells = []
  result.table.forEach((col, j) => {
    const w = (result.colSum[j] / result.total) * usableW
    const usableH = Math.max(10, chartHeight - space * (result.rows.length - 1))
    let y = 0
    col.forEach((n, i) => {
      const h = result.colSum[j] ? (n / result.colSum[j]) * usableH : 0
      cells.push({ j, i, n, x: lefts[j], y, w, h, residual: result.residuals[j][i], expected: result.expected[j][i] })
      y += h + space
    })
  })

  const layer = svg.append('g').attr('class', 'ig-mos-cells')
  const cell = layer
    .selectAll('g')
    .data(cells)
    .join('g')
    .attr('class', 'ig-mos-cell')
    .attr('data-residual', (c) => num(c.residual))
  cell
    .append('rect')
    .attr('x', (c) => c.x)
    .attr('y', (c) => c.y)
    .attr('width', (c) => c.w)
    .attr('height', (c) => Math.max(0, c.h))
    .attr('fill', (c) => (fill === 'residuals' ? residualFill(c.residual) : colorScale(result.rows[c.i])))
    .attr('stroke', '#ffffff')
    .attr('stroke-width', 0.5)
  cell
    .append('title')
    .text(
      (c) =>
        `${result.columns[c.j]} · ${result.rows[c.i]}: ${+c.n.toPrecision(6)} (${percent(c.n / result.colSum[c.j])} of the column) · expected ${num(c.expected)} · residual ${num(c.residual)}`
    )
  if (cellText !== 'none') {
    cell
      .filter((c) => c.h >= 13 && c.w >= 22)
      .append('text')
      .attr('class', 'ig-mos-value')
      .styles(styles.labelPrimary)
      .attr('x', (c) => c.x + c.w / 2)
      .attr('y', (c) => c.y + c.h / 2)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .style('paint-order', 'stroke')
      .style('stroke', '#ffffff')
      .style('stroke-width', '3px')
      .style('stroke-linejoin', 'round')
      .text((c) =>
        cellText === 'column' ? percent(c.n / result.colSum[c.j]) : cellText === 'total' ? percent(c.n / result.total) : String(+c.n.toPrecision(6))
      )
  }

  // the rows are named beside the first column, the columns under them
  const room = Math.floor((visualOptions.marginLeft - 26) / 6.6)
  svg
    .append('g')
    .attr('class', 'ig-mos-rows')
    .selectAll('text')
    .data(cells.filter((c) => c.j === 0 && c.h > 0))
    .join('text')
    .styles(styles.labelSecondary)
    .attr('x', -8)
    .attr('y', (c) => c.y + c.h / 2)
    .attr('text-anchor', 'end')
    .attr('dominant-baseline', 'central')
    .text((c) => clip(result.rows[c.i], Math.max(5, room)))
  const longest = d3.max(result.columns, (c) => c.length) * 6.6
  const narrowest = d3.min(result.colSum, (s) => (s / result.total) * usableW)
  const slant = longest > narrowest - 4
  svg
    .append('g')
    .attr('class', 'ig-mos-columns')
    .selectAll('text')
    .data(result.columns)
    .join('text')
    .styles(styles.labelSecondary)
    .attr('transform', (c, j) => `translate(${lefts[j] + (result.colSum[j] / result.total) * usableW / 2},${chartHeight + 14})${slant ? ' rotate(35)' : ''}`)
    .attr('text-anchor', slant ? 'start' : 'middle')
    .text((c) => clip(c, 18))
  const titleY = chartHeight + (slant ? 14 + Math.min(longest, 120) * 0.58 + 20 : 38)
  svg
    .append('text')
    .attr('class', 'ig-mos-xlabel')
    .styles(styles.axisLabel)
    .attr('x', chartWidth / 2)
    .attr('y', titleY)
    .attr('text-anchor', 'middle')
    .text(String(mapping.colVar.value))
  svg
    .append('text')
    .attr('class', 'ig-mos-ylabel')
    .styles(styles.axisLabel)
    .attr('transform', `translate(${-visualOptions.marginLeft + 14},${chartHeight / 2}) rotate(-90)`)
    .attr('text-anchor', 'middle')
    .text(String(mapping.rowVar.value))

  if (keyW) {
    const key = svg.append('g').attr('class', 'ig-mos-key').attr('transform', `translate(${chartWidth + 18},0)`)
    key.append('text').attr('class', 'ig-mos-key-title').styles(styles.labelSecondary).attr('y', 4).text('Pearson residual')
    RESIDUAL_STEPS.forEach((s, k) => {
      key.append('rect').attr('x', 0).attr('y', 14 + k * 18).attr('width', 14).attr('height', 14).attr('fill', s.fill)
      key
        .append('text')
        .attr('class', 'ig-mos-key-step')
        .attr('data-key', s.key)
        .styles(styles.labelSecondary)
        .attr('x', 20)
        .attr('y', 14 + k * 18 + 7)
        .attr('dominant-baseline', 'central')
        .text(s.key)
    })
  }

  if (notes) {
    let line = 0
    const note = (cls) =>
      svg
        .append('text')
        .attr('class', `ig-mos-note ${cls}`)
        .styles(styles.labelSecondary)
        .attr('x', chartWidth / 2)
        .attr('y', titleY + 20 + 16 * line++)
        .attr('text-anchor', 'middle')
    note('ig-mos-chi2')
      .attr('data-chi2', num(result.chi2))
      .attr('data-df', result.df)
      .attr('data-p', result.p.toPrecision(3))
      .attr('data-v', num(result.cramerV))
      .attr('data-n', +result.total.toPrecision(8))
      .attr('data-yates', result.yates ? 1 : 0)
      .text(
        `χ² = ${num(result.chi2)}, df = ${result.df}, ${pText(result.p)}${result.yates ? ' (Yates correction)' : ''} · Cramér's V = ${num(result.cramerV)} · n = ${+result.total.toPrecision(8)}`
      )
    if (result.fisher) {
      const or = result.fisher.oddsRatio
      note('ig-mos-fisher')
        .attr('data-p', result.fisher.p.toPrecision(3))
        .attr('data-or', Number.isFinite(or) ? num(or) : String(or))
        .text(`Fisher's exact test: ${pText(result.fisher.p)} · odds ratio = ${Number.isFinite(or) ? num(or) : '∞'}`)
    }
    if (result.smallExpected > 0.2) {
      note('ig-mos-warn')
        .attr('data-share', Math.round(result.smallExpected * 100))
        .text(`${Math.round(result.smallExpected * 100)} % of the cells expect fewer than 5 records: the chi-squared p-value is only approximate`)
    }
  }

  if (fill !== 'residuals') colorLegend(svgNode, visualOptions, mapping.rowVar.value, colorScale)
}
