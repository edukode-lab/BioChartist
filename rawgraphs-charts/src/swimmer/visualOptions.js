// BioChartist: options of the swimmer plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 30, bottom: 50, left: 80 }),

  xTitle: { type: 'text', label: 'Time axis title', default: '', group: 'labels' },
  order: {
    type: 'text',
    label: 'Order of the bars',
    group: 'chart',
    options: [
      { label: 'Longest first', value: 'descending' },
      { label: 'Shortest first', value: 'ascending' },
      { label: 'By group, then longest first', value: 'group' },
      { label: 'As in the data', value: 'data' },
    ],
    default: 'descending',
  },
  padding: { type: 'number', label: 'Space between bars (0-1)', default: 0.3, group: 'chart' },
  markerSize: { type: 'number', label: 'Size of the event marks', default: 9, group: 'chart' },
  showOngoing: { type: 'boolean', label: 'Arrow at the end of those still ongoing', default: true, group: 'chart', requiredDimensions: ['ongoing'] },
  showNames: { type: 'boolean', label: 'Write the subjects beside the bars', default: true, group: 'labels' },
  showNote: { type: 'boolean', label: 'Write the median time under the plot', default: true, group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
