import { chromium } from 'playwright-core'
import fs from 'fs'
const text = fs.readFileSync('treat.tsv', 'utf8')
export async function openBox() {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true })
  const p = await b.newPage({ viewport: { width: 1500, height: 1100 } })
  p.on('pageerror', (e) => console.error('PAGEERR', e.message))
  await p.goto('http://127.0.0.1:3100/')
  await p.waitForTimeout(3000)
  await p.getByRole('button', { name: 'ES', exact: true }).click()
  await p.evaluate((t) => {
    const dt = new DataTransfer(); dt.setData('text/plain', t)
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true }))
  }, text)
  await p.waitForTimeout(1500)
  await p.getByRole('button', { name: 'Usar estos datos', exact: false }).click()
  await p.waitForTimeout(2500)
  await p.locator('text=Diagrama de caja').first().click()
  await p.waitForTimeout(3000)
  const tab = async (n) => { await p.locator('nav button', { hasText: n }).first().click(); await p.waitForTimeout(700) }
  await p.locator('select', { has: p.locator('option', { hasText: 'height_cm' }) }).first().selectOption({ label: 'height_cm · Número' })
  await p.waitForTimeout(1500)
  return { b, p, tab }
}
if (process.argv[1].endsWith('boxflow.mjs')) {
  const { b, p, tab } = await openBox()
  await tab('Formas')
  console.log(await p.evaluate(() => { const l = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.trim() === 'Ancho de las cajas'); return l.parentElement.parentElement.outerHTML.slice(0, 600) }))
  await b.close()
}
