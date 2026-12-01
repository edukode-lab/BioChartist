// BioChartist: options of the pie with sub-pies
import { frameOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 20, bottom: 20, left: 20 }),

  sortGroups: {
    type: 'text',
    label: 'Sort the groups by',
    group: 'chart',
    options: [
      { label: 'Size (descending)', value: 'size' },
      { label: 'Original', value: 'original' },
    ],
    default: 'size',
  },
  sizeByTotal: {
    type: 'boolean',
    label: 'Size each sub-pie by the total of its group',
    default: true,
    group: 'chart',
  },
  donut: { type: 'boolean', label: 'Draw as donuts', default: false, group: 'chart' },
  maxParts: { type: 'number', label: 'Most parts in a sub-pie (the rest are added up as others)', default: 8, group: 'chart' },

  showValues: {
    type: 'text',
    label: 'Labels show',
    group: 'labels',
    options: [
      { label: 'Percentages', value: 'percent' },
      { label: 'Values', value: 'value' },
    ],
    default: 'percent',
  },
  showTotal: { type: 'boolean', label: 'Write the total (n) above the main pie', default: true, group: 'labels' },

  ...colorScaleOption,
}
