import icon from './rarefaction.svg'
import thumbnail from './rarefaction_thumb.svg'

// BioChartist: species accumulation (rarefaction and extrapolation) curves from records
export const metadata = {
  name: 'Rarefaction curves',
  id: 'igraphs.rarefaction',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'Species richness against sampling effort, computed from the records (one row per species found in each sampling unit). Solid line: rarefaction; dashed line: extrapolation; band: 95% confidence interval; label: sample coverage.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
