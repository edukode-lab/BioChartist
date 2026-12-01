export const dimensions = [
  {
    id: 'x',
    name: 'X axis',
    validTypes: ['number'],
    required: true,
  },

  {
    id: 'y',
    name: 'Y axis',
    validTypes: ['number'],
    required: true,
  },

  {
    id: 'group',
    name: 'Groups (one line each)',
    validTypes: ['number', 'date', 'string'],
    required: false,
  },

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
