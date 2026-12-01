// BioChartist: options of the ordination plot
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  xTitle: { type: 'text', label: 'First axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Second axis title', default: '', group: 'labels' },

  equalAspect: { type: 'boolean', label: 'Same scale on both axes', default: true, group: 'chart' },

  showPoints: { type: 'boolean', label: 'Show the points', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Points diameter', default: 8, group: 'chart', disabled: { showPoints: false } },
  pointsOpacity: {
    type: 'number',
    label: 'Points opacity (0-1)',
    default: 0.85,
    group: 'chart',
    disabled: { showPoints: false },
  },

  ellipseKind: {
    type: 'text',
    label: 'Ellipse',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Where 95% of the samples fall', value: 'data' },
      { label: '95% confidence of the centroid', value: 'mean' },
    ],
    default: 'data',
  },
  ellipseOpacity: {
    type: 'number',
    label: 'Ellipse fill opacity (0-1)',
    default: 0.15,
    group: 'chart',
    disabled: { ellipseKind: 'none' },
  },
  strokeWidth: {
    type: 'number',
    label: 'Ellipse line width',
    default: 1.5,
    group: 'chart',
    disabled: { ellipseKind: 'none' },
  },

  showCentroids: { type: 'boolean', label: 'Mark the centroid of each group', default: true, group: 'chart' },

  showPointLabels: {
    type: 'boolean',
    label: 'Show the point labels',
    default: true,
    group: 'labels',
    requiredDimensions: ['label'],
  },

  showZeroLines: { type: 'boolean', label: 'Draw the axes through zero', default: false, group: 'chart' },

  arrowLength: {
    type: 'number',
    label: 'Length of the arrows',
    default: 1,
    group: 'chart',
    requiredDimensions: ['arrows'],
  },
  showArrowLabels: {
    type: 'boolean',
    label: 'Write the names of the variables',
    default: true,
    group: 'labels',
    requiredDimensions: ['arrows'],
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
