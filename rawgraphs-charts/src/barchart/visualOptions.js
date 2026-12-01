import { refOptions } from '../refline'
import { sigNoteOption, sigOptions } from '../significance/marks'

export const visualOptions = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard',
  },

  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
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

  padding: {
    type: 'number',
    label: 'Padding',
    default: 1,
    group: 'chart',
  },

  barWidth: {
    type: 'number',
    label: 'Bar width (% of its space, 0 = use the padding)',
    default: 0,
    min: 0,
    max: 100,
    group: 'chart',
  },

  valueManual: {
    type: 'boolean',
    label: 'Set Value range manually',
    default: false,
    group: 'chart',
  },

  valueMin: {
    type: 'number',
    label: 'Value minimum',
    default: 0,
    group: 'chart',
    disabled: {
      valueManual: false,
    },
  },

  valueMax: {
    type: 'number',
    label: 'Value maximum',
    default: 100,
    group: 'chart',
    disabled: {
      valueManual: false,
    },
  },

  barsOrientation: {
    type: 'text',
    label: 'Bars orientation',
    group: 'chart',
    options: [
      { label: 'Vertically', value: 'vertical' },
      { label: 'Horizontally', value: 'horizontal' },
    ],
    default: 'vertical',
  },

  sortBarsBy: {
    type: 'text',
    label: 'Sort bars by',
    group: 'chart',
    options: [
      { label: 'Size (descending)', value: 'totalDescending' },
      { label: 'Size (ascending)', value: 'totalAscending' },
      { label: 'Name', value: 'name' },
      { label: 'Original', value: 'original' },
    ],
    default: 'name',
  },

  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series',
  },

  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series',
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

  // BioChartist: significance marks over the bars compared (needs the mean or median of the size)
  ...refOptions,

  errorKind: {
    type: 'text',
    label: 'Error bars (of a mean, or the quartiles of a median)',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Standard deviation', value: 'sd' },
      { label: 'Standard error', value: 'se' },
      { label: '95% confidence interval', value: 'ci95' },
      { label: 'Interquartile range (of a median)', value: 'iqr' },
    ],
    default: 'none',
  },

  ...sigOptions,
  ...sigNoteOption,

  showValues: {
    type: 'boolean',
    label: 'Show values on the bars',
    default: false,
    group: 'labels',
  },

  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: false,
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
