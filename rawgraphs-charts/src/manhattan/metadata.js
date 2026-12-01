import icon from './manhattan.svg'
import thumbnail from './manhattan_thumb.svg'

// BioChartist: Manhattan plot of an association study
export const metadata = {
  name: 'Manhattan plot',
  id: 'igraphs.manhattan',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'The p-value of every marker as -log10(p) along the chromosomes laid end to end, with the genome-wide and suggestive thresholds and the names of the strongest peaks. For association studies already computed elsewhere.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
