// BioChartist: options of the ROC curve
import { frameOptions, legendOptions, colorScaleOption } from '../statchart'

export const visualOptions = {
  ...frameOptions({ bottom: 65 }),

  curve: {
    type: 'text',
    label: 'Curve',
    group: 'chart',
    options: [
      { label: 'ROC (sensitivity and specificity)', value: 'roc' },
      { label: 'Precision-recall', value: 'pr' },
    ],
    default: 'roc',
  },
  positiveValue: { type: 'text', label: 'Positive class (empty: detect it)', default: '', group: 'chart' },
  lowerIsPositive: { type: 'boolean', label: 'Lower scores point to the positive class', default: false, group: 'chart' },
  showDiagonal: { type: 'boolean', label: 'Show the line of chance', default: true, group: 'chart' },
  showArea: { type: 'boolean', label: 'Shade the area under the curve', default: false, group: 'chart' },
  areaOpacity: {
    type: 'number',
    label: 'Opacity of the area',
    default: 0.12,
    group: 'chart',
    disabled: { showArea: false },
  },
  showBest: { type: 'boolean', label: 'Mark the best cut (Youden index; best F1 in precision-recall)', default: true, group: 'chart' },
  strokeWidth: { type: 'number', label: 'Curve width', default: 2, group: 'chart' },

  showAuc: { type: 'boolean', label: 'Write the area under each curve (average precision in precision-recall)', default: true, group: 'labels' },
  showDelong: { type: 'boolean', label: 'Compare the curves (DeLong test, up to 3)', default: true, group: 'labels' },
  xTitle: { type: 'text', label: 'X axis title', default: '', group: 'labels' },
  yTitle: { type: 'text', label: 'Y axis title', default: '', group: 'labels' },

  ...legendOptions,
  ...colorScaleOption,
}
