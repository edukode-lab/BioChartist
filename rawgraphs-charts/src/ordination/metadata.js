import icon from './ordination.svg'
import thumbnail from './ordination_thumb.svg'

// BioChartist: ordination plot (PCoA, NMDS, PCA scores) with confidence ellipses of the groups
export const metadata = {
  name: 'Ordination plot',
  id: 'igraphs.ordination',
  thumbnail,
  icon,
  categories: ['correlations'],
  // two ways to feed it: a table of abundances (the ordination is computed here), or two axes already computed
  requiredSets: [['abundances'], ['x', 'y']],
  description:
    'Samples placed by two axes of an ordination, with one confidence ellipse per group and an optional centroid. Give it a table of abundances (samples by species) and it computes the distances, the PCoA or NMDS, the PERMANOVA between groups and for each pair of groups, and PERMDISP (whether the groups differ in spread), or give it two axes you already have. The two axes keep the same scale, so distances mean the same in both directions.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
