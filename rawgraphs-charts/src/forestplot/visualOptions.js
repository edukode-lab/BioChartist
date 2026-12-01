// BioChartist: options of the forest plot
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 20, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 60, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 20, group: 'artboard' },

  isRatio: {
    type: 'boolean',
    label: 'The estimates are ratios (logarithmic scale)',
    default: false,
    group: 'chart',
  },

  nullValue: {
    type: 'number',
    label: 'Null value (line of no effect)',
    default: 0,
    group: 'chart',
  },

  summary: {
    type: 'text',
    label: 'Pooled effect',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Fixed effect', value: 'fixed' },
      { label: 'Random effects (DerSimonian-Laird)', value: 'random' },
    ],
    default: 'none',
  },

  showHeterogeneity: {
    type: 'boolean',
    label: 'Write Q, I squared and p under the plot',
    default: true,
    group: 'labels',
    disabled: { summary: 'none' },
  },

  sizeByWeight: {
    type: 'boolean',
    label: 'Size the squares by their weight',
    default: true,
    group: 'chart',
    requiredDimensions: ['weight'],
  },

  squareSize: { type: 'number', label: 'Largest square (px)', default: 12, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Interval line width', default: 1.5, group: 'chart' },

  showValues: {
    type: 'boolean',
    label: 'Write the estimate and its interval on the right',
    default: true,
    group: 'labels',
  },

  decimals: { type: 'number', label: 'Decimals of the numbers', default: 2, group: 'labels' },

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
