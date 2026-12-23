#!/usr/bin/env node
// 動畫規格檢查：node lint-motion.mjs <頁面.html 或網址> [等幾秒，預設 8]
// 需要 Node 20 以上，先執行：npm i playwright && npx playwright install chromium
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [target, waitArg] = process.argv.slice(2);
if (!target) { console.error('用法：node lint-motion.mjs <頁面.html 或網址> [等幾秒]'); process.exit(2); }
const wait = Number(waitArg ?? 8) * 1000;
const isUrl = /^https?:\/\//.test(target);
if (!isUrl && !existsSync(target)) { console.error('找不到檔案：' + target); process.exit(2); }
if (!Number.isFinite(wait) || wait < 0) { console.error('秒數要是 0 以上的數字'); process.exit(2); }
const url = isUrl ? target : pathToFileURL(resolve(target)).href;

const running = () => document.getAnimations().filter((a) => a.playState === 'running').map((a) => {
  const t = a.effect?.getComputedTiming() ?? {}, el = a.effect?.target;
  const cls = typeof el?.className === 'string' ? el.className : el?.className?.baseVal;
  return { name: a.animationName || a.transitionProperty || 'JS 動畫', on: el ? el.tagName.toLowerCase() + (cls ? '.' + cls.trim().split(/\s+/)[0] : '') : '?', loop: t.iterations === Infinity };
});

async function visit(browser, reducedMotion) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(wait);
  const live = await page.evaluate(running);
  const a = await page.screenshot(); await page.waitForTimeout(1000); const b = await page.screenshot();
  await ctx.close();
  return { live, moving: !a.equals(b), errors };
}

const browser = await chromium.launch();
try {
  const [normal, reduced] = await Promise.all([visit(browser, 'no-preference'), visit(browser, 'reduce')]);
  const sec = wait / 1000;
  const checks = [
    ['沒有 JavaScript 錯誤', !normal.errors.length, normal.errors[0]],
    [`${sec} 秒後沒有動畫在跑`, !normal.live.length, `${normal.live.length} 個：` + normal.live.slice(0, 5).map((x) => `${x.name}（${x.on}${x.loop ? '，無限循環' : ''}）`).join('、')],
    [`${sec} 秒後畫面靜止`, !normal.moving, '前後 1 秒的截圖不同，可能有 canvas 或 requestAnimationFrame 在動'],
    ['開啟減少動態效果時沒有動畫在跑', !reduced.live.length && !reduced.moving, `${reduced.live.length} 個在跑${reduced.moving ? '，畫面仍在變' : ''}`],
  ];
  for (const [name, ok, why] of checks) console.log((ok ? 'PASS  ' : 'FAIL  ') + name + (ok ? '' : '\n      ' + why));
  process.exitCode = checks.every((c) => c[1]) ? 0 : 1;
} finally { await browser.close(); }
