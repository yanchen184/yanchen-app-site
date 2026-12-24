// 截圖標註：標籤會避開頁面文字、其他標註對象與其他標籤。
// 用法（瀏覽器內執行）：annotateSafe([{ sel: '#q', label: '搜尋框' }, ...]) → 回傳每個標註的狀態
(() => {
  const COLORS = ['#d92d20', '#1d4ed8', '#15803d', '#b45309', '#7c3aed']
  const NS = 'http://www.w3.org/2000/svg'
  const GAPS = [10, 28, 52, 84, 124]
  const overlap = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
  const toBox = (r, pad = 0) => ({ x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 })
  const inView = (b) => b.x >= 6 && b.y >= 6 && b.x + b.w <= innerWidth - 6 && b.y + b.h <= innerHeight - 6

  function textBoxes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const boxes = []
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim() || n.parentElement.closest('script,style,#ann-safe')) continue
      const range = document.createRange()
      range.selectNodeContents(n)
      for (const r of range.getClientRects()) if (r.width > 2 && r.bottom > 0 && r.top < innerHeight) boxes.push(toBox(r))
    }
    for (const el of document.querySelectorAll('input,select,textarea')) boxes.push(toBox(el.getBoundingClientRect()))
    return boxes
  }

  function candidates(t, w, h) {
    return GAPS.flatMap((g) => [
      { x: t.x, y: t.y - h - g }, { x: t.x + t.w - w, y: t.y - h - g }, { x: t.x + t.w / 2 - w / 2, y: t.y - h - g },
      { x: t.x, y: t.y + t.h + g }, { x: t.x + t.w - w, y: t.y + t.h + g }, { x: t.x + t.w / 2 - w / 2, y: t.y + t.h + g },
      { x: t.x + t.w + g, y: t.y + t.h / 2 - h / 2 }, { x: t.x - w - g, y: t.y + t.h / 2 - h / 2 },
    ]).map((c) => ({ ...c, w, h }))
  }

  const add = (parent, tag, attrs, text) => {
    const el = document.createElementNS(NS, tag)
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
    if (text) el.textContent = text
    parent.append(el)
    return el
  }

  window.clearAnnotateSafe = () => document.getElementById('ann-safe')?.remove()

  window.annotateSafe = (items) => {
    window.clearAnnotateSafe()
    const svg = add(document.body, 'svg', { id: 'ann-safe', width: innerWidth, height: innerHeight })
    svg.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none'
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = '700 14px system-ui, sans-serif'
    const texts = textBoxes()
    const found = items.map((it) => ({ ...it, el: document.querySelector(it.sel) }))
    const targets = found.map(({ el }) => el && toBox(el.getBoundingClientRect(), 5))
    const placed = []
    return found.map((it, i) => {
      const t = targets[i]
      if (!t) return { n: i + 1, label: it.label, status: 'MISSING' }
      if (!inView({ ...t, x: Math.max(t.x, 6), y: Math.max(t.y, 6) , w: Math.min(t.w, innerWidth - 12) })) return { n: i + 1, label: it.label, status: 'OFFSCREEN' }
      const label = `${i + 1}  ${it.label}`
      const w = Math.ceil(ctx.measureText(label).width) + 18
      const cost = (c) =>
        texts.reduce((s, b) => s + overlap(c, b), 0) +
        targets.reduce((s, b, j) => s + (b && j !== i ? overlap(c, b) * 3 : 0), 0) +
        placed.reduce((s, b) => s + overlap(c, b) * 10, 0) +
        Math.hypot(c.x + w / 2 - t.x - t.w / 2, c.y + 12 - t.y - t.h / 2) * 0.05
      const spots = candidates(t, w, 24).filter(inView)
      if (!spots.length) return { n: i + 1, label: it.label, status: 'NO_ROOM' }
      const best = spots.reduce((a, b) => (cost(b) < cost(a) ? b : a))
      placed.push(best)
      const color = COLORS[i % COLORS.length]
      const cx = Math.min(Math.max(best.x + w / 2, t.x), t.x + t.w)
      const cy = Math.min(Math.max(best.y + 12, t.y), t.y + t.h)
      add(svg, 'rect', { x: t.x, y: t.y, width: t.w, height: t.h, fill: 'none', stroke: color, 'stroke-width': 3 })
      add(svg, 'line', { x1: Math.min(Math.max(cx, best.x), best.x + w), y1: best.y + 12, x2: cx, y2: cy, stroke: color, 'stroke-width': 2 })
      add(svg, 'rect', { x: best.x, y: best.y, width: w, height: 24, fill: color })
      add(svg, 'text', { x: best.x + 9, y: best.y + 17, fill: '#fff', style: 'font:700 14px system-ui, sans-serif' }, label)
      return { n: i + 1, label: it.label, status: 'OK' }
    })
  }
})()
