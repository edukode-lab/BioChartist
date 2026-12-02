// BioChartist: options of the confusion matrix
import { frameOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 30, right: 20, bottom: 70, left: 90 }),

  normalize: {
    type: 'text',
    label: 'Cells show',
    group: 'chart',
    options: [
      { label: 'Counts', value: 'counts' },
      { label: 'Share of each real class (recall)', value: 'actual' },
      { label: 'Share of each predicted class (precision)', value: 'predicted' },
      { label: 'Share of all records', value: 'total' },
    ],
    default: 'counts',
  },
  order: {
    type: 'text',
    label: 'Order the classes',
    group: 'chart',
    options: [
      { label: 'Alphabetical', value: 'alphabetical' },
      { label: 'Most frequent first', value: 'frequency' },
    ],
    default: 'alphabetical',
  },

  showMetrics: { type: 'boolean', label: 'Write precision, recall and F1 of each class', default: true, group: 'labels' },
  showNote: { type: 'boolean', label: 'Write accuracy, kappa and macro F1 under the matrix', default: true, group: 'labels' },

  ...colorScaleOption,
}
