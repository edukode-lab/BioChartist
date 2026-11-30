// BioChartist: options of the Venn diagram
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 40, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 40, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 40, group: 'artboard' },

  showCounts: { type: 'boolean', label: 'Show the numbers', default: true, group: 'labels' },

  valueFormat: {
    type: 'text',
    label: 'Numbers show',
    group: 'labels',
    options: [
      { label: 'Count', value: 'count' },
      { label: 'Percentage of all elements', value: 'percent' },
      { label: 'Count and percentage', value: 'both' },
    ],
    default: 'count',
    disabled: { showCounts: false },
  },

  hideZeros: {
    type: 'boolean',
    label: 'Hide empty regions',
    default: false,
    group: 'labels',
    disabled: { showCounts: false },
  },

  labelSize: {
    type: 'number',
    label: 'Numbers size',
    default: 13,
    group: 'labels',
    disabled: { showCounts: false },
  },

  showSetNames: { type: 'boolean', label: 'Show set names', default: true, group: 'labels' },

  showSetTotals: {
    type: 'boolean',
    label: 'Show the total of each set',
    default: true,
    group: 'labels',
    disabled: { showSetNames: false },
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
