import { chromium } from 'playwright'
import { createHash } from 'node:crypto'
const [base, ...names] = process.argv.slice(2)
const sha = b => createHash('sha1').update(b).digest('hex').slice(0, 12)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const n of names) {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } })
  const prep = async () => { await page.goto(`${base}/${n}.html?capture=1`, { waitUntil: 'load' }); await page.waitForFunction(() => window.ready === true, null, { timeout: 15000 }) }
  const call = t => page.evaluate(async t => { await window.renderAt(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }, t)
  await prep(); await call(2); const j1 = sha(await page.screenshot()); await call(2); const j2 = sha(await page.screenshot())
  await prep(); await call(0); await call(2); const z2 = sha(await page.screenshot())
  await prep(); await page.waitForTimeout(1500); await call(2); const w2 = sha(await page.screenshot())
  console.log(JSON.stringify({ n, jump1: j1, jump2: j2, zeroThen2: z2, wait1500Then2: w2 }))
  await page.close()
}
await browser.close()
