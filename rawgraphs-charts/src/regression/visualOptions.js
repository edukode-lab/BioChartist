import { refOptionsXY } from '../refline'
import { SHAPES } from '../curves'

// BioChartist: options of the scatter plot with regression
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  showPoints: { type: 'boolean', label: 'Show the points', default: true, group: 'chart' },
  dotsDiameter: {
    type: 'number',
    label: 'Points diameter',
    default: 7,
    group: 'chart',
    disabled: { showPoints: false },
  },
  pointsOpacity: {
    type: 'number',
    label: 'Points opacity (0-1)',
    default: 0.7,
    group: 'chart',
    disabled: { showPoints: false },
  },

  showLine: { type: 'boolean', label: 'Show the regression line', default: true, group: 'chart' },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 2,
    group: 'chart',
    disabled: { showLine: false },
  },

  fitKind: {
    type: 'text',
    label: 'Shape of the trend',
    group: 'chart',
    options: SHAPES,
    default: 'linear',
    disabled: { showLine: false },
  },
  fitSpan: {
    type: 'number',
    label: 'Share of points in each local fit (LOWESS)',
    default: 0.66,
    group: 'chart',
    disabled: { showLine: false },
  },

  bandKind: {
    type: 'text',
    label: 'Interval around the line',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: '95% confidence interval of the line', value: 'confidence' },
      { label: '95% prediction interval', value: 'prediction' },
      { label: '±1 standard deviation of the residuals', value: 'sd' },
    ],
    default: 'confidence',
    disabled: { showLine: false },
  },
  bandOpacity: {
    type: 'number',
    label: 'Interval opacity (0-1)',
    default: 0.2,
    group: 'chart',
    disabled: { showLine: false },
  },

  showStats: {
    type: 'boolean',
    label: 'Write equation, R², p and n under the plot',
    default: true,
    group: 'labels',
    disabled: { showLine: false },
  },

  ...refOptionsXY,

  xManual: { type: 'boolean', label: 'Set X range manually', default: false, group: 'chart' },
  xMin: { type: 'number', label: 'X minimum', default: 0, group: 'chart', disabled: { xManual: false } },
  xMax: { type: 'number', label: 'X maximum', default: 100, group: 'chart', disabled: { xManual: false } },
  yManual: { type: 'boolean', label: 'Set Y range manually', default: false, group: 'chart' },
  yMin: { type: 'number', label: 'Y minimum', default: 0, group: 'chart', disabled: { yManual: false } },
  yMax: { type: 'number', label: 'Y maximum', default: 100, group: 'chart', disabled: { yManual: false } },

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
