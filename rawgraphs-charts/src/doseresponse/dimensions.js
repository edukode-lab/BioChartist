import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'dose', name: 'Dose or concentration', validTypes: ['number'], required: true },
  { id: 'response', name: 'Response', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups (one curve each)', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
