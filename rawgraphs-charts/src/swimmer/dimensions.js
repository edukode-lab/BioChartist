import { colorDimension } from '../statchart'

export const dimensions = [
  { id: 'subject', name: 'Subject (one bar each)', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'end', name: 'End of the bar (time)', validTypes: ['number'], required: true },
  { id: 'start', name: 'Start of the bar (optional, else 0)', validTypes: ['number'], required: false },
  { id: 'group', name: 'Groups (arm, treatment)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'eventTime', name: 'Time of an event', validTypes: ['number'], required: false },
  { id: 'eventKind', name: 'Kind of event', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'ongoing', name: 'Still ongoing (yes / no)', validTypes: ['number', 'date', 'string', 'boolean'], required: false },
  colorDimension,
]
