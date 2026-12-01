import icon from './volcano.svg'
import thumbnail from './volcano_thumb.svg'

// BioChartist: volcano plot of effect sizes against their p-values
export const metadata = {
  name: 'Volcano plot',
  id: 'igraphs.volcano',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'One point per feature (a gene, a species, a metabolite): the effect size (usually a log2 fold change) against -log10 of its p-value, colored by direction when it passes both thresholds, with the strongest ones labelled. For p-values you have already computed (corrected for multiple tests if needed).',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
