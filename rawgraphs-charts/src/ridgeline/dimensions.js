export const dimensions = [
  { id: 'value', name: 'X Axis', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups (one ridge each)', validTypes: ['number', 'date', 'string'], required: true },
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
