import icon from './maplot.svg'
import thumbnail from './maplot_thumb.svg'

// BioChartist: MA plot of the change of every feature against its average level
export const metadata = {
  name: 'MA plot',
  id: 'igraphs.maplot',
  requiredSets: [
    ['feature', 'condition', 'measurement'],
    ['average', 'effect'],
  ],
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'One point per feature (a gene, a protein, a metabolite): its change between two groups (M, a log2 ratio) against its average level (A). It shows whether the change depends on the level, and which features go up or down. Computes M, A and the significance from the measurements of two groups, or takes results already computed.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
