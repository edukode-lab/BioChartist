import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 120000 })
const cases = [
  ['Seasons sum', { bars: [['Genere']], size: [['Seasons'], ['sum']], color: [['Genere']] }],
  ['Episodes sum', { bars: [['Genere']], size: [['Episodes'], ['sum']], color: [['Genere']] }],
  ['IMDB mean', { bars: [['Genere']], size: [['IMDB_Rating'], ['mean']], color: [['Genere']] }],
  ['Year max', { bars: [['Genere']], size: [['Premiere_Year'], ['max']], color: [['Genere']] }],
  ['IMDB mean by Status', { bars: [['Status']], size: [['IMDB_Rating'], ['mean']], color: [['Status']] }],
  ['IMDB mean no same-scale', { bars: [['Genere']], size: [['IMDB_Rating'], ['mean']], color: [['Genere']] }, { useSameScale: false }],

  ['Episodes sum horizontal', { bars: [['Genere']], size: [['Episodes'], ['sum']], color: [['Genere']] }, { barsOrientation: 'horizontal' }],
]
for (const [name, spec, vo] of cases) {
  const r = await p.evaluate(([i, s, v]) => window.checkScale(i, s, v), ['rawgraphs.barchart', spec, vo])
  if (r.error) { console.log(name, 'ERROR', r.error); continue }
  const horizontal = vo && vo.barsOrientation === 'horizontal'
  // linear fit axis value -> position
  const [a, z] = [r.axis[0], r.axis[r.axis.length - 1]]
  const k = (z.pos - a.pos) / (z.v - a.v)
  const val = (pos) => a.v + (pos - a.pos) / k
  console.log('\n' + name, 'ticks', r.axis.map((t) => t.v).join(','))
  r.bars.slice(0, 12).forEach((x) => {
    const implied = horizontal ? val(x.x + x.w) - val(x.x) : val(x.top) - val(x.top + x.h)
    console.log('  ', x.id, 'drawn value =', implied.toFixed(2))
  })
  console.log('  data:', r.sample)
}
await b.close()
