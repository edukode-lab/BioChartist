// BioChartist: options of the regression diagnostics
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 30, right: 20, bottom: 50, left: 60 }),

  panels: {
    type: 'text',
    label: 'Panels',
    group: 'chart',
    options: [
      { label: 'All four', value: 'all' },
      { label: 'Residuals against fitted values', value: 'residuals' },
      { label: 'Normal Q-Q of the residuals', value: 'qq' },
      { label: 'Scale-location', value: 'scale' },
      { label: "Residuals against leverage (Cook's distance)", value: 'leverage' },
    ],
    default: 'all',
  },
  showSmooth: { type: 'boolean', label: 'Draw the LOWESS curve', default: true, group: 'chart' },
  extremes: { type: 'number', label: 'Name the most extreme points', default: 3, group: 'labels' },
  dotsDiameter: { type: 'number', label: 'Points diameter', default: 6, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Points opacity (0-1)', default: 0.75, group: 'chart' },
  pointColor: { type: 'color', label: 'Points color', default: '#136e86', group: 'colors' },
  smoothColor: { type: 'color', label: 'Curve color', default: '#e35c3c', group: 'colors' },
  showNote: { type: 'boolean', label: 'Write the fit and the tests under the plot', default: true, group: 'labels' },
}
