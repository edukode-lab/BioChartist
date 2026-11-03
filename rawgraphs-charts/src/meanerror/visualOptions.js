// BioChartist: options of the mean ± error chart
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
    default: 50,
    group: 'artboard',
  },

  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard',
  },

  errorType: {
    type: 'text',
    label: 'Error bars',
    default: 'sd',
    options: [
      { label: 'Standard deviation (SD)', value: 'sd' },
      { label: 'Standard error (SE)', value: 'se' },
      { label: '95% confidence interval', value: 'ci95' },
      { label: 'None', value: 'none' },
    ],
    group: 'chart',
  },

  errorDirection: {
    type: 'text',
    label: 'Error bar direction',
    default: 'both',
    options: [
      { label: 'Up and down', value: 'both' },
      { label: 'Up only', value: 'up' },
    ],
    group: 'chart',
    disabled: {
      errorType: 'none',
    },
  },

  markType: {
    type: 'text',
    label: 'Show the mean as',
    default: 'bars',
    options: [
      { label: 'Bars', value: 'bars' },
      { label: 'Points', value: 'points' },
    ],
    group: 'chart',
  },

  barsWidth: {
    type: 'number',
    label: 'Bars width (0-1)',
    default: 0.6,
    step: 0.05,
    min: 0.1,
    max: 1,
    group: 'chart',
    disabled: {
      markType: 'points',
    },
  },

  dotsDiameter: {
    type: 'number',
    label: 'Mean point diameter',
    default: 8,
    group: 'chart',
    disabled: {
      markType: 'bars',
    },
  },

  capWidth: {
    type: 'number',
    label: 'Error bar cap width',
    default: 10,
    group: 'chart',
    disabled: {
      errorType: 'none',
    },
  },

  errorWidth: {
    type: 'number',
    label: 'Error bar line width',
    default: 1.5,
    step: 0.5,
    group: 'chart',
    disabled: {
      errorType: 'none',
    },
  },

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

  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showPoints: false,
    },
  },

  // BioChartist: significance marks over the groups compared
  sigTest: {
    type: 'text',
    label: 'Significance',
    default: 'none',
    options: [
      { label: 'None', value: 'none' },
      { label: 'All pairs (Welch t / ANOVA + Tukey)', value: 'auto' },
      { label: 'Against the first group (Dunnett)', value: 'control' },
    ],
    group: 'chart',
  },

  sigLabel: {
    type: 'text',
    label: 'Mark with',
    default: 'stars',
    options: [
      { label: 'Stars (*, **, ***)', value: 'stars' },
      { label: 'p value', value: 'p' },
    ],
    group: 'chart',
    disabled: {
      sigTest: 'none',
    },
  },

  sigShowNs: {
    type: 'boolean',
    label: 'Show non-significant pairs (ns)',
    default: false,
    group: 'chart',
    disabled: {
      sigTest: 'none',
    },
  },

  showNote: {
    type: 'boolean',
    label: 'Show what the error bars are',
    default: true,
    group: 'labels',
  },

  // bars always start at 0; this is for points
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    disabled: {
      markType: 'bars',
    },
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
}
