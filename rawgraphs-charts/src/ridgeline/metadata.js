import icon from './ridgeline.svg'
import thumbnail from './ridgeline_thumb.svg'

// BioChartist: ridgeline plot, the density of a variable for each group stacked in rows
export const metadata = {
  name: 'Ridgeline plot',
  id: 'igraphs.ridgeline',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'The distribution of a number for each group as overlapping density curves stacked in rows, which makes it easy to compare many groups. The curve is a Gaussian kernel density estimate.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
