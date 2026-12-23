import { chromium } from 'playwright'
const url = process.argv[2]
const b = await chromium.launch(); const p = await b.newPage(); const errs = []
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto(url); await p.waitForTimeout(500)
const rows = await p.evaluate(() => {
  const out = []
  const base = { snap: true, pelvis: true, tilt: true, rise: 22, speed: 90 }
  const cases = [['naive', {}], ['ik', {}], ['ik', { snap: false }], ['ik', { pelvis: false }], ['ik', { tilt: false }], ['ik', { snap: false, pelvis: false, tilt: false }]]
  for (const terrain of ['stairs', 'slope', 'rough']) for (const [mode, off] of cases) {
    Object.assign(window.opt, base, { terrain }, off)
    const r = window.simulate(mode, 20)
    out.push({ terrain, mode, off: Object.keys(off).join('+') || '-', err: r.err, bad: r.badPct, n: r.samples })
  }
  Object.assign(window.opt, base, { terrain: 'stairs' })
  return out
})
console.log(JSON.stringify({ url, errors: errs, rows }))
await b.close()
