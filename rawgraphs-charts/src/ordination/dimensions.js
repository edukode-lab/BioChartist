export const dimensions = [
  { id: 'x', name: 'First axis', validTypes: ['number'], required: false },
  { id: 'y', name: 'Second axis', validTypes: ['number'], required: false },
  { id: 'abundances', name: 'Abundances', validTypes: ['number'], required: false, multiple: true, minValues: 2 },
  { id: 'group', name: 'Groups (one ellipse each)', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'label', name: 'Point labels', validTypes: ['number', 'date', 'string'], required: false },
  { id: 'arrows', name: 'Variables to draw as arrows', validTypes: ['number'], required: false, multiple: true },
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
