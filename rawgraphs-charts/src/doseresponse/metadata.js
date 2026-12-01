import icon from './doseresponse.svg'
import thumbnail from './doseresponse_thumb.svg'

// BioChartist: four parameter logistic fit of dose-response data
export const metadata = {
  name: 'Dose-response curve',
  id: 'igraphs.doseresponse',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'The response against the dose on a logarithmic axis, with a four parameter logistic curve per group and its midpoint (EC50) with a 95% interval, the slope and R squared.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
