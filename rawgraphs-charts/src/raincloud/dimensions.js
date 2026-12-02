import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'value', name: 'Values (numbers)', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups (one cloud each)', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
