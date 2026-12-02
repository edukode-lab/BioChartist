import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'subject', name: 'Subject (one bar each)', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'change', name: 'Change from baseline (%)', validTypes: ['number'], required: true },
  colorDimension,
]
