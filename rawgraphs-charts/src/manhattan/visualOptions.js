// BioChartist: options of the Manhattan plot
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  pIsLogged: { type: 'boolean', label: 'The p column is already -log10(p)', default: false, group: 'chart' },
  showThresholds: { type: 'boolean', label: 'Show the threshold lines', default: true, group: 'chart' },
  genomeP: { type: 'number', label: 'Genome-wide threshold (p-value)', default: 5e-8, group: 'chart' },
  suggestiveP: { type: 'number', label: 'Suggestive threshold (p-value)', default: 1e-5, group: 'chart' },
  thinOverlaps: {
    type: 'boolean',
    label: 'Draw only one point where they overlap (lighter figure)',
    default: true,
    group: 'chart',
  },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 4, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.85, group: 'chart' },

  labelTop: {
    type: 'number',
    label: 'Names of the strongest points (how many)',
    default: 5,
    group: 'labels',
    requiredDimensions: ['label'],
  },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  oddColor: { type: 'color', label: 'Color of the 1st, 3rd, 5th… chromosomes', default: '#136E86', group: 'colors' },
  evenColor: { type: 'color', label: 'Color of the 2nd, 4th, 6th… chromosomes', default: '#8FA6B5', group: 'colors' },
  hitColor: { type: 'color', label: 'Color over the genome-wide threshold', default: '#E4694B', group: 'colors' },
}
