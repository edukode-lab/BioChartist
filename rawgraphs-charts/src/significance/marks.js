// BioChartist: significance marks shared by the charts that compare groups (mean ± error, box plot,
// violin): the chart options, the test, the brackets above the groups and the note naming the test.
import * as d3 from 'd3'
import { significance, stars } from './significance'

export const TEST_NAMES = {
  welch: 'Welch t test',
  tukey: 'ANOVA + Tukey',
  dunnett: 'ANOVA + Dunnett',
  mannwhitney: 'Mann–Whitney U test',
  dunn: 'Kruskal–Wallis + Dunn (Holm)',
}

export const STARS_KEY = '* p < 0.05, ** p < 0.01, *** p < 0.001'

/** The chart options that choose the test and how it is marked. */
export const sigOptions = {
  sigTest: {
    type: 'text',
    label: 'Significance',
    default: 'none',
    options: [
      { label: 'None', value: 'none' },
      { label: 'All pairs (Welch t / ANOVA + Tukey)', value: 'auto' },
      { label: 'Against the first group (Dunnett)', value: 'control' },
      { label: 'All pairs, no normality assumed (Mann–Whitney / Kruskal–Wallis + Dunn)', value: 'rank' },
    ],
    group: 'chart',
  },

  sigLabel: {
    type: 'text',
    label: 'Mark with',
    default: 'stars',
    options: [
      { label: 'Stars (*, **, ***)', value: 'stars' },
      { label: 'p value', value: 'p' },
    ],
    group: 'chart',
    disabled: {
      sigTest: 'none',
    },
  },

  sigShowNs: {
    type: 'boolean',
    label: 'Show non-significant pairs (ns)',
    default: false,
    group: 'chart',
    disabled: {
      sigTest: 'none',
    },
  },
}

/** For the charts that have no note of their own: name the test under the figure. */
export const sigNoteOption = {
  sigNote: {
    type: 'boolean',
    label: 'Name the test under the figure',
    default: true,
    group: 'chart',
    disabled: {
      sigTest: 'none',
    },
  },
}

/**
 * Run the chosen test.
 * @param {{name: any, values: number[]}[]} groups in the order drawn
 */
export function runSignificance(groups, sigTest) {
  return sigTest === 'auto' || sigTest === 'control' || sigTest === 'rank'
    ? significance(groups, sigTest)
    : { test: 'none', anova: null, pairs: [] }
}

/** The comparisons to draw: the significant ones, and the rest when asked. */
export const shownPairs = (sig, showNs) =>
  sig.pairs.filter((p) => Number.isFinite(p.p) && (showNs || p.p < 0.05))

/** The name of the test and what the marks mean, e.g. 'Welch t test: * p < 0.05, …'. */
export const sigNoteText = (sig, sigLabel) =>
  sig.test === 'none'
    ? ''
    : TEST_NAMES[sig.test] + (sigLabel === 'p' ? '' : ': ' + STARS_KEY)

export const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)

/**
 * Stack the brackets above the groups, narrow ones first, and make room for them at the top of the
 * plot by shortening the range of yScale (which is changed in place).
 * @param pairs     comparisons {a, b, p} with a and b indexing the groups drawn
 * @param centerOf  index -> x of the group
 * @param topOf     index -> the highest value of the group, in the scale's units
 * @returns brackets {x1, x2, y, p}
 */
export function placeBrackets({ pairs, centerOf, topOf, yScale, chartHeight }) {
  // a manual range can cut a group: its top then counts as the top of the plot
  const topPx = (i) => {
    const y = yScale(topOf(i))
    return Number.isFinite(y) ? Math.max(y, yScale.range()[1]) : yScale.range()[1]
  }
  const layout = () => {
    const placed = []
    pairs
      .slice()
      .sort((p, q) => Math.abs(p.b - p.a) - Math.abs(q.b - q.a) || p.a - q.a)
      .forEach((p) => {
        const lo = Math.min(p.a, p.b)
        const hi = Math.max(p.a, p.b)
        const x1 = centerOf(lo)
        const x2 = centerOf(hi)
        let y = d3.min(d3.range(lo, hi + 1), topPx) - 10
        placed.forEach((o) => {
          if (o.x1 <= x2 + 2 && o.x2 >= x1 - 2) y = Math.min(y, o.y - 18)
        })
        placed.push({ ...p, x1, x2, y })
      })
    return placed
  }
  let brackets = layout()
  for (let i = 0; i < 3 && brackets.length; i++) {
    const needed = -(d3.min(brackets, (b) => b.y) - 16)
    if (needed <= 0) break
    yScale.range([chartHeight, yScale.range()[1] + needed])
    brackets = layout()
  }
  return brackets
}

/** Draw the brackets with their stars or p values. */
export function drawBrackets(svg, brackets, { sigLabel, styles }) {
  const layer = svg.append('g').attr('class', 'ig-significance')
  brackets.forEach((b) => {
    const g = layer.append('g').attr('class', 'ig-bracket')
    g.append('path')
      .attr('d', `M${b.x1},${b.y + 6}V${b.y}H${b.x2}V${b.y + 6}`)
      .attr('fill', 'none')
      .attr('stroke', '#1b1f27')
      .attr('stroke-width', 1)
    const mark = sigLabel === 'p' ? pText(b.p) : stars(b.p)
    g.append('text')
      .styles(styles.labelSecondary)
      .attr('x', (b.x1 + b.x2) / 2)
      .attr('y', b.y - 3)
      .attr('text-anchor', 'middle')
      .style('font-size', sigLabel === 'p' || mark === 'ns' ? '10px' : '16px')
      .text(mark)
  })
}
