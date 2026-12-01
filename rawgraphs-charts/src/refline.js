// BioChartist: a reference line (a mean, a threshold) across the plot, shared by the charts with a
// continuous value axis: the options that place it and the drawing of the line with its label.

export const refOptions = {
  refShow: {
    type: 'boolean',
    label: 'Reference line',
    default: false,
    group: 'chart',
  },

  refValue: {
    type: 'number',
    label: 'Reference value',
    default: 0,
    group: 'chart',
    disabled: {
      refShow: false,
    },
  },

  refLabel: {
    type: 'text',
    label: 'Reference label',
    default: '',
    group: 'chart',
    disabled: {
      refShow: false,
    },
  },
}

/**
 * Draw the line when its value falls inside the scale.
 * @param svg        the plot group
 * @param scale      the value scale
 * @param length     the extent of the plot across the value axis (its width for a vertical value axis)
 * @param horizontal true when the values run along x (horizontal bars)
 */
export function drawRefLine(svg, { scale, value, label, length, styles, horizontal = false }) {
  if (!Number.isFinite(value)) return
  const p = scale(value)
  const [a, b] = scale.range()
  if (!Number.isFinite(p) || p < Math.min(a, b) - 0.5 || p > Math.max(a, b) + 0.5) return
  const g = svg.append('g').attr('class', 'ig-refline')
  g.append('line')
    .attr('x1', horizontal ? p : 0)
    .attr('x2', horizontal ? p : length)
    .attr('y1', horizontal ? 0 : p)
    .attr('y2', horizontal ? length : p)
    .attr('stroke', '#c0392b')
    .attr('stroke-width', 1.2)
    .attr('stroke-dasharray', '5 4')
  const text = g.append('text').styles(styles.labelSecondary).attr('fill', '#c0392b').text(label || String(value))
  if (horizontal) {
    text.attr('x', p + 4).attr('y', 10).attr('text-anchor', 'start')
  } else {
    text.attr('x', length).attr('y', p - 4).attr('text-anchor', 'end')
  }
}

/** The same options for scatter plots, where the value can be on either axis. */
export const refOptionsXY = {
  refShow: refOptions.refShow,
  refAxis: {
    type: 'text',
    label: 'Reference line on',
    group: 'chart',
    options: [
      { label: 'Y axis (horizontal line)', value: 'y' },
      { label: 'X axis (vertical line)', value: 'x' },
    ],
    default: 'y',
    disabled: {
      refShow: false,
    },
  },
  refValue: refOptions.refValue,
  refLabel: refOptions.refLabel,
}
