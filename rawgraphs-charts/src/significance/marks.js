// BioChartist: significance marks shared by the charts that compare groups (mean ± error, box plot,
// violin, bars): the chart options, the test, the brackets above the groups and the note naming the test.
import * as d3 from 'd3'
import { significance, stars } from './significance'

export const TEST_NAMES = {
  welch: 'Welch t test',
  tukey: 'ANOVA + Tukey',
  dunnett: 'ANOVA + Dunnett',
  mannwhitney: 'Mann–Whitney U test',
  dunn: 'Kruskal–Wallis + Dunn (Holm)',
  // not a test: the bars do not show what the test compares
  'needs-mean': 'Significance: set the size aggregation to mean or median',
  'errors-need-mean': 'Error bars: set the size aggregation to mean',
  'err-iqr': 'Interquartile range',
  'errors-need-median': 'Error bars: the quartiles need bars that show a median',
  'err-sd': 'Error bars: ± standard deviation',
  'err-se': 'Error bars: ± standard error',
  'err-ci95': 'Error bars: 95% confidence interval',
}

// entries of the note that are not a test: no star key goes with them
const NOTE_ONLY = new Set(['needs-mean', 'errors-need-mean', 'errors-need-median', 'err-sd', 'err-se', 'err-ci95', 'err-iqr'])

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

/** The names of the tests used and what the marks mean, e.g. 'Welch t test: * p < 0.05, …'. */
export const sigNoteTextFor = (tests, sigLabel) => {
  if (!tests.length) return ''
  const names = tests.map((t) => TEST_NAMES[t] || t).join(' / ')
  return tests.every((t) => NOTE_ONLY.has(t)) || sigLabel === 'p' ? names : names + ': ' + STARS_KEY
}

export const sigNoteText = (sig, sigLabel) => (sig.test === 'none' ? '' : sigNoteTextFor([sig.test], sigLabel))

export const pText = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`)

/**
 * Stack the brackets next to the groups, narrow ones first, and make room for them at the end of
 * the plot by shortening the range of the value scale (which is changed in place).
 * @param pairs        comparisons {a, b, p} with a and b indexing the groups drawn
 * @param centerOf     index -> position of the group along the category axis
 * @param topOf        index -> the highest value of the group, in the scale's units
 * @param yScale       the value scale (vertical bars: range [height, 0]; horizontal bars: [0, width])
 * @param chartHeight  the extent of the value axis in pixels (the height, or the width for horizontal bars)
 * @param orientation  'up' puts the brackets above vertical bars, 'right' beside horizontal ones
 * @param gap          pixels between a group and its bracket
 * @param labelRoom    pixels the mark needs past a 'right' bracket
 * @returns brackets {x1, x2, y, p}: x1 and x2 along the categories, y along the values
 */
export function placeBrackets({
  pairs,
  centerOf,
  topOf,
  yScale,
  chartHeight,
  orientation = 'up',
  gap = 10,
  labelRoom = 28,
}) {
  const up = orientation !== 'right'
  const far = () => yScale.range()[1]
  // a manual range can cut a group: its top then counts as the end of the plot
  const topPx = (i) => {
    const p = yScale(topOf(i))
    return Number.isFinite(p) ? (up ? Math.max(p, far()) : Math.min(p, far())) : NaN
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
        // groups without a value (a bar missing in a panel) do not hold the bracket back
        const edges = d3.range(lo, hi + 1).map(topPx).filter(Number.isFinite)
        let y = (edges.length ? (up ? d3.min(edges) : d3.max(edges)) : far()) + (up ? -gap : gap)
        placed.forEach((o) => {
          if (o.x1 <= x2 + 2 && o.x2 >= x1 - 2) y = up ? Math.min(y, o.y - 18) : Math.max(y, o.y + 18)
        })
        placed.push({ ...p, x1, x2, y })
      })
    return placed
  }
  let brackets = layout()
  for (let i = 0; i < 3 && brackets.length; i++) {
    const needed = up
      ? -(d3.min(brackets, (b) => b.y) - 16)
      : d3.max(brackets, (b) => b.y) + labelRoom - chartHeight
    if (needed <= 0) break
    yScale.range(up ? [chartHeight, far() + needed] : [yScale.range()[0], far() - needed])
    brackets = layout()
  }
  return brackets
}

/** Draw the brackets with their stars or p values. */
export function drawBrackets(svg, brackets, { sigLabel, styles, orientation = 'up' }) {
  const layer = svg.append('g').attr('class', 'ig-significance')
  const right = orientation === 'right'
  brackets.forEach((b) => {
    const g = layer.append('g').attr('class', 'ig-bracket')
    g.append('path')
      .attr('d', right ? `M${b.y - 6},${b.x1}H${b.y}V${b.x2}H${b.y - 6}` : `M${b.x1},${b.y + 6}V${b.y}H${b.x2}V${b.y + 6}`)
      .attr('fill', 'none')
      .attr('stroke', '#1b1f27')
      .attr('stroke-width', 1)
    const mark = sigLabel === 'p' ? pText(b.p) : stars(b.p)
    const text = g
      .append('text')
      .styles(styles.labelSecondary)
      .style('font-size', sigLabel === 'p' || mark === 'ns' ? '10px' : '16px')
      .text(mark)
    if (right) {
      text
        .attr('x', b.y + 4)
        .attr('y', (b.x1 + b.x2) / 2)
        .attr('text-anchor', 'start')
        .attr('dominant-baseline', 'middle')
    } else {
      text
        .attr('x', (b.x1 + b.x2) / 2)
        .attr('y', b.y - 3)
        .attr('text-anchor', 'middle')
    }
  })
}
