import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'age', name: 'Age or size', validTypes: ['number', 'string'], required: true },
  { id: 'sex', name: 'Sex (two groups)', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'individuals', name: 'Individuals (optional)', validTypes: ['number'], required: false },
  { id: 'panel', name: 'Panels (optional)', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
