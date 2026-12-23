import { chromium } from 'playwright'
import { createHash } from 'node:crypto'
const sha = b => createHash('sha1').update(b).digest('hex').slice(0, 12)
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const url of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } })
  await page.goto(url, { waitUntil: 'load' }); await page.waitForFunction(() => window.ready === true)
  const call = t => page.evaluate(async t => { await window.renderAt(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }, t)
  const hs = []; for (let i = 0; i < 5; i++) { await call(2); hs.push(sha(await page.screenshot())) }
  console.log(url.split('/').pop(), hs.join(' ')); await page.close()
}
await browser.close()
