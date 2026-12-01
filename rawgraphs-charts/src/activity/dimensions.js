import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'time', name: 'Time of day', validTypes: ['string', 'date', 'number'], required: true },
  { id: 'group', name: 'Species / groups', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
