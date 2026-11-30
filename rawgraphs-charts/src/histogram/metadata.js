import icon from './histogram.svg'
import thumbnail from './histogram_thumb.svg'

// BioChartist: how the values of a measurement are distributed, in bins
export const metadata = {
  name: 'Histogram',
  id: 'igraphs.histogram',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'The distribution of a measurement: values are grouped in intervals (bins) and each bar shows how many fall in it, or their proportion or density. Groups can be stacked or overlapped, with an optional density curve.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
