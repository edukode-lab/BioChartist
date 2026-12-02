export const dimensions = [
  { id: 'dependent', name: 'Response (y)', validTypes: ['number'], required: true },
  { id: 'predictors', name: 'Predictors (x)', validTypes: ['number'], required: true, multiple: true },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
]
