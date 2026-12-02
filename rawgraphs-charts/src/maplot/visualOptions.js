// BioChartist: options of the MA plot
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  reference: {
    type: 'text',
    label: 'Reference group (empty: the control or the first one)',
    default: '',
    group: 'chart',
    requiredDimensions: ['measurement'],
  },
  test: {
    type: 'text',
    label: 'Test between the groups',
    group: 'chart',
    options: [
      { label: 'Welch t test', value: 'welch' },
      { label: 'Mann-Whitney', value: 'mannwhitney' },
    ],
    default: 'welch',
    requiredDimensions: ['measurement'],
  },
  adjust: {
    type: 'text',
    label: 'Correction for many tests',
    group: 'chart',
    options: [
      { label: 'Benjamini-Hochberg (FDR)', value: 'bh' },
      { label: 'Holm', value: 'holm' },
      { label: 'None', value: 'none' },
    ],
    default: 'bh',
    requiredDimensions: ['measurement'],
  },
  measurementsLogged: {
    type: 'boolean',
    label: 'The measurements are already log2',
    default: false,
    group: 'chart',
    requiredDimensions: ['measurement'],
  },
  pseudocount: {
    type: 'number',
    label: 'Added to each measurement before the logarithm',
    default: 0,
    group: 'chart',
    disabled: { measurementsLogged: true },
    requiredDimensions: ['measurement'],
  },
  averageLogged: {
    type: 'boolean',
    label: 'The average level is already a logarithm',
    default: false,
    group: 'chart',
    requiredDimensions: ['average'],
  },
  effectThreshold: { type: 'number', label: 'Smallest change that counts (log2)', default: 1, group: 'chart' },
  pThreshold: { type: 'number', label: 'Largest p-value that counts (when there is one)', default: 0.05, group: 'chart' },
  showThresholds: { type: 'boolean', label: 'Show the lines of the change that counts', default: true, group: 'chart' },
  showTrend: { type: 'boolean', label: 'Draw the trend of the change (LOWESS)', default: false, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 6, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.8, group: 'chart' },

  labelTop: { type: 'number', label: 'Names of the strongest points (how many)', default: 10, group: 'labels' },
  showNote: { type: 'boolean', label: 'Show the note under the figure', default: true, group: 'labels', requiredDimensions: ['measurement'] },
  showCounts: { type: 'boolean', label: 'Write how many go up and down', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  upColor: { type: 'color', label: 'Color of the increases', default: '#E4694B', group: 'colors' },
  downColor: { type: 'color', label: 'Color of the decreases', default: '#136E86', group: 'colors' },
  otherColor: { type: 'color', label: 'Color of the other points', default: '#B8C2CB', group: 'colors' },
}
