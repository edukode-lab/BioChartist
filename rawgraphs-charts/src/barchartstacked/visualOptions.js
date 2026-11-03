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
    default: true,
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

  stacksPadding: {
    type: 'number',
    label: 'Padding between bars',
    default: 1,
    group: 'chart',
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

  showPercent: {
    type: 'boolean',
    label: 'Show as percentage (100 %)',
    default: false,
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

  barWidth: {
    type: 'number',
    label: 'Bar width (% of its space, 0 = use the padding)',
    default: 0,
    min: 0,
    max: 100,
    group: 'chart',
  },

  percentScale: {
    type: 'text',
    label: 'Scale in 100 % mode',
    group: 'chart',
    options: [
      { label: 'Percentage (0–100 %)', value: 'percent' },
      { label: 'Proportion (0–1)', value: 'proportion' },
    ],
    default: 'percent',
    disabled: { showPercent: false },
  },

  legendTitle: {
    type: 'text',
    label: 'Legend title',
    default: 'Colors',
    group: 'artboard',
    disabled: { showLegend: false },
  },

  showValues: {
    type: 'boolean',
    label: 'Show values on the parts',
    default: false,
    group: 'labels',
  },

  stacksOrder: {
    type: 'text',
    label: 'Order of the parts in each bar',
    group: 'chart',
    options: ['Earliest', 'Ascending', 'Descending', 'None', 'Reverse'],
    default: 'None',
  },

  SortXAxisBy: {
    type: 'text',
    label: 'Sort X axis by',
    group: 'chart',
    options: [
      'Total value (descending)',
      'Total value (ascending)',
      'Name',
      'Original',
    ],
    default: 'Name',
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
      { label: 'Total value (descending)', value: 'valueDescending' },
      { label: 'Total value (ascending)', value: 'valueAscending' },
      { label: 'Name', value: 'name' },
      { label: 'Original', value: 'none' },
    ],
    default: 'valueDescending',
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

  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series',
  },

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'bars',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral',
    },
    group: 'colors',
  },
}
