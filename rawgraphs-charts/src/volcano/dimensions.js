export const dimensions = [
  // either the measurements (feature, condition, measurement) or the results already computed
  // (effect, pvalue): metadata.requiredSets tells the app which ones to ask for
  { id: 'feature', name: 'Variable (gene, protein…)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'condition', name: 'Condition (two groups)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'measurement', name: 'Measurement', validTypes: ['number'], required: false },
  { id: 'effect', name: 'Effect already computed (log2)', validTypes: ['number'], required: false },
  { id: 'pvalue', name: 'P-value already computed', validTypes: ['number'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
]
