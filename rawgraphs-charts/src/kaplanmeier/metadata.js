import icon from './kaplanmeier.svg'
import thumbnail from './kaplanmeier_thumb.svg'

// BioChartist: survival curves estimated by Kaplan and Meier
export const metadata = {
  name: 'Kaplan-Meier curve',
  id: 'igraphs.kaplanmeier',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'The share still without the event over time, one curve per group, with its 95% interval, the censored times, the median, the number at risk and the log-rank test.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
