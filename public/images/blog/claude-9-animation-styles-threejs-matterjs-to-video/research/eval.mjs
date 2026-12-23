// usage: node eval.mjs <baseUrl> <outDir> <name...>   (name = file stem without .html)
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { createHash } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
const [base, outDir, ...names] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
const sha = b => createHash('sha1').update(b).digest('hex').slice(0, 12)
function stats(buf) {
  const p = PNG.sync.read(buf); let s = 0, s2 = 0, n = 0
  for (let i = 0; i < p.data.length; i += 16) { const l = 0.299 * p.data[i] + 0.587 * p.data[i + 1] + 0.114 * p.data[i + 2]; s += l; s2 += l * l; n++ }
  const m = s / n; return { mean: m, std: Math.sqrt(Math.max(0, s2 / n - m * m)), png: p }
}
function diff(a, b) { let d = 0, n = 0; for (let i = 0; i < a.data.length; i += 16) { d += Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]); n++ } return d / n }
const results = []
for (const name of names) {
  const r = { name, errors: [] }
  const ctx = await browser.newContext({ viewport: { width: 540, height: 960 } })
  const page = await ctx.newPage()
  page.on('pageerror', e => r.errors.push('pageerror: ' + e.message.slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') r.errors.push('console: ' + m.text().slice(0, 200)) })
  try {
    await page.goto(`${base}/${name}.html`, { waitUntil: 'load', timeout: 30000 })
    const shots = []
    for (const ms of [1000, 1000, 1200]) { await page.waitForTimeout(ms); shots.push(await page.screenshot()) }
    writeFileSync(`${outDir}/${name}.png`, shots[1])
    const st = shots.map(stats)
    r.std = +st[1].std.toFixed(1); r.nonblank = st[1].std > 6
    r.motion = +Math.max(diff(st[0].png, st[1].png), diff(st[1].png, st[2].png)).toFixed(2); r.animated = r.motion > 0.3
    r.hasRenderAt = await page.evaluate(() => typeof window.renderAt === 'function')
    if (r.hasRenderAt) {
      const url = `${base}/${name}.html?capture=1`
      const prep = async () => { await page.goto(url, { waitUntil: 'load' }); await page.waitForFunction(() => window.ready === true && typeof window.renderAt === 'function', null, { timeout: 15000 }) }
      const call = t => page.evaluate(async t => { await window.renderAt(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }, t)
      await prep(); await call(2); const jump = sha(await page.screenshot())
      await prep(); for (let f = 0; f <= 60; f++) await call(f / 30); const seq = sha(await page.screenshot())
      await prep(); await call(2.9); await call(2); const back = sha(await page.screenshot())
      r.det = { jump, seq, back }; r.deterministic = jump === seq && seq === back
    } else r.deterministic = false
  } catch (e) { r.errors.push('harness: ' + e.message.slice(0, 200)) }
  r.ok = r.errors.filter(e => !/favicon/.test(e)).length === 0 && !!r.nonblank && !!r.animated
  console.log(JSON.stringify(r)); results.push(r)
  await ctx.close()
}
writeFileSync(`${outDir}/eval-${Date.now()}.json`, JSON.stringify(results, null, 1))
await browser.close()
