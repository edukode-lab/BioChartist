// Ready-made looks ("themes") shown as cards on the Themes page. Each one is a
// partial style over DEFAULT_STYLE; names and one-line descriptions are in i18n
// as preset.<id> and preset.<id>.d, group titles as themeg.<group>. Nothing
// here touches titles or data.

const INTER = 'Inter, sans-serif'
const ARIAL = 'Arial, Helvetica, sans-serif'
const HELV = '"Helvetica Neue", Helvetica, sans-serif'
const GEORGIA = 'Georgia, serif'
const TIMES = '"Times New Roman", Times, serif'

export const PRESET_GROUPS = ['modern', 'academic', 'output']

// the modern axes: only the base line, no tick marks, light values, faint horizontal grid
const CLEAN_AXES = { axisLines: 'x', axisTicks: false, axisTextColor: '#6b7280', axisColor: '#cbd2da', axisGrid: 'y', gridColor: '#e7eaef' }
// journal figures: thin black axes with tick marks, no grid
const JOURNAL_AXES = { axisLines: 'all', axisTicks: true, axisColor: '#000000', axisWidth: 1, textColor: '#000000', axisGrid: 'none' }

export const STYLE_PRESETS = [
  // ── modern
  {
    id: 'soft',
    group: 'modern',
    style: {
      ...CLEAN_AXES, palette: 'indigo', fontFamily: INTER, textColor: '#111827', fillOpacity: 20, shapeStroke: 1.75, shapeStrokeMatch: true,
      barRadius: 6, barCorners: 'end', padding: 18, titleSize: 24,
    },
  },
  {
    id: 'modern',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'vivid', fontFamily: INTER, textColor: '#111827', barRadius: 5, barCorners: 'end', padding: 18, titleSize: 24 },
  },
  {
    id: 'pastel',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'pastel', fontFamily: INTER, background: '#fffaf5', textColor: '#4b5563', gridColor: '#f1e6da', axisColor: '#d9c9b8', barRadius: 9, barCorners: 'end', padding: 18, titleSize: 24 },
  },
  {
    id: 'macaron',
    group: 'modern',
    style: {
      ...CLEAN_AXES, palette: 'macaron', fontFamily: INTER, textColor: '#374151', fillOpacity: 70, shapeStroke: 1.25, shapeStrokeMatch: true,
      barRadius: 8, barCorners: 'end', padding: 18, titleSize: 24,
    },
  },
  // like a Tableau worksheet: light horizontal grid, no heavy axis lines
  {
    id: 'tableau',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'tableau', fontFamily: HELV, textColor: '#3b3b3b', gridColor: '#e4e4e4', axisColor: '#bdbdbd', axisTextColor: '', padding: 12, titleSize: 20 },
  },
  {
    id: 'midnight',
    group: 'modern',
    style: {
      ...CLEAN_AXES, palette: 'neon', fontFamily: INTER, background: '#0f172a', textColor: '#e2e8f0', gridColor: '#25314a', axisColor: '#475569', axisTextColor: '#94a3b8',
      shapeStrokeColor: '#0f172a', barRadius: 5, barCorners: 'end', padding: 18, titleSize: 24,
    },
  },
  {
    id: 'vibrant',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'sunset', fontFamily: INTER, textColor: '#111827', gridColor: '#f0f0f3', axisColor: '#9ca3af', barRadius: 10, barCorners: 'end', fontScale: 105, padding: 20, titleSize: 30 },
  },
  {
    id: 'ocean',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'ocean', fontFamily: INTER, background: '#f3fafc', textColor: '#0b3b4a', gridColor: '#d6e8ee', axisColor: '#9cc3cf', axisTextColor: '#4b6f7a', barRadius: 3, barCorners: 'end', padding: 16, titleSize: 22 },
  },
  {
    id: 'earth',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'earth', fontFamily: GEORGIA, background: '#faf6ee', textColor: '#3d3226', gridColor: '#e8dfcc', axisColor: '#b9a98a', axisTextColor: '#7a6a55', barRadius: 2, padding: 16, titleSize: 24 },
  },
  {
    id: 'highlight',
    group: 'modern',
    style: { ...CLEAN_AXES, palette: 'focus', fontFamily: INTER, textColor: '#334155', axisColor: '#cbd5e1', barRadius: 4, barCorners: 'end', padding: 16, titleSize: 24 },
  },
  {
    id: 'corporate',
    group: 'modern',
    style: { palette: 'blues', fontFamily: ARIAL, background: '#f8fafc', textColor: '#1e3a5f', axisGrid: 'y', gridColor: '#dde5ef', axisColor: '#94a3b8', padding: 14, titleSize: 22 },
  },

  // ── academic and journals
  // the modern look with what journals ask for: colour-blind safe colours, soft fills that let the points show
  {
    id: 'sciModern',
    group: 'academic',
    style: {
      ...CLEAN_AXES, palette: 'okabe', fontFamily: ARIAL, textColor: '#111827', axisTextColor: '#4b5563', fillOpacity: 30, shapeStroke: 1.5, shapeStrokeMatch: true,
      barRadius: 3, barCorners: 'end', padding: 12, titleSize: 18,
    },
  },
  { id: 'nature', group: 'academic', style: { ...JOURNAL_AXES, palette: 'npg', fontFamily: ARIAL, fontScale: 95, padding: 8, titleSize: 16 } },
  { id: 'science', group: 'academic', style: { ...JOURNAL_AXES, palette: 'aaas', fontFamily: HELV, fontScale: 95, axisTicks: true, axisLines: 'all', padding: 8, titleSize: 16 } },
  {
    id: 'clinical',
    group: 'academic',
    style: { ...JOURNAL_AXES, palette: 'nejm', fontFamily: ARIAL, axisLines: 'x', axisGrid: 'y', gridColor: '#e6e6e6', textColor: '#222222', axisColor: '#555555', padding: 10, titleSize: 17 },
  },
  { id: 'thesis', group: 'academic', style: { ...JOURNAL_AXES, palette: 'okabe', fontFamily: ARIAL, padding: 10, titleSize: 18 } },
  { id: 'publication', group: 'academic', style: { ...JOURNAL_AXES, fontFamily: TIMES, palette: 'okabe', padding: 10 } },

  // ── presentation and print
  { id: 'presentation', group: 'output', style: { ...CLEAN_AXES, fontFamily: INTER, fontScale: 140, palette: 'tableau', titleSize: 30, padding: 20, barRadius: 4, barCorners: 'end' } },
  { id: 'print', group: 'output', style: { ...JOURNAL_AXES, fontFamily: ARIAL, palette: 'gray', patterns: true } },
]
