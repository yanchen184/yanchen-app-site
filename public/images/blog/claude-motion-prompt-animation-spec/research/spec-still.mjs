// node spec-still.mjs <id...>  載入 8 秒後與 9 秒各截一張，算差異像素；並列出仍在跑的動畫
import { chromium } from 'playwright'; import sharp from 'sharp'; import { appendFileSync } from 'node:fs';
const D = 'C:/Users/user/a5-work/spec/'; const b = await chromium.launch({ args: ['--disable-gpu'] });
const raw = async (p) => sharp(await p.screenshot({ timeout: 60000 })).removeAlpha().raw().toBuffer();
for (const id of process.argv.slice(2)) { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto('file:///' + D + 'html/' + id + '.html'); await p.waitForTimeout(8000);
  const x = await raw(p); await p.waitForTimeout(1000); const y = await raw(p); let n = 0;
  for (let i = 0; i < x.length; i += 3) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 30) n++;
  const run = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName || a.transitionProperty || 'waapi') + '@' + (a.effect?.target?.className?.baseVal ?? a.effect?.target?.className ?? '') + ':' + a.effect?.getComputedTiming().iterations + ':' + Math.round(a.currentTime) + '/' + a.effect?.getComputedTiming().endTime).slice(0, 6));
  appendFileSync(D + 'still.jsonl', JSON.stringify({ id, diffPx: n, run }) + '\n'); await p.close(); }
await b.close();
