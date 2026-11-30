import { chromium } from 'playwright-core'
const id = process.argv[2]
const probes = JSON.parse(process.argv[3])
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
p.on('pageerror', (e) => console.log('PAGEERR', e.message))
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 180000 })
for (const [name, vo, st] of probes) {
  const r = await p.evaluate(([i, v, s]) => window.debugDraw(i, v, s || {}), [id, vo, st])
  if (r.error) console.log('ERROR', name, r.error)
  await p.locator('#host svg').first().screenshot({ path: `${id.split('.').pop()}_${name}.png` })
}
await b.close()
