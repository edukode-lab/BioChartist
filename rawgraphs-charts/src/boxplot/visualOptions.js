import { refOptions } from '../refline'
import { sigNoteOption, sigOptions } from '../significance/marks'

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
    default: 10,
    group: 'artboard',
  },

  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 30,
    group: 'artboard',
  },

  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard',
  },

  barsWidth: {
    type: 'number',
    label: 'Bars width',
    default: 20,
    group: 'chart',
  },

  whiskersDashed: {
    type: 'boolean',
    label: 'Dashed whiskers',
    default: false,
    group: 'chart',
  },

  iqrMultiplier: {
    type: 'number',
    label: 'Whisker length (× IQR)',
    default: 1.5,
    group: 'chart',
  },

  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
  },

  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
  },

  // BioChartist: the individual measurements over each box
  showPoints: {
    type: 'boolean',
    label: 'Show all points',
    default: false,
    group: 'chart',
  },

  pointsJitter: {
    type: 'number',
    label: 'Points spread (0-1)',
    default: 0.6,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart',
    disabled: {
      showPoints: false,
    },
  },

  // BioChartist: Y axis range and scale
  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showPoints: false,
    },
  },

  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart',
  },

  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart',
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

  // BioChartist: significance marks over the groups compared
  ...refOptions,

  ...sigOptions,
  ...sigNoteOption,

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

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10',
    },
    group: 'colors',
  },

  showValues: {
    type: 'boolean',
    label: 'Show boxplot values',
    default: true,
    group: 'labels',
    // the numbers would be written over the points
    disabled: {
      showPoints: true,
    },
  },
}
