import icon from './raincloud.svg'
import thumbnail from './raincloud_thumb.svg'

// BioChartist: raincloud plot (density, box and every observation of each group)
export const metadata = {
  name: 'Raincloud plot',
  id: 'igraphs.raincloud',
  thumbnail,
  icon,
  categories: ['distributions'],
  description:
    'Three views of the same measurements for every group: the density (the cloud), the box with the median and quartiles, and every observation as a dot (the rain). It shows the shape of the distribution without hiding how many records there are.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: '',
}
