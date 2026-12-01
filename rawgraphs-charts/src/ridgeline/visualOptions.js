import { refOptions } from '../refline'

// BioChartist: options of the ridgeline plot
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 30, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 100, group: 'artboard' },

  sortBy: {
    type: 'text',
    label: 'Sort the ridges by',
    group: 'chart',
    options: [
      { label: 'Original order', value: 'original' },
      { label: 'Name', value: 'name' },
      { label: 'Median (lowest first)', value: 'median' },
    ],
    default: 'original',
  },

  overlap: {
    type: 'number',
    label: 'Overlap between ridges',
    default: 1.5,
    group: 'chart',
  },

  smoothing: {
    type: 'number',
    label: 'Smoothing (100 = automatic)',
    default: 100,
    group: 'chart',
  },

  sameScale: {
    type: 'boolean',
    label: 'Same density scale for all the ridges',
    default: true,
    group: 'chart',
  },

  trimToData: {
    type: 'boolean',
    label: 'Cut the curves at the range of each group',
    default: false,
    group: 'chart',
  },

  fillOpacity: { type: 'number', label: 'Fill opacity (0-1)', default: 0.7, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Line width', default: 1.5, group: 'chart' },
  showMedian: { type: 'boolean', label: 'Mark the median', default: false, group: 'chart' },
  showRug: { type: 'boolean', label: 'Show each value as a tick', default: false, group: 'chart' },

  ...refOptions,

  xManual: { type: 'boolean', label: 'Set X range manually', default: false, group: 'chart' },
  xMin: { type: 'number', label: 'X minimum', default: 0, group: 'chart', disabled: { xManual: false } },
  xMax: { type: 'number', label: 'X maximum', default: 100, group: 'chart', disabled: { xManual: false } },

  showLegend: { type: 'boolean', label: 'Show legend', default: false, group: 'artboard' },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: { showLegend: false },
    container: 'width',
    containerCondition: { showLegend: true },
  },

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: { scaleType: 'ordinal', interpolator: 'interpolateSpectral' },
    group: 'colors',
  },
}
