export const dimensions = [
  {
    id: 'set',
    name: 'Sets',
    validTypes: ['number', 'date', 'string'],
    required: true,
  },

  {
    id: 'element',
    name: 'Elements',
    validTypes: ['number', 'date', 'string'],
    required: true,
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
