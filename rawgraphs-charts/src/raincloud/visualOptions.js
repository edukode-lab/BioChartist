// BioChartist: options of the raincloud plot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 30, bottom: 50, left: 80 }),

  order: {
    type: 'text',
    label: 'Order the groups',
    group: 'chart',
    options: [
      { label: 'As they come', value: 'original' },
      { label: 'Highest median first', value: 'median' },
      { label: 'By name', value: 'name' },
    ],
    default: 'original',
  },
  smoothing: { type: 'number', label: 'Smoothing of the cloud (100 = the usual rule)', default: 100, group: 'chart' },
  scale: {
    type: 'text',
    label: 'Size of the clouds',
    group: 'chart',
    options: [
      { label: 'Every peak as tall (shapes)', value: 'peak' },
      { label: 'Every area the same (comparable densities)', value: 'area' },
    ],
    default: 'peak',
  },
  cloudOpacity: { type: 'number', label: 'Opacity of the cloud (0-1)', default: 0.55, group: 'chart' },
  showBox: { type: 'boolean', label: 'Show the box (median and quartiles)', default: true, group: 'chart' },
  showRain: { type: 'boolean', label: 'Show every observation', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of the dots', default: 5, group: 'chart', disabled: { showRain: false } },
  pointsOpacity: { type: 'number', label: 'Opacity of the dots (0-1)', default: 0.7, group: 'chart', disabled: { showRain: false } },

  showN: { type: 'boolean', label: 'Write the number of records of each group', default: true, group: 'labels', requiredDimensions: ['group'] },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
