import icon from './ordination.svg'
import thumbnail from './ordination_thumb.svg'

// BioChartist: ordination plot (PCoA, NMDS, PCA scores) with confidence ellipses of the groups
export const metadata = {
  name: 'Ordination plot',
  id: 'igraphs.ordination',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'Samples placed by two axes of an ordination (PCoA, NMDS or PCA) you have already computed, with one confidence ellipse per group and an optional centroid. The two axes keep the same scale, so distances mean the same in both directions.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
