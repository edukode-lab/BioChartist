import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'actual', name: 'Real class', validTypes: ['number', 'date', 'string', 'boolean'], required: true },
  { id: 'predicted', name: 'Predicted class', validTypes: ['number', 'date', 'string', 'boolean'], required: true },
  { id: 'size', name: 'Records (optional)', validTypes: ['number'], required: false },
  colorDimension,
]
