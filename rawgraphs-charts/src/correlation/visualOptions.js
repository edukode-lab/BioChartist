// BioChartist: options of the correlation matrix
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 90, right: 20, bottom: 40, left: 110 }),

  method: {
    type: 'text',
    label: 'Correlation',
    group: 'chart',
    options: [
      { label: 'Pearson (straight line)', value: 'pearson' },
      { label: 'Spearman (ranks)', value: 'spearman' },
    ],
    default: 'pearson',
  },
  part: {
    type: 'text',
    label: 'Cells to show',
    group: 'chart',
    options: [
      { label: 'The whole matrix', value: 'full' },
      { label: 'Lower triangle', value: 'lower' },
      { label: 'Upper triangle', value: 'upper' },
    ],
    default: 'full',
  },
  reorder: { type: 'boolean', label: 'Put similar variables side by side', default: false, group: 'chart' },
  shape: {
    type: 'text',
    label: 'Cell shape',
    group: 'chart',
    options: [
      { label: 'Squares', value: 'square' },
      { label: 'Circles sized by |r|', value: 'circle' },
    ],
    default: 'square',
  },

  showStars: { type: 'boolean', label: 'Mark the significant correlations', default: true, group: 'chart' },
  adjust: {
    type: 'text',
    label: 'Correction for multiple tests',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Holm', value: 'holm' },
      { label: 'Benjamini-Hochberg (FDR)', value: 'bh' },
    ],
    default: 'none',
    disabled: { showStars: false },
  },

  showValues: { type: 'boolean', label: 'Write the coefficient in each cell', default: true, group: 'labels' },
  showNote: { type: 'boolean', label: 'Show the note under the figure', default: true, group: 'labels' },

  negativeColor: { type: 'color', label: 'Color of r = -1', default: '#E4694B', group: 'colors' },
  zeroColor: { type: 'color', label: 'Color of r = 0', default: '#F4F5F6', group: 'colors' },
  positiveColor: { type: 'color', label: 'Color of r = +1', default: '#136E86', group: 'colors' },
}
