/**
 * 20 個效果的示意動畫（純 HTML + CSS）。領取頁直接播放；PDF 與 IG 圖把同一份動畫停在 FREEZE_MS 拍成靜態圖。
 * 尺寸單位都是 cqw，外層容器 `.fx` 多寬就跟著縮放。
 */

/** 每個動畫最能看出效果的時間點（毫秒） */
export const FREEZE_MS = {
  waves: 1130, beam: 700, orbs: 900, gooey: 640, metal: 900, mosaic: 2750, skeleton: 600,
  shimmer: 800, ripple: 1250, spotlight: 900, magnetic: 1500, tilt: 250, marquee: 1200, ticker: 640,
  scramble: 1100, aurora: 2000, glass: 1500, grain: 0, shared: 1550, confetti: 1000,
};

const range = (n) => Array.from({ length: n }, (_, i) => i);
/** 固定種子的假亂數，每次輸出相同 */
const rand = (seed) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CURSOR =
  '<svg class="cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11-7 1.2L8.6 21z" fill="#0a0a0a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

const order = `<div class="wv-card"><b>訂單摘要</b><p><span>咖啡豆</span><span>NT$420</span></p><p><span>運費</span><span>NT$60</span></p><p class="sum"><span>合計</span><span>NT$480</span></p><i>確認付款</i></div>`;
const receipt = `<div class="wv-card done"><b>付款完成</b><p><span>咖啡豆</span><span>NT$420</span></p><p><span>運費</span><span>NT$60</span></p><p class="sum"><span>合計</span><span>NT$480</span></p><i>查看收據</i></div>`;

const orbDots = () => {
  const lats = range(9).map((i) => ((i + 0.5) / 9 - 0.5) * Math.PI);
  return lats
    .flatMap((lat, li) => {
      const n = Math.max(4, Math.round(16 * Math.cos(lat)));
      return range(n).map((k) => {
        const phase = ((k + (li % 2) / 2 + 0.31) / n) * 8;
        const r = (21 * Math.cos(lat)).toFixed(2);
        const y = (21 * Math.sin(lat)).toFixed(2);
        return `<i style="--r:${r}cqw;--y:${y}cqw;--d:${(-phase).toFixed(2)}s"></i>`;
      });
    })
    .join('');
};

/** 馬賽克每一格的顏色：黃昏的山 */
const pixel = (x, y) => {
  const nx = (x + 0.5) / 12;
  const ny = (y + 0.5) / 9;
  if (Math.hypot((nx - 0.68) * 1.33, ny - 0.34) < 0.13) return '#fff3c4';
  const front = 0.86 - 0.3 * Math.max(0, 1 - Math.abs(nx - 0.25) / 0.38);
  const back = 0.8 - 0.28 * Math.max(0, 1 - Math.abs(nx - 0.75) / 0.36);
  if (ny > front) return '#143f38';
  if (ny > back) return '#2f7468';
  return ['#f5b547', '#f6bd55', '#f7c766', '#f8d079', '#f9d98d', '#fae2a3', '#fae2a3', '#fae2a3', '#fae2a3'][y];
};
const photo = `<svg class="fill" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fx-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f5b547"/><stop offset=".7" stop-color="#fae2a3"/></linearGradient></defs><path fill="url(#fx-sky)" d="M0 0h120v90H0z"/><circle cx="82" cy="30" r="11" fill="#fff3c4"/><path fill="#2f7468" d="M42 76l48-30 30 21v23H42z"/><path fill="#143f38" d="M0 60l30-10 44 27 46 4v9H0z"/></svg>`;
const mosaic = () =>
  range(108)
    .map((i) => {
      const x = i % 12;
      const y = Math.floor(i / 12);
      return `<i style="background:${pixel(x, y)};--f:${(-rand(i + 1) * 1.2).toFixed(2)}s;--o:${(rand(i + 500) * 0.9).toFixed(2)}s"><u></u></i>`;
    })
    .join('');

const LOGOS = [
  '<circle cx="12" cy="12" r="9"/>', '<path d="M12 3l10 18H2z"/>', '<path d="M4 4h16v16H4z"/>',
  '<path d="M12 2l10 10-10 10L2 12z"/>', '<path d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7z"/>',
].map((p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`);

const digits = (target, delay) =>
  `<span class="col"><span style="--n:${target + 10};--dl:${delay}s">${range(target + 11).map((d) => `<b>${d % 10}</b>`).join('')}</span></span>`;

const SCRAMBLE = ['#%▚&@*▞$', '#頁▚&字*▞$', '網頁▚&字*解$', '網頁文&字會解$', '網頁文字會解碼'];

const confetti = () =>
  range(34)
    .map((i) => {
      const color = ['#F5D547', '#0a0a0a', '#e2574c', '#2f7468', '#7aa7ff'][i % 5];
      const dx = ((rand(i + 3) - 0.5) * 92).toFixed(1);
      const up = (-14 - rand(i + 40) * 30).toFixed(1);
      return `<i style="background:${color};--x:${dx}cqw;--u:${up}cqw;--rt:${Math.round(rand(i + 90) * 900 - 450)}deg;--w:${(1.6 + rand(i + 7) * 1.6).toFixed(1)}cqw"></i>`;
    })
    .join('');

const lines = '<s style="width:62%"></s><s style="width:88%"></s><s style="width:74%"></s>';

const DEMOS = {
  waves: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fx-warp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency=".018 .03" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter></svg><div class="fill">${order}</div><div class="fill wv-ring"><div class="fill wv-warp">${order}</div></div><div class="fill wv-in">${receipt}</div><div class="fill wv-edge"></div>`,
  beam: `<div class="bm-box"><span>幫我想三個週末行程</span><em>處理中…</em><i class="bm-glow"></i><i class="bm-line"></i></div>`,
  orbs: `<div class="ob">${orbDots()}</div><em class="ob-t">思考中…</em>`,
  gooey: `<svg class="fill" viewBox="0 0 100 75" aria-hidden="true"><defs><filter id="fx-goo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter></defs><g filter="url(#fx-goo)" fill="#0a0a0a"><circle cx="50" cy="42" r="11"/><circle class="g g1" cx="50" cy="42" r="8"/><circle class="g g2" cx="50" cy="42" r="8"/><circle class="g g3" cx="50" cy="42" r="8"/></g><g fill="none" stroke="#F5D547" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 37v10M45 42h10"/><g class="g g1"><path d="M47.4 38.8h3.6l2 2v4.6h-5.6z"/></g><g class="g g2"><path d="M46.4 39h7.2v6h-7.2zM47 44l2.4-2.4 2 1.8 1.2-1"/></g><g class="g g3"><path d="M46.4 39.4h2.6l1 1.2h3.6v4.6h-7.2z"/></g></g></svg>`,
  metal: `<div class="mt"><span>升級 Pro</span></div>`,
  mosaic: `${photo}<div class="mz">${mosaic()}</div>`,
  skeleton: `<div class="sk"><div class="pic"></div>${lines}</div>`,
  shimmer: `<div class="sk sh"><div class="pic"></div>${lines}</div>`,
  ripple: `<div class="rp"><i></i><i></i><span>加入購物車</span></div><div class="rp-c">${CURSOR}</div>`,
  spotlight: `<div class="sp"><i></i><b>專業方案</b><s style="width:70%"></s><s style="width:52%"></s></div><div class="sp-c">${CURSOR}</div>`,
  magnetic: `<div class="mg-o"></div><div class="mg"><span>立即報名</span></div><div class="mg-c">${CURSOR}</div>`,
  tilt: `<div class="tl-p"><div class="tl"><i></i><b>會員卡</b><small>NO. 0020</small></div></div>`,
  marquee: `<div class="mq"><div>${[...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS].join('')}</div></div>`,
  ticker: `<div class="tk">${digits(1, 0)}<b>,</b>${digits(2, 0.05)}${digits(8, 0.1)}${digits(4, 0.15)}</div><em class="tk-t">累計下載次數</em>`,
  scramble: `<div class="sc">${SCRAMBLE.map((t, i) => `<span class="s${i}">${t.replace('&', '&amp;')}</span>`).join('')}</div>`,
  aurora: `<i class="au a1"></i><i class="au a2"></i><i class="au a3"></i><b class="au-t">你好，世界</b>`,
  glass: `<i class="gl-b b1"></i><i class="gl-b b2"></i><i class="gl-b b3"></i><div class="gl"><b>毛玻璃面板</b><s style="width:80%"></s><s style="width:56%"></s></div>`,
  grain: `<div class="gr"></div><svg class="gr-n" aria-hidden="true"><filter id="fx-grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.55"/></filter><rect width="100%" height="100%" filter="url(#fx-grain)"/></svg><em class="gr-a">沒有顆粒</em><em class="gr-b">有顆粒</em>`,
  shared: `<div class="se-l"><u></u><u></u><u></u></div><div class="se-g"></div><div class="se">${photo}</div>`,
  confetti: `<div class="cf-t"><b>完成！</b></div><div class="cf">${confetti()}</div>`,
};

export const demoHtml = (id) => {
  if (!DEMOS[id]) throw new Error(`沒有「${id}」的示意動畫`);
  return `<div class="fx fx-${id}" aria-hidden="true">${DEMOS[id]}</div>`;
};
