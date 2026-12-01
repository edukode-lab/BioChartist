// BioChartist: options of the Kaplan-Meier curves
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ bottom: 55 }),

  eventText: { type: 'text', label: 'Value that means the event (empty: detect it)', default: '', group: 'chart' },
  cumulative: { type: 'boolean', label: 'Draw the events accumulated (1 − survival)', default: false, group: 'chart' },
  showInterval: { type: 'boolean', label: 'Shade the 95% confidence intervals', default: true, group: 'chart' },
  intervalOpacity: {
    type: 'number',
    label: 'Opacity of the band',
    default: 0.16,
    group: 'chart',
    disabled: { showInterval: false },
  },
  showCensored: { type: 'boolean', label: 'Mark the censored times', default: true, group: 'chart' },
  showMedian: { type: 'boolean', label: 'Show the median survival lines', default: true, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Curve width', default: 2, group: 'chart' },

  showRiskTable: { type: 'boolean', label: 'Write the number at risk under the plot', default: true, group: 'labels' },
  showMedianText: { type: 'boolean', label: 'Write the median and the events of each group', default: true, group: 'labels' },
  showLogRank: { type: 'boolean', label: 'Write the log-rank test', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
