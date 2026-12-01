import icon from './rankabundance.svg'
import thumbnail from './rankabundance_thumb.svg'

// BioChartist: Whittaker rank-abundance (dominance-diversity) curves
export const metadata = {
  name: 'Rank-abundance curves',
  id: 'igraphs.rankabundance',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'Species ranked from the most to the least abundant, one curve per site (Whittaker plot). A steep curve means a few species dominate; a flat one, an even community. From the records: one row per individual, or a column with the abundance.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
