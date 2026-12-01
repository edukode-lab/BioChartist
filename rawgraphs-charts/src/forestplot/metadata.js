import icon from './forestplot.svg'
import thumbnail from './forestplot_thumb.svg'

// BioChartist: forest plot of estimates with their confidence intervals, with an optional pooled effect
export const metadata = {
  name: 'Forest plot',
  id: 'igraphs.forestplot',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'One row per study or effect: the estimate as a square (sized by its weight) with its confidence interval, a line at the null value, and optionally the pooled effect as a diamond (fixed or random effects) with the heterogeneity (Q and I squared). For effects or ratios you have already estimated.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
