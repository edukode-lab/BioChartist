import icon from './volcano.svg'
import thumbnail from './volcano_thumb.svg'

// BioChartist: volcano plot of effect sizes against their p-values
export const metadata = {
  name: 'Volcano plot',
  id: 'igraphs.volcano',
  requiredSets: [
    ['feature', 'condition', 'measurement'],
    ['effect', 'pvalue'],
  ],
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'One point per feature (a gene, a species, a metabolite): the effect size (usually a log2 fold change) against -log10 of its p-value, colored by direction when it passes both thresholds, with the strongest ones labelled. Computes both from the measurements of two groups (Welch or Mann-Whitney, corrected for multiple tests), or takes results already computed.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
