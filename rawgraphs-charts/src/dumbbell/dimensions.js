import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'category', name: 'Categories', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'value', name: 'Value', validTypes: ['number'], required: true },
  { id: 'value2', name: 'Second value (draws a dumbbell)', validTypes: ['number'], required: false },
  colorDimension,
]
