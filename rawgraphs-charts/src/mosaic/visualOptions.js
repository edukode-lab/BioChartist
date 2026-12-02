// BioChartist: options of the mosaic plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 30, right: 20, bottom: 60, left: 100 }),

  fill: {
    type: 'text',
    label: 'Fill the cells by',
    group: 'chart',
    options: [
      { label: 'Pearson residual (above or below independence)', value: 'residuals' },
      { label: 'Category of the rows', value: 'categories' },
    ],
    default: 'residuals',
  },
  cellText: {
    type: 'text',
    label: 'Cells show',
    group: 'labels',
    options: [
      { label: 'Counts', value: 'counts' },
      { label: 'Share of each column', value: 'column' },
      { label: 'Share of all records', value: 'total' },
      { label: 'Nothing', value: 'none' },
    ],
    default: 'counts',
  },
  order: {
    type: 'text',
    label: 'Order the categories',
    group: 'chart',
    options: [
      { label: 'Alphabetical', value: 'alphabetical' },
      { label: 'Most frequent first', value: 'frequency' },
    ],
    default: 'alphabetical',
  },
  gap: { type: 'number', label: 'Gap between cells', default: 3, group: 'chart' },
  yates: { type: 'boolean', label: 'Yates continuity correction (2 x 2 tables)', default: true, group: 'chart' },
  showNote: { type: 'boolean', label: 'Write the chi-squared test under the plot', default: true, group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
