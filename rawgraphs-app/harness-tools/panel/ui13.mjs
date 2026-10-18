import { chromium } from 'playwright-core'
import { openChart } from './openchart.mjs'
const [name, ...pages] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1700, height: 1000 } })
p.on('pageerror', (e) => console.log('PAGEERR', e.message))
await openChart(p, name)
const slug = name.replace(/\W+/g, '')
await p.screenshot({ path: `ui13_${slug}_full.png` })
for (const page of pages) {
  await p.getByText(page, { exact: true }).first().click().catch(() => console.log('no rail', page))
  await p.waitForTimeout(600)
  await p.screenshot({ path: `ui13_${slug}_${page}.png`, clip: { x: 1318, y: 56, width: 382, height: 944 } })
}
await b.close()
