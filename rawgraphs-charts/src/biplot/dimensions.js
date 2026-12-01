import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'variables', name: 'Variables (numbers)', validTypes: ['number'], required: true, multiple: true, minValues: 2 },
  { id: 'group', name: 'Groups', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
