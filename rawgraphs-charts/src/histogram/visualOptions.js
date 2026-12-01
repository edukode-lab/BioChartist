import { refOptions } from '../refline'

// BioChartist: options of the histogram
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 30, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 20, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  binMethod: {
    type: 'text',
    label: 'Set the bins by',
    group: 'chart',
    options: [
      { label: 'Number of bins', value: 'count' },
      { label: 'Bin width', value: 'width' },
    ],
    default: 'count',
  },

  binCount: {
    type: 'number',
    label: 'Number of bins (0 = automatic)',
    default: 0,
    min: 0,
    max: 200,
    group: 'chart',
    disabled: { binMethod: 'width' },
  },

  binWidth: {
    type: 'number',
    label: 'Bin width',
    default: 5,
    min: 0,
    group: 'chart',
    disabled: { binMethod: 'count' },
  },

  shape: {
    type: 'text',
    label: 'Draw as',
    group: 'chart',
    options: [
      { label: 'Bars', value: 'bars' },
      { label: 'Frequency polygon', value: 'polygon' },
      { label: 'Bars and polygon', value: 'both' },
    ],
    default: 'bars',
  },

  polygonWidth: {
    type: 'number',
    label: 'Width of the polygon line',
    default: 2,
    group: 'chart',
    disabled: { shape: 'bars' },
  },

  polygonOpacity: {
    type: 'number',
    label: 'Fill of the polygon (opacity)',
    default: 0.1,
    group: 'chart',
    disabled: { shape: 'bars' },
  },

  yMeasure: {
    type: 'text',
    label: 'Bar height',
    group: 'chart',
    options: [
      { label: 'Count', value: 'count' },
      { label: 'Proportion of the group', value: 'proportion' },
      { label: 'Density', value: 'density' },
    ],
    default: 'count',
  },

  groupLayout: {
    type: 'text',
    label: 'Groups',
    group: 'chart',
    options: [
      { label: 'Stacked', value: 'stacked' },
      { label: 'Overlapped', value: 'overlap' },
      { label: 'Side by side', value: 'dodge' },
    ],
    default: 'stacked',
  },

  barPadding: {
    type: 'number',
    label: 'Gap between bars',
    default: 1,
    min: 0,
    group: 'chart',
  },

  showDensity: {
    type: 'boolean',
    label: 'Show a density curve',
    default: false,
    group: 'chart',
  },

  curveWidth: {
    type: 'number',
    label: 'Curve width',
    default: 2,
    group: 'chart',
    disabled: { showDensity: false },
  },

  showCounts: {
    type: 'boolean',
    label: 'Show the numbers over the bars',
    default: false,
    group: 'labels',
  },

  ...refOptions,

  xManual: { type: 'boolean', label: 'Set X range manually', default: false, group: 'chart' },
  xMin: { type: 'number', label: 'X minimum', default: 0, group: 'chart', disabled: { xManual: false } },
  xMax: { type: 'number', label: 'X maximum', default: 100, group: 'chart', disabled: { xManual: false } },

  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart',
  },

  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false,
    },
  },

  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false,
    },
  },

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
