export const dimensions = [
  { id: 'rows', name: 'Rows', validTypes: ['number', 'date', 'string'], required: true },
  { id: 'columns', name: 'Columns', validTypes: ['number', 'date', 'string'], required: true },
  {
    id: 'color',
    name: 'Value (color)',
    validTypes: ['number'],
    required: true,
    aggregation: true,
    aggregationDefault: 'sum',
  },
]
