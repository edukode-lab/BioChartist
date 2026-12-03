import * as d3 from 'd3'
import { frame, sized } from '../statchart'
import { diagnose, lowess, ppoints } from './stats'
import { shapiroWilk } from '../qqplot/stats'
import { normQuantile } from '../normal'

// BioChartist: the diagnostic plots of a linear regression, as R's plot(lm)

const num = (v) => String(+Number(v).toPrecision(3))
const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 4 : 3)}`)

export const PANEL_TEXTS = {
  residuals: { title: 'Residuals vs fitted', x: 'Fitted values', y: 'Residuals' },
  qq: { title: 'Normal Q-Q', x: 'Theoretical quantiles', y: 'Standardized residuals' },
  scale: { title: 'Scale-location', x: 'Fitted values', y: '√|Standardized residuals|' },
  leverage: { title: 'Residuals vs leverage', x: 'Leverage', y: 'Standardized residuals' },
}

const quartile = (sorted, p) => {
  const h = (sorted.length - 1) * p
  const i = Math.floor(h)
  return i + 1 < sorted.length ? sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]) : sorted[i]
}

export function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const { panels, showSmooth, extremes, dotsDiameter, pointsOpacity, pointColor, smoothColor, showNote } = visualOptions
  const result = diagnose(data)
  const notes = showNote && result ? 2 : 0
  const { svg, chartWidth, chartHeight } = frame(svgNode, {
    ...visualOptions,
    marginBottom: visualOptions.marginBottom + notes * 16,
  })

  if (!result) {
    svg
      .append('text')
      .attr('class', 'ig-rd-message')
      .styles(styles.labelPrimary)
      .attr('x', chartWidth / 2)
      .attr('y', chartHeight / 2)
      .attr('text-anchor', 'middle')
      .text('Choose the response and one or more predictors, with more rows than predictors')
    return
  }

  const pts = result.points.filter((p) => Number.isFinite(p.std))
  const kinds = panels === 'all' || !PANEL_TEXTS[panels] ? ['residuals', 'qq', 'scale', 'leverage'] : [panels]
  const cols = kinds.length > 1 ? 2 : 1
  const rowsN = Math.ceil(kinds.length / cols)
  const gapX = cols > 1 ? 70 : 0
  const gapY = rowsN > 1 ? 74 : 0
  const pw = (chartWidth - gapX * (cols - 1)) / cols
  const ph = (chartHeight - gapY * (rowsN - 1) - 18) / rowsN
  const r = Math.max(1, sized(dotsDiameter, 6) / 2)
  const opacity = Math.min(1, Math.max(0, sized(pointsOpacity, 0.75)))
  const named = Math.max(0, Math.round(sized(extremes, 3)))
  const nameOf = (p) => (p.label !== undefined && p.label !== '' ? String(p.label) : String(p.row + 1))

  // the normal scores of the standardized residuals, in their order
  const order = [...pts].sort((a, b) => a.std - b.std)
  const scores = ppoints(order.length)
  const theoretical = new Map(order.map((p, i) => [p, scores[i]]))

  kinds.forEach((kind, k) => {
    const g = svg
      .append('g')
      .attr('class', `ig-rd-panel ig-rd-${kind}`)
      .attr('transform', `translate(${(k % cols) * (pw + gapX)},${Math.floor(k / cols) * (ph + gapY) + 18})`)
    const texts = PANEL_TEXTS[kind]
    const xy =
      kind === 'residuals' ? (p) => [p.fitted, p.residual]
      : kind === 'qq' ? (p) => [theoretical.get(p), p.std]
      : kind === 'scale' ? (p) => [p.fitted, Math.sqrt(Math.abs(p.std))]
      : (p) => [p.lever, p.std]
    const xs = pts.map((p) => xy(p)[0])
    const ys = pts.map((p) => xy(p)[1])
    const pad = ([a, b]) => {
      const s = b - a || Math.abs(a) || 1
      return [a - s * 0.06, b + s * 0.06]
    }
    const xDomain = kind === 'leverage' ? [0, (d3.max(xs) || 1) * 1.08] : pad(d3.extent(xs))
    const yDomain = pad(d3.extent(kind === 'scale' ? [0, ...ys] : ys))
    const x = d3.scaleLinear().domain(xDomain).range([0, pw])
    const y = d3.scaleLinear().domain(yDomain).range([ph, 0])
    g.append('rect').attr('class', 'ig-rd-box').attr('width', pw).attr('height', ph).attr('fill', 'none').attr('stroke', '#cccccc')
    g.append('g').attr('class', 'ig-rd-xaxis').attr('transform', `translate(0,${ph})`).call(d3.axisBottom(x).ticks(Math.max(2, Math.round(pw / 70))))
    g.append('g').attr('class', 'ig-rd-yaxis').call(d3.axisLeft(y).ticks(Math.max(2, Math.round(ph / 45))))
    g.append('text')
      .attr('class', 'ig-rd-title')
      .attr('data-key', kind)
      .styles(styles.axisLabel)
      .attr('x', pw / 2)
      .attr('y', -8)
      .attr('text-anchor', 'middle')
      .text(texts.title)
    g.append('text')
      .attr('class', 'ig-rd-axis')
      .attr('data-key', `${kind}.x`)
      .styles(styles.labelSecondary)
      .attr('x', pw / 2)
      .attr('y', ph + 34)
      .attr('text-anchor', 'middle')
      .text(texts.x)
    g.append('text')
      .attr('class', 'ig-rd-axis')
      .attr('data-key', `${kind}.y`)
      .styles(styles.labelSecondary)
      .attr('transform', `translate(-42,${ph / 2}) rotate(-90)`)
      .attr('text-anchor', 'middle')
      .text(texts.y)

    const guides = g.append('g').attr('class', 'ig-rd-guides')
    const dashed = (d, color = '#888888') =>
      guides.append('path').attr('d', d).attr('stroke', color).attr('stroke-width', 1).attr('stroke-dasharray', '4 3').attr('fill', 'none')
    if (kind === 'residuals' || kind === 'leverage') dashed(`M0,${y(0)}H${pw}`)
    if (kind === 'qq') {
      // through the quartiles, as R's qqline
      const sv = order.map((p) => p.std)
      const z = normQuantile(0.75)
      const slope = (quartile(sv, 0.75) - quartile(sv, 0.25)) / (2 * z)
      const icept = (quartile(sv, 0.75) + quartile(sv, 0.25)) / 2
      const [a, b] = xDomain
      dashed(`M${x(a)},${y(icept + slope * a)}L${x(b)},${y(icept + slope * b)}`)
    }
    if (kind === 'leverage') {
      // where Cook's distance is 0.5 and 1
      const p = result.k + 1
      const hs = d3.range(1, 61).map((i) => xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / 60).filter((h) => h > 0 && h < 1)
      ;[0.5, 1].forEach((level) => {
        const curve = (sign) => hs.map((h) => [x(h), y(sign * Math.sqrt((level * p * (1 - h)) / h))]).filter(([, v]) => v >= 0 && v <= ph)
        ;[1, -1].forEach((sign) => {
          const c = curve(sign)
          if (c.length < 2) return
          dashed(`M${c.map((q) => q.join(',')).join('L')}`, '#c0392b').attr('class', 'ig-rd-cook').attr('data-level', level)
          const last = c[c.length - 1]
          guides
            .append('text')
            .attr('class', 'ig-rd-cook-label')
            .styles(styles.labelSecondary)
            .attr('x', last[0] - 2)
            .attr('y', last[1] + (sign > 0 ? -4 : 12))
            .attr('text-anchor', 'end')
            .style('fill', '#c0392b')
            .text(String(level))
        })
      })
    }

    const dots = g.append('g').attr('class', 'ig-rd-points')
    pts.forEach((p) => {
      const [vx, vy] = xy(p)
      dots
        .append('circle')
        .attr('class', 'ig-rd-point')
        .attr('data-row', p.row)
        .attr('cx', x(vx))
        .attr('cy', y(vy))
        .attr('r', r)
        .attr('fill', pointColor)
        .attr('fill-opacity', opacity)
        .append('title')
        .text(`${nameOf(p)}: fitted ${num(p.fitted)}, residual ${num(p.residual)}, standardized ${num(p.std)}, leverage ${num(p.lever)}, Cook ${num(p.cook)}`)
    })

    if (showSmooth && kind !== 'qq' && pts.length >= 5 && pts.length <= 5000) {
      const xy2 = pts.map((p) => ({ x: xy(p)[0], y: xy(p)[1] }))
      // past a thousand points the smoother interpolates within 1% of the range (R's default delta)
      const xr = d3.extent(xy2, (q) => q.x)
      const curve = lowess(xy2, 2 / 3, 3, xy2.length > 1000 ? 0.01 * (xr[1] - xr[0]) : 0)
      g.append('path')
        .attr('class', 'ig-rd-smooth')
        .attr('d', d3.line().x((q) => x(q.x)).y((q) => y(q.y))(curve))
        .attr('stroke', smoothColor)
        .attr('stroke-width', 1.8)
        .attr('fill', 'none')
    }

    // the points R would name: the largest residuals, or the largest Cook's distances
    const rank = kind === 'leverage' ? (p) => p.cook : (p) => Math.abs(p.std)
    ;[...pts]
      .sort((a, b) => rank(b) - rank(a))
      .slice(0, named)
      .forEach((p) => {
        const [vx, vy] = xy(p)
        const right = x(vx) < pw - 40
        g.append('text')
          .attr('class', 'ig-rd-name')
          .styles(styles.labelSecondary)
          .attr('x', x(vx) + (right ? r + 3 : -r - 3))
          .attr('y', y(vy) + 3)
          .attr('text-anchor', right ? 'start' : 'end')
          .text(nameOf(p))
      })
  })

  if (notes) {
    const sw = shapiroWilk(pts.map((p) => p.residual))
    const influential = pts.filter((p) => p.cook > 4 / result.n).length
    const baseY = chartHeight + 50
    svg
      .append('text')
      .attr('class', 'ig-rd-note ig-rd-note-1')
      .attr('data-n', result.n)
      .attr('data-k', result.k)
      .attr('data-r2', num(result.r2))
      .attr('data-adjr2', num(result.adjR2))
      .attr('data-sigma', num(result.sigma))
      .styles(styles.labelSecondary)
      .attr('x', chartWidth / 2)
      .attr('y', baseY)
      .attr('text-anchor', 'middle')
      .text(`n = ${result.n} · ${result.k} predictor${result.k === 1 ? '' : 's'} · R² = ${num(result.r2)} · adjusted R² = ${num(result.adjR2)} · residual SE = ${num(result.sigma)}`)
    const parts = []
    if (sw) parts.push(`Shapiro-Wilk of the residuals: W = ${sw.w.toFixed(3)}, ${pText(sw.p)}`)
    if (result.bp) parts.push(`Breusch-Pagan: LM = ${num(result.bp.lm)}, df = ${result.bp.df}, ${pText(result.bp.p)}`)
    parts.push(`Cook's distance > 4/n: ${influential}`)
    svg
      .append('text')
      .attr('class', 'ig-rd-note ig-rd-note-2')
      .attr('data-w', sw ? sw.w.toFixed(3) : null)
      .attr('data-swp', sw ? sw.p.toPrecision(3) : null)
      .attr('data-lm', result.bp ? num(result.bp.lm) : null)
      .attr('data-df', result.bp ? result.bp.df : null)
      .attr('data-bpp', result.bp ? result.bp.p.toPrecision(3) : null)
      .attr('data-cook', influential)
      .styles(styles.labelSecondary)
      .attr('x', chartWidth / 2)
      .attr('y', baseY + 16)
      .attr('text-anchor', 'middle')
      .text(parts.join(' · '))
  }
}
