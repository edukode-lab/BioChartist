import icon from './dumbbell.svg'
import thumbnail from './dumbbell_thumb.svg'

// BioChartist: lollipop chart (one value per category) and dumbbell chart (two values joined)
export const metadata = {
  name: 'Lollipop and dumbbell chart',
  id: 'igraphs.dumbbell',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'One row per category with a dot at its value: a lollipop chart when there is one value, a dumbbell chart when there are two (before and after, two methods, two years), joined by a line so the change of each category reads at a glance. The categories can be sorted by value, by change or by name.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
