import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'methodA', name: 'First method (A)', validTypes: ['number'], required: true },
  { id: 'methodB', name: 'Second method (B)', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
