import icon from './funnel.svg'
import thumbnail from './funnel_thumb.svg'

// BioChartist: funnel plot
export const metadata = {
  name: 'Funnel plot',
  id: 'igraphs.funnel',
  requiredSets: [
    ['estimate', 'lower', 'upper'],
    ['estimate', 'stderr'],
  ],
  thumbnail,
  icon,
  categories: ['distributions', 'correlations'],
  description:
    'The effect of each study of a meta-analysis against its standard error, with the pooled effect, its pseudo 95% limits and the Egger test of asymmetry (publication bias).',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
