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

  padding: {
    type: 'number',
    label: 'Space between violins',
    default: 10,
    group: 'chart',
  },

  // BioChartist: the shape is a smooth density curve by default; without it, a histogram of bins
  smooth: {
    type: 'boolean',
    label: 'Smooth the shape',
    default: true,
    group: 'chart',
  },

  smoothing: {
    type: 'number',
    label: 'Smoothing (100 = automatic)',
    default: 100,
    step: 10,
    min: 10,
    max: 300,
    group: 'chart',
    disabled: {
      smooth: false,
    },
  },

  binsNumber: {
    type: 'number',
    label: 'Number of bins',
    default: 10,
    group: 'chart',
    disabled: {
      smooth: true,
    },
  },

  sortGroupsBy: {
    type: 'text',
    label: 'Sort violins by',
    group: 'chart',
    options: [
      { label: 'Total value (descending)', value: 'valueDescending' },
      { label: 'Total value (ascending)', value: 'valueAscending' },
      { label: 'Name', value: 'name' },
      { label: 'Original', value: 'none' },
    ],
    default: 'none',
  },

  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpY',
    options: [
      { label: 'Basis', value: 'curveBasis' },
      { label: 'Bump', value: 'curveBumpY' },
      { label: 'Cardinal', value: 'curveCardinal' },
      { label: 'Catmull–Rom', value: 'curveCatmullRom' },
      { label: 'Linear', value: 'curveLinear' },
      { label: 'Monotone Y', value: 'curveMonotoneY' },
      { label: 'Natural', value: 'curveNatural' },
      { label: 'Step', value: 'curveStep' },
      { label: 'Step After', value: 'curveStepAfter' },
      { label: 'Step Before', value: 'curveStepBefore' },
    ],
    group: 'chart',
    disabled: {
      smooth: true,
    },
  },

  showDots: {
    type: 'boolean',
    label: 'Show all points',
    default: false,
    group: 'chart',
  },

  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    disabled: {
      showDots: false,
    },
    default: 2,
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
      showDots: false,
    },
  },

  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showDots: false,
    },
  },

  showQuartiles: {
    type: 'boolean',
    label: 'Show median and quartiles',
    default: false,
    group: 'chart',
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

  // BioChartist: Y axis range
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'axes',
  },

  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'axes',
    disabled: {
      yManual: false,
    },
  },

  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'axes',
    disabled: {
      yManual: false,
    },
  },
}
