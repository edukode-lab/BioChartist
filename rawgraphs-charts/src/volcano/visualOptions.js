// BioChartist: options of the volcano plot
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  effectThreshold: { type: 'number', label: 'Effect threshold (absolute value)', default: 1, group: 'chart' },
  pThreshold: { type: 'number', label: 'P-value threshold', default: 0.05, group: 'chart' },
  pIsLogged: { type: 'boolean', label: 'The p column is already -log10(p)', default: false, group: 'chart' },
  showThresholds: { type: 'boolean', label: 'Show the threshold lines', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 6, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.8, group: 'chart' },

  labelTop: {
    type: 'number',
    label: 'Names of the strongest points (how many)',
    default: 10,
    group: 'labels',
    requiredDimensions: ['label'],
  },
  showCounts: { type: 'boolean', label: 'Write how many go up and down', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  upColor: { type: 'color', label: 'Color of the increases', default: '#E4694B', group: 'colors' },
  downColor: { type: 'color', label: 'Color of the decreases', default: '#136E86', group: 'colors' },
  otherColor: { type: 'color', label: 'Color of the other points', default: '#B8C2CB', group: 'colors' },
}
