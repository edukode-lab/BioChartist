import { chromium } from 'playwright-core'
const { STYLE_PRESETS } = await import('file:///E:/Biotools_LGC/iGraphs/rawgraphs-app/src/igraphs/presets.js')
const th = (id) => STYLE_PRESETS.find((p) => p.id === id).style
const [id, tag, ...themes] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
p.on('pageerror', (e) => console.error('PAGEERR', e.message))
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 180000 })
await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' })
await p.evaluate(() => document.fonts.load('600 12px Inter'))
for (const t of themes) {
  const r = await p.evaluate(([i, s]) => window.debugDraw(i, {}, s), [id, { ...th(t), title: 'Título de prueba', subtitle: 'Subtítulo' }])
  if (r.error) console.log('ERROR', t, r.error)
  await p.locator('#host svg').first().screenshot({ path: `rev-${tag}-${t}.png` })
}
await b.close()
