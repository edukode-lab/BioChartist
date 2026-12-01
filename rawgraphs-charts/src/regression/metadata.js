import icon from './regression.svg'
import thumbnail from './regression_thumb.svg'

// BioChartist: scatter plot with a least squares line and its 95% interval
export const metadata = {
  name: 'Scatter with regression',
  id: 'igraphs.regression',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'Two numeric variables as points, with the least squares line, the 95% confidence interval of the line (or the prediction interval) as a band, and the equation, R², p value and n written under the plot. One line per group when a group is chosen.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
