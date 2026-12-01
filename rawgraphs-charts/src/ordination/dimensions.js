export const dimensions = [
  { id: 'x', name: 'First axis', validTypes: ['number'], required: true },
  { id: 'y', name: 'Second axis', validTypes: ['number'], required: true },
  { id: 'group', name: 'Groups (one ellipse each)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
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
