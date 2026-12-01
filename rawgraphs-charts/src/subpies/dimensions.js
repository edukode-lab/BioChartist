import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'group', name: 'Groups (main pie)', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'subgroup', name: 'Subgroups (one pie per group)', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'size', name: 'Size (optional)', validTypes: ['number'], required: false },
  colorDimension,
]
