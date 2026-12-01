import icon from './clustermap.svg'
import thumbnail from './clustermap_thumb.svg'

// BioChartist: heat map with the rows and columns grouped by similarity and their dendrograms
export const metadata = {
  name: 'Heat map with dendrograms',
  id: 'igraphs.clustermap',
  thumbnail,
  icon,
  categories: ['correlations', 'hierarchies'],
  description:
    'A matrix of values (for instance species by sites) colored by value, with the rows and the columns reordered by hierarchical clustering and drawn with their dendrograms. Choose the distance and the linkage, and standardize the rows or the columns.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
