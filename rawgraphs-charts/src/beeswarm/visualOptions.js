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
    default: 50,
    group: 'artboard',
  },

  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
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

  minDiameter: {
    type: 'number',
    label: 'Min diameter',
    default: 1,
    group: 'chart',
    requiredDimensions: ['size'],
  },

  maxDiameter: {
    type: 'number',
    label: 'Max diameter',
    default: 20,
    group: 'chart',
  },

  nodePadding: {
    type: 'number',
    label: 'Space between dots',
    default: 1,
    group: 'chart',
  },

  forceOnlyY: {
    type: 'boolean',
    label: 'Dots keep their exact value',
    default: true,
    group: 'chart',
  },

  swarmOrientation: {
    type: 'text',
    label: 'Value axis',
    group: 'chart',
    options: [
      { label: 'Horizontal', value: 'horizontal' },
      { label: 'Vertical', value: 'vertical' },
    ],
    default: 'horizontal',
  },

  summaryLine: {
    type: 'text',
    label: 'Summary line per group',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Median', value: 'median' },
      { label: 'Mean', value: 'mean' },
    ],
    default: 'none',
  },

  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on the value axis',
    default: true,
    group: 'axes',
  },

  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on the value axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true,
    },
  },

  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on the value axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true,
    },
  },

  sortSeriesBy: {
    type: 'text',
    label: 'Sort groups by',
    group: 'series',
    options: [
      'Total value (descending)',
      'Total value (ascending)',
      'Name',
      'Original',
    ],
    default: 'Original',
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

  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [
      { label: 'Primary', value: 'labelPrimary' },
      { label: 'Secondary', value: 'labelSecondary' },
      { label: 'Italic', value: 'labelItalic' },
    ],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic'],
  },

  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels',
  },

  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
  },
}

// showLegend,
// legendWidth,
