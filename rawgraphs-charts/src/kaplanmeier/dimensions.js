import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'duration', name: 'Time to the event', validTypes: ['number'], required: true },
  { id: 'event', name: 'Event (1) or censored (0)', validTypes: ['number', 'date', 'string', 'boolean'], required: false },
  { id: 'group', name: 'Groups (one curve each)', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
