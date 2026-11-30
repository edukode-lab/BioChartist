import { chromium } from 'playwright-core'
const { STYLE_PRESETS } = await import('file:///E:/Biotools_LGC/iGraphs/rawgraphs-app/src/igraphs/presets.js')
const soft = STYLE_PRESETS.find((p) => p.id === 'soft').style
const jobs = [
  ['s-bar', 'rawgraphs.barchart', { width: 720, height: 440, barsOrientation: 'horizontal', sortBarsBy: 'totalDescending', padding: 9, showValues: true }, { title: 'Netflix original series', subtitle: 'Total by genre' }],
  ['s-line', 'rawgraphs.linechart', { width: 720, height: 440, strokeWidth: 2.5, labelsInSeriesColor: true }, { title: 'Music format revenues', subtitle: 'RIAA, millions USD' }],
  ['s-mean', 'igraphs.meanerror', { width: 720, height: 440, showPoints: true, capWidth: 0, pointsColored: true, barsWidth: 0.5 }, { title: 'Plant height by treatment', subtitle: 'Mean ± SD with individual replicates' }],
  ['s-box', 'rawgraphs.boxplot', { width: 720, height: 440, showPoints: true, barsWidth: 54, pointsColored: true }, { title: 'Distribution by group', subtitle: 'Median, IQR and 1.5 × IQR whiskers' }],
  ['s-tree', 'rawgraphs.treemap', {}, { title: 'Treemap' }],
  ['s-stack', 'rawgraphs.barchartstacked', { padding: 8 }, { title: 'Barras apiladas' }],
]
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
p.on('pageerror', (e) => console.error('PAGEERR', e.message))
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 180000 })
await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' })
await p.evaluate(() => document.fonts.load('600 12px Inter'))
for (const [name, id, vo, extra] of jobs) {
  const r = await p.evaluate(([i, v, s]) => window.debugDraw(i, v, s), [id, vo, { ...soft, ...extra }])
  if (r.error) console.log('ERROR', name, r.error)
  await p.locator('#host svg').first().screenshot({ path: name + '.png' })
}
await b.close()
