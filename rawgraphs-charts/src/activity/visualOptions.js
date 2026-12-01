// BioChartist: options of the activity patterns
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ top: 80, right: 20, bottom: 60, left: 55 }),

  showNight: { type: 'boolean', label: 'Shade the night', default: true, group: 'chart' },
  sunrise: { type: 'number', label: 'Sunrise (hour)', default: 6, group: 'chart', disabled: { showNight: false } },
  sunset: { type: 'number', label: 'Sunset (hour)', default: 18, group: 'chart', disabled: { showNight: false } },
  smoothing: { type: 'number', label: 'Smoothing (1 = automatic)', default: 1, group: 'chart' },
  fillOpacity: { type: 'number', label: 'Opacity of the areas', default: 0.15, group: 'chart' },
  showOverlap: { type: 'boolean', label: 'Overlap between pairs, with its 95% interval', default: true, group: 'chart' },
  showRug: { type: 'boolean', label: 'Mark each record under the axis', default: true, group: 'chart' },

  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
