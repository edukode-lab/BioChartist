// BioChartist: options of the volcano plot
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
    label: 'Test',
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
    label: 'Correction for multiple tests',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Holm', value: 'holm' },
      { label: 'Benjamini-Hochberg (FDR)', value: 'bh' },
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
    label: 'Added to every measurement before log2',
    default: 0,
    group: 'chart',
    disabled: { measurementsLogged: true },
    requiredDimensions: ['measurement'],
  },
  effectThreshold: { type: 'number', label: 'Effect threshold (absolute value)', default: 1, group: 'chart' },
  pThreshold: { type: 'number', label: 'P-value threshold', default: 0.05, group: 'chart' },
  pIsLogged: {
    type: 'boolean',
    label: 'The p column is already -log10(p)',
    default: false,
    group: 'chart',
    requiredDimensions: ['pvalue'],
  },
  showThresholds: { type: 'boolean', label: 'Show the threshold lines', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 6, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.8, group: 'chart' },

  labelTop: {
    type: 'number',
    label: 'Names of the strongest points (how many)',
    default: 10,
    group: 'labels',
  },
  showNote: {
    type: 'boolean',
    label: 'Show the note under the figure',
    default: true,
    group: 'labels',
    requiredDimensions: ['measurement'],
  },
  showCounts: { type: 'boolean', label: 'Write how many go up and down', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  upColor: { type: 'color', label: 'Color of the increases', default: '#E4694B', group: 'colors' },
  downColor: { type: 'color', label: 'Color of the decreases', default: '#136E86', group: 'colors' },
  otherColor: { type: 'color', label: 'Color of the other points', default: '#B8C2CB', group: 'colors' },
}
