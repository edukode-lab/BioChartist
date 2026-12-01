// BioChartist: options of the diversity profile
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  qMax: { type: 'number', label: 'Largest order q', default: 3, group: 'chart' },
  logScale: { type: 'boolean', label: 'Logarithmic Y axis', default: false, group: 'chart' },
  showMarks: { type: 'boolean', label: 'Mark q = 0, 1 and 2', default: true, group: 'chart' },
  lineWidth: { type: 'number', label: 'Line width', default: 2, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 6, group: 'chart', disabled: { showMarks: false } },

  showNames: { type: 'boolean', label: 'Write the name at the end of each curve', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
