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
    default: 20,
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
    default: 20,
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

  layout: {
    type: 'text',
    label: 'Layout',
    group: 'chart',
    options: [
      { label: 'Concentric rings', value: 'rings' },
      { label: 'Radial bars', value: 'spokes' },
    ],
    default: 'rings',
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
    default: 'totalDescending',
  },

  totalAngle: {
    type: 'number',
    label: 'Sweep angle (degrees)',
    default: 270,
    min: 90,
    max: 340,
    step: 5,
    group: 'chart',
    disabled: {
      layout: 'spokes',
    },
  },

  innerDiameter: {
    type: 'number',
    label: 'Inner diameter',
    default: 40,
    group: 'chart',
  },

  padding: {
    type: 'number',
    label: 'Padding',
    default: 3,
    group: 'chart',
  },

  roundedEnds: {
    type: 'boolean',
    label: 'Rounded ends',
    default: false,
    group: 'chart',
  },

  showTracks: {
    type: 'boolean',
    label: 'Show background tracks',
    default: true,
    group: 'chart',
    disabled: {
      layout: 'spokes',
    },
  },

  showScale: {
    type: 'boolean',
    label: 'Show scale',
    default: true,
    group: 'axes',
  },

  showValues: {
    type: 'boolean',
    label: 'Show values on the bars',
    default: false,
    group: 'labels',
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
      { label: 'Total value (descending)', value: 'totalDescending' },
      { label: 'Total value (ascending)', value: 'totalAscending' },
      { label: 'Name', value: 'name' },
    ],
    default: 'totalDescending',
  },

  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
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
