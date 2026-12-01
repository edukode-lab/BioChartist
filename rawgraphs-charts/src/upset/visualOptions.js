// BioChartist: options of the UpSet plot
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 30, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 30, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 30, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 30, group: 'artboard' },

  sortBy: {
    type: 'text',
    label: 'Sort the intersections by',
    group: 'chart',
    options: [
      { label: 'Size (largest first)', value: 'size' },
      { label: 'Number of sets, then size', value: 'degree' },
    ],
    default: 'size',
  },

  maxIntersections: {
    type: 'number',
    label: 'Most intersections shown',
    default: 30,
    group: 'chart',
  },

  minSize: {
    type: 'number',
    label: 'Smallest intersection shown',
    default: 1,
    group: 'chart',
  },

  setsWidth: {
    type: 'number',
    label: 'Width of the set size bars',
    default: 110,
    group: 'chart',
  },

  colorExclusive: {
    type: 'boolean',
    label: 'Color the bars of one set with its color',
    default: true,
    group: 'chart',
  },

  showCounts: { type: 'boolean', label: 'Show the numbers', default: true, group: 'labels' },
  labelSize: {
    type: 'number',
    label: 'Numbers size',
    default: 11,
    group: 'labels',
    disabled: { showCounts: false },
  },

  showLegend: { type: 'boolean', label: 'Show legend', default: false, group: 'artboard' },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: { showLegend: false },
    container: 'width',
    containerCondition: { showLegend: true },
  },

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: { scaleType: 'ordinal', interpolator: 'interpolateSpectral' },
    group: 'colors',
  },
}
