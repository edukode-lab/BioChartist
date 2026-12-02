import icon from './waterfall.svg'
import thumbnail from './waterfall_thumb.svg'

// BioChartist: waterfall plot of the change of each subject from its baseline
export const metadata = {
  name: 'Waterfall plot',
  id: 'igraphs.waterfall',
  thumbnail,
  icon,
  categories: ['distributions', 'proportions'],
  description:
    'One bar per subject with its change from baseline (for example the best change in tumour size), sorted from the largest increase to the largest decrease. Lines at +20 % and -30 % and the bars coloured by the RECIST response they mean (progression, stable, partial or complete response), or by a variable of your own.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
