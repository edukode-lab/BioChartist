// Ready-made looks ("themes") shown as cards on the Themes page. Each one is a
// partial style over DEFAULT_STYLE; names and one-line descriptions are in i18n
// as preset.<id> and preset.<id>.d. Nothing here touches titles or data.

const INTER = 'Inter, sans-serif'
const ARIAL = 'Arial, Helvetica, sans-serif'
const HELV = '"Helvetica Neue", Helvetica, sans-serif'
const GEORGIA = 'Georgia, serif'
const TIMES = '"Times New Roman", Times, serif'

export const STYLE_PRESETS = [
  // like a Tableau worksheet: light horizontal grid, no heavy axis lines
  {
    id: 'tableau',
    style: { palette: 'tableau', fontFamily: HELV, textColor: '#3b3b3b', axisGrid: 'y', gridColor: '#e4e4e4', axisColor: '#bdbdbd', padding: 12, titleSize: 20 },
  },
  {
    id: 'modern',
    style: { palette: 'vivid', fontFamily: INTER, textColor: '#1e293b', axisGrid: 'y', gridColor: '#eceff4', axisColor: '#cbd5e1', barRadius: 6, padding: 18, titleSize: 24 },
  },
  {
    id: 'midnight',
    style: {
      palette: 'neon', fontFamily: INTER, background: '#0f172a', textColor: '#e2e8f0', axisGrid: 'y', gridColor: '#25314a', axisColor: '#475569',
      shapeStrokeColor: '#0f172a', barRadius: 5, padding: 18, titleSize: 24,
    },
  },
  {
    id: 'vibrant',
    style: { palette: 'sunset', fontFamily: INTER, textColor: '#111827', axisGrid: 'y', gridColor: '#f0f0f3', axisColor: '#9ca3af', barRadius: 10, fontScale: 105, padding: 20, titleSize: 30 },
  },
  {
    id: 'pastel',
    style: { palette: 'pastel', fontFamily: INTER, background: '#fffaf5', textColor: '#4b5563', axisGrid: 'y', gridColor: '#f1e6da', axisColor: '#d9c9b8', barRadius: 9, padding: 18, titleSize: 24 },
  },
  {
    id: 'ocean',
    style: { palette: 'ocean', fontFamily: INTER, background: '#f3fafc', textColor: '#0b3b4a', axisGrid: 'y', gridColor: '#d6e8ee', axisColor: '#9cc3cf', barRadius: 3, padding: 16, titleSize: 22 },
  },
  {
    id: 'earth',
    style: { palette: 'earth', fontFamily: GEORGIA, background: '#faf6ee', textColor: '#3d3226', axisGrid: 'y', gridColor: '#e8dfcc', axisColor: '#b9a98a', barRadius: 2, padding: 16, titleSize: 24 },
  },
  {
    id: 'highlight',
    style: { palette: 'focus', fontFamily: INTER, textColor: '#334155', axisGrid: 'y', gridColor: '#eef1f5', axisColor: '#cbd5e1', barRadius: 4, padding: 16, titleSize: 24 },
  },
  {
    id: 'corporate',
    style: { palette: 'blues', fontFamily: ARIAL, background: '#f8fafc', textColor: '#1e3a5f', axisGrid: 'y', gridColor: '#dde5ef', axisColor: '#94a3b8', padding: 14, titleSize: 22 },
  },
  { id: 'publication', style: { fontFamily: TIMES, fontScale: 100, palette: 'okabe', textColor: '#000000', padding: 10 } },
  { id: 'presentation', style: { fontFamily: INTER, fontScale: 140, palette: 'tableau', titleSize: 30, padding: 20, barRadius: 4 } },
  { id: 'print', style: { fontFamily: ARIAL, palette: 'gray', textColor: '#000000' } },
]
