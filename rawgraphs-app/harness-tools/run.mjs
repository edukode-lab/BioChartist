import { chromium } from 'playwright-core'
import fs from 'fs'
const only = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } })
p.on('pageerror', (e) => console.error('PAGEERR', e.message))
await p.goto('http://127.0.0.1:3100/harness.html')
await p.waitForFunction(() => window.harnessReady, null, { timeout: 120000 })
const ids = only.length ? only : await p.evaluate(() => window.chartIds)
const all = []
for (const id of ids) {
  const r = await p.evaluate((i) => window.runChart(i), id)
  all.push(r)
  console.log(JSON.stringify(r))
}
fs.writeFileSync('results.json', JSON.stringify(all, null, 1))
await b.close()
