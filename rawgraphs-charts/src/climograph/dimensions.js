export const dimensions = [
  { id: 'month', name: 'Month or date', validTypes: ['number', 'string', 'date'], required: true },
  { id: 'temperature', name: 'Temperature (°C)', validTypes: ['number'], required: true },
  { id: 'precipitation', name: 'Precipitation (mm)', validTypes: ['number'], required: true },
  { id: 'group', name: 'Panels (optional)', validTypes: ['number', 'date', 'string'], required: false },
]
