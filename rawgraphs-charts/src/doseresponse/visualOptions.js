// BioChartist: options of the dose-response curves
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ bottom: 90 }),

  pointsKind: {
    type: 'text',
    label: 'Points at each dose',
    group: 'chart',
    options: [
      { label: 'Mean ± standard deviation', value: 'sd' },
      { label: 'Mean ± standard error', value: 'se' },
      { label: 'Every measurement', value: 'values' },
    ],
    default: 'sd',
  },
  fixBottom: { type: 'boolean', label: 'Fix the bottom of the curve', default: false, group: 'chart' },
  bottomValue: { type: 'number', label: 'Bottom value', default: 0, group: 'chart', disabled: { fixBottom: false } },
  fixTop: { type: 'boolean', label: 'Fix the top of the curve', default: false, group: 'chart' },
  topValue: { type: 'number', label: 'Top value', default: 100, group: 'chart', disabled: { fixTop: false } },
  showMidpoint: { type: 'boolean', label: 'Show the lines of the midpoint', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 8, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.9, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Curve width', default: 2, group: 'chart' },

  showResults: { type: 'boolean', label: 'Write the fitted values under the plot', default: true, group: 'labels' },
  midpointName: { type: 'text', label: 'Name of the midpoint (empty: EC50)', default: '', group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
