import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'species', name: 'Species / taxa', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'group', name: 'Curves (sites)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'count', name: 'Abundance (optional)', validTypes: ['number'], required: false },
  colorDimension,
]
