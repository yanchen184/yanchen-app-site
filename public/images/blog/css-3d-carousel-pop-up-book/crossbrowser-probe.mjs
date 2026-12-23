// Cross-engine test of the owl-pussycat carousel book.
// 1) top-down orthographic probe: markers at every layer corner and leaf edge, read engine-computed positions
// 2) screenshots of scene 2 in each engine
import { chromium, firefox, webkit } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
const URL = 'https://html.yanchen.app/owl-pussycat-popup/'
mkdirSync('out', { recursive: true })
const results = {}
for (const bt of [chromium, firefox, webkit]) {
  const b = await bt.launch()
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  p.on('pageerror', e => errors.push(String(e)))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto(URL + '?open=1&scene=1', { waitUntil: 'load' })
  await p.waitForTimeout(3500)
  await p.screenshot({ path: `out/scene2-${bt.name()}.png` })
  // rAF rate while auto-rendering for 2s (headless, indicative only)
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(n / 2) }; requestAnimationFrame(f) }))
  // geometry probe
  const geo = await p.evaluate(() => {
    st.tilt = 0; st.spin = 0; st.target = null; st.lastInput = performance.now() + 1e9
    document.getElementById('stage').style.perspective = 'none'
    render()
    const book = document.getElementById('book')
    book.style.transform = 'rotateX(-90deg)'   // look straight down the spine, orthographic
    const mk = (parent, x, y) => { const m = document.createElement('i'); m.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0`; parent.appendChild(m); return m }
    const spine = mk(book, 0, 0)
    const out = { layers: [], leaves: [] }
    const pos = m => { const r = m.getBoundingClientRect(); return [r.left, r.top] }
    const s0 = pos(spine)
    const polar = m => { const [x, y] = pos(m); const dx = x - s0[0], dy = y - s0[1]; return { r: Math.hypot(dx, dy), a: Math.atan2(dy, dx) * 180 / Math.PI } }
    document.querySelectorAll('.leaf').forEach((lf, i) => { const m = mk(lf, 250, 165); out.leaves.push({ i, ...polar(m) }) })
    document.querySelectorAll('.bay').forEach((bay, i) => {
      ;[...bay.querySelectorAll('.layer')].forEach((ly, j) => {
        const w = ly.offsetWidth, h = ly.offsetHeight
        const c = [mk(ly, 0, h), mk(ly, w, h)].map(polar)   // bottom edge corners (top edge is the same in plan view)
        out.layers.push({ bay: i, layer: j, w, corners: c })
      })
    })
    return out
  })
  // scale: leaf radius in screen px vs 250 css px
  const scale = geo.leaves[0].r / 250
  const norm = a => ((a % 360) + 540) % 360 - 180
  const rows = geo.layers.map(L => {
    const leafA = geo.leaves[L.bay].a, leafB = geo.leaves[(L.bay + 1) % 6].a
    const bis = leafA + norm(leafB - leafA) / 2
    const off = L.corners.map(c => Math.abs(norm(c.a - bis)))
    return { bay: L.bay, layer: L.layer, maxOffDeg: Math.max(...off), maxRadiusPx: Math.max(...L.corners.map(c => c.r)) / scale }
  })
  const leafGap = geo.leaves.map((l, i) => norm(geo.leaves[(i + 1) % 6].a - l.a))
  results[bt.name()] = { version: b.version(), errors: errors.length, fps, leafGap, rows }
  console.log(bt.name(), b.version(), 'errors', errors.length, 'rAF/s', fps, 'leafGap', leafGap.map(x => x.toFixed(2)).join(','))
  for (const j of [0, 1, 2]) {
    const r = rows.filter(x => x.layer === j)
    console.log(`  layer${j} maxOff ${Math.max(...r.map(x => x.maxOffDeg)).toFixed(3)}° (limit 30)  maxRadius ${Math.max(...r.map(x => x.maxRadiusPx)).toFixed(2)}px (leaf 250)`)
  }
  await b.close()
}
writeFileSync('out/owl-crossbrowser.json', JSON.stringify(results, null, 2))
