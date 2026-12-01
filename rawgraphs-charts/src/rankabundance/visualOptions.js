// BioChartist: options of the rank-abundance curves
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  relative: {
    type: 'boolean',
    label: 'Relative abundance (% of the site)',
    default: false,
    group: 'chart',
  },

  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: true,
    group: 'chart',
  },

  strokeWidth: { type: 'number', label: 'Line width', default: 2, group: 'chart' },
  showLine: { type: 'boolean', label: 'Join the points with a line', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Points diameter', default: 7, group: 'chart' },

  labelTop: {
    type: 'number',
    label: 'Name the most abundant species (how many)',
    default: 0,
    group: 'labels',
  },

  yManual: { type: 'boolean', label: 'Set Y range manually', default: false, group: 'chart' },
  yMin: { type: 'number', label: 'Y minimum', default: 1, group: 'chart', disabled: { yManual: false } },
  yMax: { type: 'number', label: 'Y maximum', default: 100, group: 'chart', disabled: { yManual: false } },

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
