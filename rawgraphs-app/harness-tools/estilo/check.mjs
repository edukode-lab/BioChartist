import { chromium } from 'playwright-core'
const { STYLE_PRESETS } = await import('file:///E:/Biotools_LGC/iGraphs/rawgraphs-app/src/igraphs/presets.js')
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
p.on('pageerror', (e) => console.error('PAGEERR', e.message))
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 180000 })
const ids = ['rawgraphs.boxplot', 'rawgraphs.barchart', 'rawgraphs.linechart', 'rawgraphs.bubblechart', 'rawgraphs.piechart', 'rawgraphs.sankeydiagram', 'rawgraphs.barchartstacked', 'rawgraphs.barchartmultiset', 'igraphs.meanerror']
let bad = 0
for (const id of ids) for (const th of [null, ...STYLE_PRESETS]) {
  const r = await p.evaluate(([i, s]) => window.debugDraw(i, {}, s), [id, th ? th.style : {}])
  if (r.error || !r.svg) { bad++; console.log('ERROR', id, th && th.id, r.error) }
}
console.log('checked', ids.length * (STYLE_PRESETS.length + 1), 'errors', bad)
const st = STYLE_PRESETS.find((x) => x.id === 'modern').style
await p.evaluate(([s]) => window.debugDraw('rawgraphs.barchartstacked', { padding: 8 }, s), [st])
await p.locator('#host svg').first().screenshot({ path: 'r-stacked.png' })
await b.close()
