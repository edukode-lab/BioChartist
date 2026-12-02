// BioChartist: options of the ternary diagram
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 40, right: 30, bottom: 50, left: 30 }),

  units: {
    type: 'text',
    label: 'Write the parts as',
    group: 'chart',
    options: [
      { label: 'Percentages (0-100)', value: 'percent' },
      { label: 'Fractions (0-1)', value: 'fraction' },
    ],
    default: 'percent',
  },
  gridStep: { type: 'number', label: 'Grid every (%)', default: 10, group: 'chart' },
  showGrid: { type: 'boolean', label: 'Show the grid', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Points diameter', default: 7, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Points opacity (0-1)', default: 0.8, group: 'chart' },
  centre: {
    type: 'text',
    label: 'Centre of each group',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Arithmetic mean', value: 'mean' },
      { label: 'Closed geometric mean (compositional)', value: 'geometric' },
    ],
    default: 'none',
  },
  showPointLabels: { type: 'boolean', label: 'Show the point labels', default: true, group: 'labels', requiredDimensions: ['label'] },
  showNote: { type: 'boolean', label: 'Write how many rows were used under the plot', default: true, group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
