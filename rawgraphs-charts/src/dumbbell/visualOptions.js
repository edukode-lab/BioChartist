// BioChartist: options of the lollipop and dumbbell chart
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 40, bottom: 50, left: 90 }),

  order: {
    type: 'text',
    label: 'Order the categories',
    group: 'chart',
    options: [
      { label: 'As they come', value: 'original' },
      { label: 'Largest value first', value: 'value' },
      { label: 'Largest change first', value: 'difference' },
      { label: 'By name', value: 'name' },
    ],
    default: 'value',
  },
  dotsDiameter: { type: 'number', label: 'Diameter of the dots', default: 12, group: 'chart' },
  stickWidth: { type: 'number', label: 'Width of the line', default: 2.5, group: 'chart' },

  showValues: { type: 'boolean', label: 'Write the values', default: false, group: 'labels' },
  showChange: { type: 'boolean', label: 'Write the change (second value minus the first)', default: false, group: 'labels', requiredDimensions: ['value2'] },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
