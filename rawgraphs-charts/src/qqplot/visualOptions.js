// BioChartist: options of the Q-Q plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  lineKind: {
    type: 'text',
    label: 'Reference line of the quantiles',
    group: 'chart',
    options: [
      { label: 'Through the quartiles', value: 'quartiles' },
      { label: 'Least squares fit', value: 'fit' },
      { label: 'Mean and standard deviation', value: 'moments' },
      { label: 'None', value: 'none' },
    ],
    default: 'quartiles',
  },
  showBand: {
    type: 'boolean',
    label: 'Shade the 95% pointwise band',
    default: true,
    group: 'chart',
    disabled: { lineKind: 'none' },
  },
  bandOpacity: { type: 'number', label: 'Opacity of the band', default: 0.16, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 7, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.85, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Reference line width', default: 1.5, group: 'chart' },

  showTest: { type: 'boolean', label: 'Write the Shapiro-Wilk test', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
