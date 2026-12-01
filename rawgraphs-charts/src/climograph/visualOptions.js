// BioChartist: options of the climate diagram
import { frameOptions } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 20, right: 15, bottom: 15, left: 15 }),

  kind: {
    type: 'text',
    label: 'Kind of diagram',
    group: 'chart',
    options: [
      { label: 'Walter-Lieth (wet and dry seasons)', value: 'walter' },
      { label: 'Bars and line', value: 'bars' },
    ],
    default: 'walter',
  },
  startMonth: { type: 'number', label: 'First month on the axis (1 to 12)', default: 1, group: 'chart' },

  showSummary: { type: 'boolean', label: 'Write the annual temperature and precipitation', default: true, group: 'labels' },

  temperatureColor: { type: 'color', label: 'Color of temperature', default: '#E4694B', group: 'colors' },
  precipitationColor: { type: 'color', label: 'Color of precipitation', default: '#136E86', group: 'colors' },
}
