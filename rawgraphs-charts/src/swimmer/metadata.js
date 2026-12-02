import icon from './swimmer.svg'
import thumbnail from './swimmer_thumb.svg'

// BioChartist: swimmer plot, the time of each subject on study with its events
export const metadata = {
  name: 'Swimmer plot',
  id: 'igraphs.swimmer',
  thumbnail,
  icon,
  categories: ['time series', 'distributions'],
  description:
    'One horizontal bar per subject for its time on study or on treatment, sorted by length and coloured by group, with a mark for each event (response, progression, dose change) and an arrow for those still going on.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
