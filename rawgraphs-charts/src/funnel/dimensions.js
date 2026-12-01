import { colorDimension } from '../statchart'

export const dimensions = [
  // each study: its estimate with the interval, or with the standard error (metadata.requiredSets)
  { id: 'estimate', name: 'Estimate', validTypes: ['number'], required: false },
  { id: 'lower', name: 'Lower limit of the interval', validTypes: ['number'], required: false },
  { id: 'upper', name: 'Upper limit of the interval', validTypes: ['number'], required: false },
  { id: 'stderr', name: 'Standard error', validTypes: ['number'], required: false },
  { id: 'label', name: 'Study / effect', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'group', name: 'Groups', validTypes: ['number', 'date', 'string'], required: false },
  colorDimension,
]
