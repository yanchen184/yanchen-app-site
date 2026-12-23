import { chromium } from 'playwright'; import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const D = 'C:/Users/user/a5-work/spec/'; for (const d of ['html', 'shot']) mkdirSync(D + d, { recursive: true });
const CHECK = { drop120: /-120/, bounce035: /bounce\s*:\s*0?\.35/, scale08: /scale\s*:\s*\[\s*0?\.8/, scroll: /\bscroll\s*\(/, stagger004: /stagger\(\s*0?\.04/, rot8: /-8\b/, inview03: /amount\s*:\s*0?\.3\b/, x80: /\b80\b/, press096: /0?\.96/, reduced: /prefers-reduced-motion/ };
const b = await chromium.launch({ args: ['--disable-gpu'] }); const out = [];
const one = async (f) => {
  const r = JSON.parse(readFileSync(D + 'out/' + f)); const id = r.id; const h = (r.result.match(/```html\s*([\s\S]*?)```/i) ?? r.result.match(/(<!DOCTYPE[\s\S]*<\/html>)/i))?.[1]; if (!h) return out.push({ id, ok: false });
  writeFileSync(`${D}html/${id}.html`, h); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  // Motion 的 JS 動畫不在 getAnimations()，另外比較 6.0 與 6.7 秒的畫面差
  await p.goto(`file:///${D}html/${id}.html`, { waitUntil: 'load' }); await p.waitForTimeout(250); await p.screenshot({ path: `${D}shot/${id}-0.jpg`, quality: 80 });
  await p.waitForTimeout(5750); const run6 = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  const s1 = await p.screenshot({ path: `${D}shot/${id}-6.jpg`, quality: 80 }); await p.waitForTimeout(700); const s2 = await p.screenshot({ type: 'jpeg', quality: 80 });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } }); await p.waitForTimeout(3000);
  const runEnd = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  const hidden = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,a,button,li')].filter((e) => e.innerText?.trim() && (() => { let o = 1, n = e; while (n) { o *= +getComputedStyle(n).opacity; n = n.parentElement; } return o < 0.1; })()).length);
  await p.close();
  out.push({ id, ok: true, bytes: h.length, inf: (h.match(/repeat\s*:\s*Infinity|animation[^;{}]*\binfinite\b/g) || []).length, run6, runEnd, moving6: !s1.equals(s2), hidden, spec: Object.values(CHECK).filter((x) => x.test(h)).length, miss: Object.entries(CHECK).filter(([, x]) => !x.test(h)).map(([k]) => k), reduced: CHECK.reduced.test(h), errs, cost: +r.costUsd.toFixed(3), sec: Math.round(r.wallMs / 1000) });
};
const q = readdirSync(D + 'out'); await Promise.all(Array.from({ length: 3 }, async () => { while (q.length) { const f = q.shift(); for (let k = 0; k < 3; k++) { try { await one(f); break; } catch (e) { console.log('retry', f, e.message.split('\n')[0]); } } } })); await b.close();
out.sort((a, b) => a.id.localeCompare(b.id)); writeFileSync(D + 'measure.json', JSON.stringify(out, null, 1));
for (const o of out) console.log(o.id, 'inf', o.inf, 'run6', o.run6, 'end', o.runEnd, 'mv', +o.moving6, 'hid', o.hidden, 'spec', o.spec, o.id.includes('spec') ? o.miss.join() : '', 'rm', +o.reduced, 'err', o.errs.length, '$' + o.cost, o.sec + 's');
