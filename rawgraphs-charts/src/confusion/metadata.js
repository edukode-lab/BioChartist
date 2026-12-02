import icon from './confusion.svg'
import thumbnail from './confusion_thumb.svg'

// BioChartist: confusion matrix of a classification
export const metadata = {
  name: 'Confusion matrix',
  id: 'igraphs.confusion',
  thumbnail,
  icon,
  categories: ['correlations'],
  description:
    'Real class against predicted class: how many records of each class were assigned to each class. Counts or shares, with the precision, recall and F1 of every class and the accuracy, balanced accuracy, Cohen kappa and macro F1 of the whole.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
