import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'partA', name: 'First part (top)', validTypes: ['number'], required: true },
  { id: 'partB', name: 'Second part (left)', validTypes: ['number'], required: true },
  { id: 'partC', name: 'Third part (right)', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
