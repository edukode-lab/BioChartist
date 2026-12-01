// BioChartist: options of the biplot
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions(),

  scaleVariables: {
    type: 'boolean',
    label: 'Give every variable the same weight (variance 1)',
    default: true,
    group: 'chart',
  },
  xComponent: { type: 'number', label: 'Component on the X axis', default: 1, group: 'chart' },
  yComponent: { type: 'number', label: 'Component on the Y axis', default: 2, group: 'chart' },
  showArrows: { type: 'boolean', label: 'Show the arrows of the variables', default: true, group: 'chart' },
  arrowLength: {
    type: 'number',
    label: 'Length of the arrows',
    default: 1,
    group: 'chart',
    disabled: { showArrows: false },
  },
  ellipseKind: {
    type: 'text',
    label: '95% ellipses of the groups',
    group: 'chart',
    options: [
      { label: 'None', value: 'none' },
      { label: 'Of the samples', value: 'data' },
      { label: 'Of the centroid', value: 'mean' },
    ],
    default: 'none',
  },
  ellipseOpacity: {
    type: 'number',
    label: 'Opacity of the ellipses',
    default: 0.12,
    group: 'chart',
    disabled: { ellipseKind: 'none' },
  },
  showScree: { type: 'boolean', label: 'Show the variance of each component', default: true, group: 'chart' },
  dotsDiameter: { type: 'number', label: 'Diameter of points', default: 7, group: 'chart' },
  pointsOpacity: { type: 'number', label: 'Opacity of points', default: 0.85, group: 'chart' },

  showArrowLabels: {
    type: 'boolean',
    label: 'Write the names of the variables',
    default: true,
    group: 'labels',
    disabled: { showArrows: false },
  },
  showPointLabels: {
    type: 'boolean',
    label: 'Show point labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['label'],
  },

  ...legendOptions,
  ...colorScaleOption,
}
