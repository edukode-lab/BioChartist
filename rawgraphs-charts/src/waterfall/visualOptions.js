// BioChartist: options of the waterfall plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 30, right: 56, bottom: 60, left: 60 }),

  yTitle: { type: 'text', label: 'Value axis title', default: '', group: 'labels' },
  reduce: {
    type: 'text',
    label: 'Several rows per subject',
    group: 'chart',
    options: [
      { label: 'Best response (the lowest value)', value: 'min' },
      { label: 'The last row', value: 'last' },
      { label: 'Mean', value: 'mean' },
    ],
    default: 'min',
  },
  order: {
    type: 'text',
    label: 'Order of the bars',
    group: 'chart',
    options: [
      { label: 'Largest increase first', value: 'descending' },
      { label: 'Largest decrease first', value: 'ascending' },
    ],
    default: 'descending',
  },
  upper: { type: 'number', label: 'Progression from (%)', default: 20, group: 'chart' },
  lower: { type: 'number', label: 'Response from (%)', default: -30, group: 'chart' },
  showThresholds: { type: 'boolean', label: 'Draw the two lines', default: true, group: 'chart' },
  recist: {
    type: 'boolean',
    label: 'Color by response category when no color is chosen',
    default: true,
    group: 'colors',
  },
  padding: { type: 'number', label: 'Space between bars (0-1)', default: 0.15, group: 'chart' },
  showNames: { type: 'boolean', label: 'Write the subjects under the bars', default: false, group: 'labels' },
  showNote: { type: 'boolean', label: 'Write how many responded under the plot', default: true, group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
