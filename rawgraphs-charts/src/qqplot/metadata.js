import icon from './qqplot.svg'
import thumbnail from './qqplot_thumb.svg'

// BioChartist: normal quantile-quantile plot with a pointwise band
export const metadata = {
  name: 'Q-Q plot',
  id: 'igraphs.qqplot',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'The sorted values against the quantiles of a normal distribution, with a reference line, a 95% pointwise band and the Shapiro-Wilk test. Shows how the data depart from normality.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
