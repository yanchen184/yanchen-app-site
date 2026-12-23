// 每頁實時截 10 格（0.05～3.5 秒），拼成一張長條，並算每格與最後一格的差異
import { chromium } from 'playwright'; import sharp from 'sharp';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const D = 'C:/Users/user/a5-work/names/'; for (const d of ['html', 'strip']) mkdirSync(D + d, { recursive: true });
const T = [50, 200, 400, 600, 850, 1150, 1500, 2000, 2700, 3500];
const ids = readdirSync(D + 'out').map((f) => f.slice(0, -5)).sort(); const out = [];
const b = await chromium.launch({ args: ['--disable-gpu'] });
const one = async (id) => {
  const r = JSON.parse(readFileSync(`${D}out/${id}.json`, 'utf8')); const m = r.result.match(/```html\s*([\s\S]*?)```/i) ?? r.result.match(/(<!DOCTYPE[\s\S]*<\/html>)/i);
  if (!m) return out.push({ id, ok: false });
  writeFileSync(`${D}html/${id}.html`, m[1].trim());
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file:///' + D + `html/${id}.html`, { waitUntil: 'commit' }); const t0 = Date.now(); const shots = [], at = [];
  for (const t of T) { const w = t - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); at.push(Date.now() - t0); shots.push(await p.screenshot({ type: 'png' })); }
  await p.waitForTimeout(800); const running = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length); await p.close();
  const raws = await Promise.all(shots.map((s) => sharp(s).resize(320, 180).removeAlpha().raw().toBuffer())); const last = raws.at(-1);
  const diff = raws.map((x) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - last[i]) > 24 ? 1 : 0; return +(s / x.length * 100).toFixed(2); });
  const small = await Promise.all(shots.map((s) => sharp(s).resize(384, 216).toBuffer()));
  await sharp({ create: { width: 5 * 388, height: 2 * 220, channels: 3, background: '#888' } }).composite(small.map((input, i) => ({ input, left: (i % 5) * 388, top: Math.floor(i / 5) * 220 }))).jpeg({ quality: 82 }).toFile(`${D}strip/${id}.jpg`);
  let sd = 0; { const st = await sharp(shots.at(-1)).stats(); sd = Math.max(...st.channels.map((c) => c.stdev)); }
  out.push({ id, ok: true, at, diff, running, blankEnd: sd < 3, errs, cost: r.costUsd, wall: r.wallMs });
};
const q = [...ids]; await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) { const i = q.shift(); try { await one(i); } catch (e) { out.push({ id: i, ok: false, err: String(e).slice(0, 200) }); } } }));
await b.close(); out.sort((a, b) => a.id.localeCompare(b.id)); writeFileSync(D + 'measure.json', JSON.stringify(out, null, 1));
console.log(out.length, 'bad', out.filter((o) => !o.ok).length, 'errs', out.filter((o) => o.errs?.length).map((o) => o.id).join(), 'blank', out.filter((o) => o.blankEnd).map((o) => o.id).join());
