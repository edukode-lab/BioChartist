// BioChartist: options of the ordination plot
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 40, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 50, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 55, group: 'artboard' },

  xTitle: { type: 'text', label: 'First axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Second axis title', default: '', group: 'labels' },

  // a table of abundances: the ordination is computed here
  method: {
    type: 'text',
    label: 'Ordination',
    group: 'chart',
    options: [
      { label: 'PCoA (principal coordinates)', value: 'pcoa' },
      { label: 'NMDS (non-metric)', value: 'nmds' },
    ],
    default: 'pcoa',
    requiredDimensions: ['abundances'],
  },
  distance: {
    type: 'text',
    label: 'Distance between samples',
    group: 'chart',
    options: [
      { label: 'Bray-Curtis', value: 'bray' },
      { label: 'Jaccard (presence or absence)', value: 'jaccard' },
      { label: 'Euclidean', value: 'euclidean' },
      { label: 'Hellinger', value: 'hellinger' },
    ],
    default: 'bray',
    requiredDimensions: ['abundances'],
  },
  transform: {
    type: 'text',
    label: 'Transform the abundances',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Square root', value: 'sqrt' },
      { label: 'log (x + 1)', value: 'log1p' },
    ],
    default: 'none',
    requiredDimensions: ['abundances'],
  },
  axisPair: {
    type: 'text',
    label: 'Axes to draw (PCoA)',
    group: 'chart',
    options: [
      { label: '1 and 2', value: '1-2' },
      { label: '1 and 3', value: '1-3' },
      { label: '2 and 3', value: '2-3' },
    ],
    default: '1-2',
    disabled: { method: 'nmds' },
    requiredDimensions: ['abundances'],
  },
  permutations: {
    type: 'number',
    label: 'Permutations of the PERMANOVA',
    default: 999,
    group: 'chart',
    requiredDimensions: ['abundances', 'group'],
  },
  showDispersion: {
    type: 'boolean',
    label: 'PERMDISP: test whether the groups differ in spread',
    default: true,
    group: 'chart',
    requiredDimensions: ['abundances', 'group'],
  },
  showPairs: {
    type: 'boolean',
    label: 'PERMANOVA for each pair of groups (3 or more groups)',
    default: true,
    group: 'chart',
    requiredDimensions: ['abundances', 'group'],
  },
  pairAdjust: {
    type: 'text',
    label: 'Correction of the pairs',
    group: 'chart',
    options: [
      { label: 'Holm', value: 'holm' },
      { label: 'Benjamini-Hochberg (FDR)', value: 'bh' },
      { label: 'None', value: 'none' },
    ],
    default: 'holm',
    disabled: { showPairs: false },
    requiredDimensions: ['abundances', 'group'],
  },
  showNote: {
    type: 'boolean',
    label: 'Write the method, the stress and the test under the plot',
    default: true,
    group: 'labels',
    requiredDimensions: ['abundances'],
  },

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
  speciesArrows: {
    type: 'text',
    label: 'Species as arrows',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'The best fitted ones', value: 'top' },
      { label: 'Those with p < 0.05', value: 'significant' },
    ],
    default: 'none',
    requiredDimensions: ['abundances'],
  },
  speciesCount: {
    type: 'number',
    label: 'Species arrows (at most)',
    default: 8,
    group: 'chart',
    disabled: { speciesArrows: 'none' },
    requiredDimensions: ['abundances'],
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
