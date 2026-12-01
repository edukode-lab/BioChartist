export const dimensions = [
  { id: 'chromosome', name: 'Chromosome', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'position', name: 'Position', validTypes: ['number'], required: true },
  { id: 'pvalue', name: 'P-value', validTypes: ['number'], required: true },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
]
