import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'value', name: 'Value', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups (one set of points each)', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
