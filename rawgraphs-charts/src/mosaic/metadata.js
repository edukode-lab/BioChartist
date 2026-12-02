import icon from './mosaic.svg'
import thumbnail from './mosaic_thumb.svg'

// BioChartist: mosaic plot of a contingency table, with the chi-squared test
export const metadata = {
  name: 'Mosaic plot (chi-squared)',
  id: 'igraphs.mosaic',
  thumbnail,
  icon,
  categories: ['correlations', 'proportions'],
  description:
    "Two categorical variables as a mosaic: each column is as wide as its share of the records and is split by the other variable, so that unequal splits show that the two are related. The chi-squared test of independence, Cramér's V, Fisher's exact test for 2 x 2 tables and cells shaded by their Pearson residual.",
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
