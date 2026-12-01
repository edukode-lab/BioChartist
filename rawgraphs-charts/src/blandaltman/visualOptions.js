// BioChartist: options of the Bland-Altman plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'
import { trendOptions } from '../trendline'

export const visualOptions = {
  ...frameOptions({ bottom: 55 }),

  differenceKind: {
    type: 'text',
    label: 'Differences',
    group: 'chart',
    options: [
      { label: 'In the units of the measurement (A - B)', value: 'absolute' },
      { label: 'As a percentage of the mean of each pair', value: 'percent' },
    ],
    default: 'absolute',
  },
  limitsK: { type: 'number', label: 'Limits of agreement (standard deviations)', default: 1.96, group: 'chart' },
  showIntervals: { type: 'boolean', label: 'Shade the 95% confidence intervals', default: true, group: 'chart' },
  showZeroLine: { type: 'boolean', label: 'Line at zero difference', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 8, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.8, group: 'chart' },
  ...trendOptions,

  showValues: { type: 'boolean', label: 'Write the mean difference and its limits', default: true, group: 'labels' },
  showPointLabels: {
    type: 'boolean',
    label: 'Show point labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['label'],
  },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
