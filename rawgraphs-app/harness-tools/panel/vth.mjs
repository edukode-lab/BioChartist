import { chromium } from 'playwright-core'
const { STYLE_PRESETS } = await import('file:///E:/Biotools_LGC/iGraphs/rawgraphs-app/src/igraphs/presets.js')
const th = (id) => STYLE_PRESETS.find((p) => p.id === id).style
console.log(STYLE_PRESETS.map(p=>p.id).join(' '))
const [id, theme, vo] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 180000 })
const r = await p.evaluate(([i, v, s]) => window.debugDraw(i, JSON.parse(v), s), [id, vo || '{}', th(theme)])
if (r.error) console.log('ERROR', r.error)
await p.locator('#host svg').first().screenshot({ path: `th_${id.split('.').pop()}_${theme}.png` })
await b.close()
