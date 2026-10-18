// opens the studio with the pasted table and the chart whose name is given; exports open(page)
import fs from 'fs'
export async function openChart(p, chartName, file = 'treat.tsv') {
  const csv = fs.readFileSync(file, 'utf8')
  await p.goto('http://127.0.0.1:3100/'); await p.waitForTimeout(2500)
  await p.evaluate((text) => {
    const dt = new DataTransfer(); dt.setData('text/plain', text)
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true }))
  }, csv)
  await p.waitForTimeout(1500)
  await p.getByRole('button', { name: /Use this data/ }).click(); await p.waitForTimeout(2500)
  await p.getByText(chartName, { exact: true }).first().click(); await p.waitForTimeout(3000)
}
