// opens a chart's example layout in the real app, sets option values by label, screenshots the figure and the Chart/Shapes pages
import { chromium } from 'playwright-core'
import { openChart } from './openchart.mjs'
const [name, tag, ...clicks] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1700, height: 1000 } })
p.on('pageerror', (e) => console.log('PAGEERR', e.message))
p.on('dialog', (d) => d.accept())
await openChart(p, name)
await p.getByText(/See example layout/).first().click()
await p.waitForTimeout(1500)
await p.getByText('Try this example').click()
await p.waitForTimeout(3500)
for (const c of clicks) {
  const [page, label, value] = c.split('|')
  await p.getByText(page, { exact: true }).first().click()
  await p.waitForTimeout(500)
  const row = p.locator('label, div').filter({ hasText: new RegExp('^' + label) }).last()
  if (value === 'toggle') await p.getByText(label, { exact: true }).first().locator('xpath=..').locator('input, [role=switch], span').last().click().catch(() => console.log('toggle fail', label))
  else await p.locator('select').filter({ has: p.locator(`option:text-is("${value}")`) }).first().selectOption({ label: value }).catch(() => console.log('select fail', label))
  await p.waitForTimeout(800)
}
await p.screenshot({ path: `uiopts_${tag}.png` })
await b.close()
