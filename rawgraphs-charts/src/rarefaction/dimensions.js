export const dimensions = [
  {
    id: 'sample',
    name: 'Sampling units',
    validTypes: ['number', 'date', 'string'],
    required: true,
  },

  {
    id: 'species',
    name: 'Species / taxa',
    validTypes: ['number', 'date', 'string'],
    required: true,
  },

  {
    id: 'group',
    name: 'Curves (sites)',
    validTypes: ['number', 'date', 'string'],
    required: false,
  },

  {
    id: 'count',
    name: 'Abundance (optional)',
    validTypes: ['number'],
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
