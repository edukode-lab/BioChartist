import icon from './roccurve.svg'
import thumbnail from './roccurve_thumb.svg'

// BioChartist: receiver operating characteristic curves with their area
export const metadata = {
  name: 'ROC curve',
  id: 'igraphs.roccurve',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'Sensitivity against 1 - specificity for every cut of a score, one curve per score or group, with the area under the curve (AUC, 95% DeLong interval) and the best cut by the Youden index.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
