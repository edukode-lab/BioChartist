// BioChartist: options of the population pyramid
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 20, bottom: 45, left: 20 }),

  classWidth: { type: 'number', label: 'Width of the age or size classes (0 = automatic)', default: 0, group: 'chart' },
  measure: {
    type: 'text',
    label: 'Bar length',
    group: 'chart',
    options: [
      { label: 'Count', value: 'count' },
      { label: 'Percentage of the total', value: 'percent' },
    ],
    default: 'count',
  },
  leftGroup: { type: 'text', label: 'Group on the left (empty: males or the first one)', default: '', group: 'chart' },
  youngestTop: { type: 'boolean', label: 'Youngest class at the top', default: false, group: 'chart' },
  barPadding: { type: 'number', label: 'Gap between bars', default: 2, group: 'chart' },

  showValues: { type: 'boolean', label: 'Write the value at the end of each bar', default: false, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
