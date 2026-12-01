// BioChartist: options of the rose diagram
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 20, bottom: 20, left: 20 }),

  unit: {
    type: 'text',
    label: 'What the angle is',
    group: 'chart',
    options: [
      { label: 'Direction (degrees or N, NE, E…)', value: 'degrees' },
      { label: 'Hour of the day', value: 'hours' },
      { label: 'Month of the year', value: 'months' },
    ],
    default: 'degrees',
  },
  axial: {
    type: 'boolean',
    label: 'Orientations (0° and 180° are the same)',
    default: false,
    group: 'chart',
  },
  sectors: { type: 'number', label: 'Number of sectors (months use 12)', default: 16, group: 'chart' },
  measure: {
    type: 'text',
    label: 'Radius shows',
    group: 'chart',
    options: [
      { label: 'Percentage', value: 'percent' },
      { label: 'Count', value: 'count' },
    ],
    default: 'percent',
  },
  areaScale: {
    type: 'boolean',
    label: 'Area (not length) proportional to the value',
    default: false,
    group: 'chart',
  },
  showMean: { type: 'boolean', label: 'Show the mean direction', default: true, group: 'chart' },

  classes: {
    type: 'number',
    label: 'Magnitude classes (about)',
    default: 4,
    group: 'chart',
    requiredDimensions: ['magnitude'],
  },
  limits: {
    type: 'text',
    label: 'Class limits (for example 2, 5, 8)',
    default: '',
    group: 'chart',
    requiredDimensions: ['magnitude'],
  },

  showTest: { type: 'boolean', label: 'Write n, the mean and the Rayleigh test', default: true, group: 'labels' },

  sectorColor: { type: 'color', label: 'Color of the sectors', default: '#136E86', group: 'colors' },
  lowColor: {
    type: 'color',
    label: 'Color of the lowest class',
    default: '#CDE8E6',
    group: 'colors',
    requiredDimensions: ['magnitude'],
  },
  highColor: {
    type: 'color',
    label: 'Color of the highest class',
    default: '#12435A',
    group: 'colors',
    requiredDimensions: ['magnitude'],
  },
}
