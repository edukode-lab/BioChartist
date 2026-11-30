// BioChartist: options of the rarefaction chart
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  extrapolateTo: {
    type: 'number',
    label: 'Extrapolate to (times the units)',
    default: 2,
    min: 1,
    max: 5,
    step: 0.5,
    group: 'chart',
  },

  showBand: {
    type: 'boolean',
    label: 'Show 95% confidence band',
    default: true,
    group: 'chart',
  },

  bandOpacity: {
    type: 'number',
    label: 'Band opacity',
    default: 0.25,
    min: 0,
    max: 1,
    step: 0.05,
    group: 'chart',
    disabled: { showBand: false },
  },

  bootstrapReps: {
    type: 'number',
    label: 'Bootstrap resamples',
    default: 100,
    min: 20,
    max: 500,
    step: 10,
    group: 'chart',
    disabled: { showBand: false },
  },

  strokeWidth: { type: 'number', label: 'Line width', default: 2, group: 'chart' },

  dotsDiameter: {
    type: 'number',
    label: 'Marker size',
    default: 14,
    group: 'chart',
  },

  differentMarkers: {
    type: 'boolean',
    label: 'Different marker shape per curve',
    default: true,
    group: 'chart',
  },

  showCoverage: {
    type: 'boolean',
    label: 'Show sample coverage',
    default: true,
    group: 'labels',
  },

  showNote: {
    type: 'boolean',
    label: 'Show method note',
    default: true,
    group: 'labels',
  },

  yManual: { type: 'boolean', label: 'Set Y range manually', default: false, group: 'chart' },
  yMin: { type: 'number', label: 'Y minimum', default: 0, group: 'chart', disabled: { yManual: false } },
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
