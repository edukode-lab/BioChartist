// BioChartist: options of the funnel plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 30, right: 25, bottom: 85, left: 60 }),

  isRatio: {
    type: 'boolean',
    label: 'The estimates are ratios (logarithmic scale)',
    default: false,
    group: 'chart',
  },
  summary: {
    type: 'text',
    label: 'Pooled effect',
    group: 'chart',
    options: [
      { label: 'Fixed effect', value: 'fixed' },
      { label: 'Random effects (DerSimonian-Laird)', value: 'random' },
    ],
    default: 'fixed',
  },
  showFunnel: { type: 'boolean', label: 'Show the pseudo 95% limits', default: true, group: 'chart' },
  showContours: {
    type: 'boolean',
    label: 'Shade the significance around no effect (p 0.1, 0.05, 0.01)',
    default: false,
    group: 'chart',
  },
  nullValue: {
    type: 'number',
    label: 'Null value (line of no effect)',
    default: 0,
    group: 'chart',
    disabled: { showContours: false },
  },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 8, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.85, group: 'chart' },

  showLabels: {
    type: 'boolean',
    label: 'Write the name of each study',
    default: false,
    group: 'labels',
    requiredDimensions: ['label'],
  },
  showNote: { type: 'boolean', label: 'Show the note under the figure', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
