export const dimensions = [
  { id: 'label', name: 'Study / effect', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'estimate', name: 'Estimate', validTypes: ['number'], required: true },
  { id: 'lower', name: 'Lower limit of the interval', validTypes: ['number'], required: true },
  { id: 'upper', name: 'Upper limit of the interval', validTypes: ['number'], required: true },
  { id: 'weight', name: 'Weight (size of the square)', validTypes: ['number'], required: false },
  { id: 'group', name: 'Subgroups', validTypes: ['number', 'date', 'string'], required: false },
  {
    id: 'color',
    name: 'Color',
    operation: 'get',
    validTypes: ['number', 'string', 'date'],
    required: false,
    aggregation: true,
    aggregationDefault: {
      number: 'sum',
      string: 'csvDistinct',
      date: 'csvDistinct',
    },
  },
]
