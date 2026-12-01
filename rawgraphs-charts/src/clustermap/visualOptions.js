// BioChartist: options of the heat map with dendrograms
export const visualOptions = {
  marginTop: { type: 'number', label: 'Margin (top)', default: 20, group: 'artboard' },
  marginRight: { type: 'number', label: 'Margin (right)', default: 20, group: 'artboard' },
  marginBottom: { type: 'number', label: 'Margin (bottom)', default: 20, group: 'artboard' },
  marginLeft: { type: 'number', label: 'Margin (left)', default: 20, group: 'artboard' },

  clusterRows: { type: 'boolean', label: 'Group the rows by similarity', default: true, group: 'chart' },
  clusterColumns: { type: 'boolean', label: 'Group the columns by similarity', default: true, group: 'chart' },

  metric: {
    type: 'text',
    label: 'Distance',
    group: 'chart',
    options: [
      { label: 'Euclidean', value: 'euclidean' },
      { label: 'Manhattan', value: 'cityblock' },
      { label: 'Bray-Curtis', value: 'braycurtis' },
      { label: 'Correlation (1 - r)', value: 'correlation' },
    ],
    default: 'euclidean',
  },

  method: {
    type: 'text',
    label: 'Linkage',
    group: 'chart',
    options: [
      { label: 'Average (UPGMA)', value: 'average' },
      { label: 'Complete', value: 'complete' },
      { label: 'Single', value: 'single' },
      { label: 'Ward (Euclidean only)', value: 'ward' },
    ],
    default: 'average',
  },

  standardize: {
    type: 'text',
    label: 'Standardize (z score)',
    group: 'chart',
    options: [
      { label: 'No', value: 'none' },
      { label: 'Each row', value: 'rows' },
      { label: 'Each column', value: 'columns' },
    ],
    default: 'none',
  },

  dendrogramSize: { type: 'number', label: 'Size of the dendrograms (px)', default: 70, group: 'chart' },
  showValues: { type: 'boolean', label: 'Write the values in the cells', default: false, group: 'labels' },
  decimals: {
    type: 'number',
    label: 'Decimals of the numbers',
    default: 1,
    group: 'labels',
    disabled: { showValues: false },
  },
  cellGap: { type: 'number', label: 'Gap between cells (px)', default: 1, group: 'chart' },

  showLegend: { type: 'boolean', label: 'Show legend', default: true, group: 'artboard' },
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
    default: { scaleType: 'sequential', interpolator: 'interpolateBlues' },
    group: 'colors',
  },
}
