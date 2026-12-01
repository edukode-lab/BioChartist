export const dimensions = [
  { id: 'direction', name: 'Direction / hour / month', validTypes: ['number', 'string', 'date'], required: true },
  { id: 'magnitude', name: 'Magnitude (optional)', validTypes: ['number'], required: false },
  { id: 'group', name: 'Panels (optional)', validTypes: ['number', 'date', 'string'], required: false },
]
