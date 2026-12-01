// BioChartist: options of the scatter plot matrix
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 15, right: 15, bottom: 35, left: 55 }),

  upper: {
    type: 'text',
    label: 'Cells above the diagonal',
    group: 'chart',
    options: [
      { label: 'Correlation of the pair', value: 'r' },
      { label: 'Scatter plot', value: 'points' },
      { label: 'Empty', value: 'none' },
    ],
    default: 'r',
  },
  method: {
    type: 'text',
    label: 'Correlation',
    group: 'chart',
    options: [
      { label: 'Pearson (straight line)', value: 'pearson' },
      { label: 'Spearman (ranks)', value: 'spearman' },
    ],
    default: 'pearson',
    disabled: { upper: 'none' },
  },
  diagonal: {
    type: 'text',
    label: 'Diagonal',
    group: 'chart',
    options: [
      { label: 'Histogram', value: 'histogram' },
      { label: 'Smooth density', value: 'density' },
      { label: 'Only the name', value: 'name' },
    ],
    default: 'histogram',
  },
  showTrend: { type: 'boolean', label: 'Show a trend line in each scatter plot', default: false, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 5, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.75, group: 'chart' },

  ...legendOptions,
  ...colorScaleOption,
}
