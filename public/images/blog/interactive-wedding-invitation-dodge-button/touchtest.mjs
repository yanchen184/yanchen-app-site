// Touch test of https://html.yanchen.app/wedding-entry-visa/ on 5 emulated devices.
// Usage: node touchtest.mjs [url] > touch-result.json
import { chromium, webkit, devices } from 'playwright'
import { mkdirSync } from 'node:fs'

const URL = process.argv[2] || 'https://html.yanchen.app/wedding-entry-visa/'
const DEVICES = ['iPhone SE', 'iPhone 15 Pro', 'Pixel 7', 'Galaxy S24', 'iPad Mini']
const TAPS = 40
mkdirSync('out-touch', { recursive: true })

const rectOf = (page, sel) => page.$eval(sel, el => {
  const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }
})
const center = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 })
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

const results = { url: URL, queried: new Date().toISOString().slice(0, 10), taps: TAPS, devices: [] }
for (const name of DEVICES) {
  const d = devices[name]
  const bt = d.defaultBrowserType === 'webkit' ? webkit : chromium
  const browser = await bt.launch()
  const ctx = await browser.newContext({ ...d })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(URL, { waitUntil: 'load' })
  await page.waitForSelector('.arena .no')
  await page.waitForTimeout(600)
  // latency probe: time from pointerdown to first transform change on the button
  await page.evaluate(() => {
    window.__lat = []
    const no = document.querySelector('.arena .no')
    let t0 = 0, last = no.style.transform
    no.addEventListener('pointerdown', () => { t0 = performance.now(); last = no.style.transform }, true)
    new MutationObserver(() => {
      if (t0 && no.style.transform !== last) { window.__lat.push(performance.now() - t0); t0 = 0 }
    }).observe(no, { attributes: true, attributeFilter: ['style'] })
  })
  const arena = await rectOf(page, '.arena')
  const yes = await rectOf(page, '.arena .yes')
  const no0 = await rectOf(page, '.arena .no')
  const taps = []
  let declineAt = null, navigated = false
  for (let i = 0; i < TAPS; i++) {
    const before = await rectOf(page, '.arena .no')
    await page.touchscreen.tap(center(before).x, center(before).y)
    await page.waitForTimeout(450)
    if (!(await page.$('.arena .no'))) { navigated = true; break }
    const after = await rectOf(page, '.arena .no')
    const moved = Math.hypot(after.x - before.x, after.y - before.y)
    const inside = after.x >= arena.x - 0.5 && after.y >= arena.y - 0.5 &&
      after.x + after.w <= arena.x + arena.w + 0.5 && after.y + after.h <= arena.y + arena.h + 0.5
    const yc = center(yes)
    const coversYesCenter = await page.evaluate(([x, y]) =>
      document.elementFromPoint(x, y)?.classList.contains('no') ?? false, [yc.x, yc.y])
    if (declineAt === null && await page.$('#decline')) declineAt = i + 1
    taps.push({ moved: +moved.toFixed(1), inside, overlapYes: overlap(after, yes), coversYesCenter })
  }
  const lat = await page.evaluate(() => window.__lat)
  // tap "yes" while it is covered: find a state where the yes center is covered, tap it, see what happens
  let coveredTap = null
  for (let i = 0; i < 60 && !coveredTap; i++) {
    const yc = center(yes)
    const covered = await page.evaluate(([x, y]) =>
      document.elementFromPoint(x, y)?.classList.contains('no') ?? false, [yc.x, yc.y])
    if (covered) {
      await page.touchscreen.tap(yc.x, yc.y)
      await page.waitForTimeout(450)
      const wentToQuestion = !(await page.$('.arena .no'))
      coveredTap = { found: true, wentToQuestion }
      break
    }
    const r = await rectOf(page, '.arena .no')
    await page.touchscreen.tap(center(r).x, center(r).y)
    await page.waitForTimeout(260)
  }
  await page.screenshot({ path: `out-touch/${name.replace(/\s+/g, '-')}.png` })
  // yes still works by touch when not covered
  let yesWorks = null
  for (let i = 0; i < 20; i++) {
    const yc = center(yes)
    const covered = await page.evaluate(([x, y]) =>
      document.elementFromPoint(x, y)?.classList.contains('no') ?? false, [yc.x, yc.y])
    if (!covered) {
      await page.touchscreen.tap(yc.x, yc.y)
      await page.waitForTimeout(500)
      yesWorks = !(await page.$('.arena .no'))
      break
    }
    await page.waitForTimeout(300)
    const r = await rectOf(page, '.arena .no')
    await page.touchscreen.tap(center(r).x, center(r).y)
    await page.waitForTimeout(300)
  }
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  const n = taps.length
  results.devices.push({
    device: name, engine: bt.name(), viewport: d.viewport, dpr: d.deviceScaleFactor,
    arena: { w: arena.w, h: arena.h }, yesBtn: { w: yes.w, h: yes.h }, noBtn: { w: no0.w, h: no0.h },
    tapsDone: n, dodged: taps.filter(t => t.moved > 5).length,
    movedMin: Math.min(...taps.map(t => t.moved)), movedMax: Math.max(...taps.map(t => t.moved)),
    allInside: taps.every(t => t.inside), declineAt, navigatedByNoTap: navigated,
    overlapYesPct: +(100 * taps.filter(t => t.overlapYes).length / n).toFixed(1),
    coversYesCenterPct: +(100 * taps.filter(t => t.coversYesCenter).length / n).toFixed(1),
    latencyMs: lat.length ? { n: lat.length, median: +lat.sort((a, b) => a - b)[lat.length >> 1].toFixed(1), max: +Math.max(...lat).toFixed(1) } : null,
    coveredTap, yesWorks, overflowX, errors: errors.length,
  })
  await browser.close()
}
console.log(JSON.stringify(results, null, 1))
