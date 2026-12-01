import { refOptions } from '../refline'

export const visualOptions = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard',
  },

  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 15,
    group: 'artboard',
  },

  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard',
  },

  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard',
  },

  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard',
  },

  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false,
    },
    container: 'width',
    containerCondition: {
      showLegend: true,
    },
  },

  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 1,
    min: 0.5,
    step: 0.5,
    group: 'chart',
  },

  smoothing: {
    type: 'number',
    label: 'Smooth lines (replaces the curve type)',
    default: 0,
    min: 0,
    max: 100,
    step: 5,
    group: 'chart',
  },

  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart',
  },

  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false,
    },
  },

  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpX',
    options: [
      { label: 'Basis', value: 'curveBasis' },
      { label: 'Bundle', value: 'curveBundle' },
      { label: 'Bump', value: 'curveBumpX' },
      { label: 'Cardinal', value: 'curveCardinal' },
      { label: 'Catmull–Rom', value: 'curveCatmullRom' },
      { label: 'Linear', value: 'curveLinear' },
      { label: 'Monotone X', value: 'curveMonotoneX' },
      { label: 'Natural', value: 'curveNatural' },
      { label: 'Step', value: 'curveStep' },
      { label: 'Step After', value: 'curveStepAfter' },
      { label: 'Step Before', value: 'curveStepBefore' },
    ],
    group: 'chart',
  },

  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['y'],
  },

  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart',
  },

  ...refOptions,

  trendKind: {
    type: 'text',
    label: 'Trend of each line',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Straight line (least squares)', value: 'linear' },
      { label: 'Polynomial of degree 2', value: 'poly2' },
      { label: 'Polynomial of degree 3', value: 'poly3' },
      { label: 'LOWESS (local regression)', value: 'lowess' },
      { label: 'Moving average', value: 'movingAverage' },
    ],
    default: 'none',
  },

  trendWindow: {
    type: 'number',
    label: 'Points in the moving average',
    default: 5,
    group: 'chart',
    disabled: { trendKind: 'none' },
  },

  trendSpan: {
    type: 'number',
    label: 'Share of points in each local fit (LOWESS)',
    default: 0.66,
    group: 'chart',
    disabled: { trendKind: 'none' },
  },

  trendBand: {
    type: 'text',
    label: 'Band around the trend line',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: '95% confidence interval of the line', value: 'confidence' },
      { label: '95% prediction interval', value: 'prediction' },
      { label: '±1 standard deviation of the residuals', value: 'sd' },
    ],
    default: 'none',
    disabled: { trendKind: 'none' },
  },

  trendStats: {
    type: 'boolean',
    label: 'Write the equation, R², p and n over the plot',
    default: false,
    group: 'chart',
    disabled: { trendKind: 'none' },
  },

  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart',
    requiredDimensions: ['y'],
  },

  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false,
    },
  },

  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false,
    },
  },

  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series',
  },

  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes',
  },

  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true,
    },
  },

  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true,
    },
  },

  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes',
  },

  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true,
    },
  },

  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true,
    },
  },

  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [
      'Total value (descending)',
      'Total value (ascending)',
      'Name',
      'Original',
    ],
    default: 'Total value (descending)',
  },

  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series',
  },

  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series',
  },

  repeatAxesLabels: {
    type: 'boolean',
    label: 'Repeat axis labels for each series',
    default: false,
    group: 'series',
  },

  showLabels: {
    type: 'boolean',
    label: 'Show labels',
    default: true,
    group: 'labels',
  },

  labelsPosition: {
    type: 'text',
    label: 'Labels position',
    options: ['inline', 'side'],
    default: 'inline',
    group: 'labels',
    disabled: {
      showLabels: false,
    },
  },

  labelsInSeriesColor: {
    type: 'boolean',
    label: 'Labels in the colour of their line',
    default: false,
    group: 'labels',
    disabled: {
      showLabels: false,
    },
  },

  hideOverlappingLabels: {
    type: 'boolean',
    label: 'Hide labels that overlap',
    default: true,
    group: 'labels',
    disabled: {
      showLabels: false,
    },
  },

  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series',
  },

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral',
    },
    group: 'colors',
  },
}
