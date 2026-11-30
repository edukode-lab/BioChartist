import { chromium } from 'playwright-core'
// usage: node shot.mjs id out.png '{vo}' '{style}'
const [id, out, vo, style, spec] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 120000 })
// debugDraw leaves the figure in #host
const r = await p.evaluate(([i, v, s, sp]) => window.debugDraw(i, JSON.parse(v || '{}'), JSON.parse(s || '{}'), sp ? JSON.parse(sp) : undefined), [id, vo, style, spec])
if (r.error) console.log('ERROR', r.error)
await p.locator('#host svg').first().screenshot({ path: out })
await b.close()
