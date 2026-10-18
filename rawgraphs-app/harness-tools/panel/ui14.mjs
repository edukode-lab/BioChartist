import { chromium } from 'playwright-core'
import { openChart } from './openchart.mjs'
const [name, ...pages] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1700, height: 1000 } })
p.on('pageerror', (e) => console.log('PAGEERR', e.message))
p.on('dialog', (d) => d.accept())
await openChart(p, name)
// load the chart's own example instead of the pasted table
await p.getByText(/See example layout/).first().click().catch(() => console.log('no example link'))
await p.waitForTimeout(1500)
await p.getByText('Try this example').click().catch(()=>console.log('no try'))
await p.waitForTimeout(3500)
const slug = name.replace(/\W+/g, '')
await p.screenshot({ path: `ui14_${slug}_full.png` })
for (const page of pages) {
  await p.getByText(page, { exact: true }).first().click().catch(() => console.log('no rail', page))
  await p.waitForTimeout(600)
  await p.screenshot({ path: `ui14_${slug}_${page}.png`, clip: { x: 1318, y: 56, width: 382, height: 944 } })
}
await b.close()
