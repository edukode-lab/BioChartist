export const dimensions = [
  { id: 'outcome', name: 'Real class (two values)', validTypes: ['number', 'date', 'string', 'boolean'], required: true },
  { id: 'score', name: 'Scores (one curve each)', validTypes: ['number'], required: true, multiple: true },
  { id: 'group', name: 'Groups (one curve each)', validTypes: ['number', 'date', 'string'], required: false },
]
