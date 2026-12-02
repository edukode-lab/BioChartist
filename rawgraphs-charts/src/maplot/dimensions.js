export const dimensions = [
  // either the measurements (feature, condition, measurement) or the results already computed
  // (average, effect, and optionally pvalue): metadata.requiredSets tells the app which ones to ask for
  { id: 'feature', name: 'Variable (gene, protein…)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'condition', name: 'Condition (two groups)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'measurement', name: 'Measurement', validTypes: ['number'], required: false },
  { id: 'average', name: 'Average level already computed (A)', validTypes: ['number'], required: false },
  { id: 'effect', name: 'Change already computed (M, log2)', validTypes: ['number'], required: false },
  { id: 'pvalue', name: 'P-value already computed (optional)', validTypes: ['number'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
]
