/**
 * 產生「20 個網頁動畫效果」下載包與 IG 圖的 HTML。
 * 用法：node scripts/ui-effects-kit/pages.mjs <輸出資料夾>
 */
import fs from 'node:fs';
import path from 'node:path';
import { demoHtml, FREEZE_MS } from '../../src/lib/ui-effects/demos.mjs';

const out = process.argv[2];
if (!out) throw new Error('請指定輸出資料夾');
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const effects = JSON.parse(read('../../src/data/uiEffects.json'));
const demoCss = read('../../src/lib/ui-effects/demos.css');
const pageCss = read('./pages.css');
const byId = Object.fromEntries(effects.map((e) => [e.id, e]));

const SITE = 'https://yanchen.app';
const FONTS =
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@500;700&display=block">';

const no = (i) => String(i + 1).padStart(2, '0');
const shot = (id, cls = '') => `<img class="shot ${cls}" src="stills/${id}.jpg" alt="">`;
const live = (id) => `<div class="fx-frame shot" data-ms="${FREEZE_MS[id]}">${demoHtml(id)}</div>`;
const mascot = (pose, cls = '') => `<img class="mascot ${cls}" src="mascot/${pose}.png" alt="">`;
const page = (cls, body) => `<section class="page ${cls}">${body}</section>`;
const doc = (size, body, extra = '') =>
  `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>20 個網頁動畫效果：名稱＋AI 提示詞</title>${FONTS}<style>@page{size:${size[0]}px ${size[1]}px;margin:0}:root{--w:${size[0]}px;--h:${size[1]}px}${demoCss}${pageCss}${extra}</style><body>${body}</body></html>`;

const entry = (e, i) => `<article class="entry">
  <div class="top"><div class="txt">
    <div class="tags"><span class="no">${no(i)}</span>${e.testedHits === undefined ? '' : `<span class="tested">實測 ${e.testedHits}／6</span>`}</div>
    <h2>${e.zh}</h2><p class="en">${e.en}</p><p class="plain">${e.plain}</p>
  </div>${shot(e.id)}</div>
  <div class="prompt"><span>貼給 AI</span><p>${e.prompt}</p></div>
</article>`;

const formula = `<div class="formula"><b>什麼時候</b><i>＋</i><b>效果名字</b><i>＋</i><b>長什麼樣子</b><i>＋</i><b>多快</b><i>＋</i><b>減少動態時怎麼辦</b></div>`;
const example = `<div class="example"><p><mark>處理中時</mark>用 <mark>Border beam</mark>：<mark>一小段光沿著邊框走</mark>，<mark>約 3 秒一圈</mark>，結束就淡出；<mark>開啟減少動態時停住，並用文字顯示「處理中」</mark>。</p></div>`;
const bars = `<div class="bars">${[
  ['只說「高級一點」', 0], ['用白話描述', 23], ['只講效果名字', 24], ['名字＋一句感覺', 31],
].map(([k, v]) => `<div class="bar${v === 31 ? ' hit' : ''}"><span>${k}</span><div class="track"><i style="width:${(v / 36) * 100}%"></i></div><b>${v}<small>／36</small></b></div>`).join('')}</div>`;

const foot = (n) => `<footer><span>陳彥彤 YC · yanchen.app</span><span>${n}</span></footer>`;
const pairs = Array.from({ length: 10 }, (_, k) => effects.slice(k * 2, k * 2 + 2));

const pdf = [
  page('cover', `<div class="grid6">${['waves', 'gooey', 'mosaic', 'beam', 'tilt', 'confetti'].map((id) => shot(id)).join('')}</div>
    <h1>20 個網頁動畫效果<br><mark>名稱＋AI 提示詞</mark></h1><p class="lead">看圖找到你要的效果，<br>把那一句貼給 AI。</p>${mascot('carry')}${foot('免費清單')}`),
  page('how', `<h1>先會這個句型，<br>再查名字</h1>${formula}${example}
    <h3>做完檢查三件事</h3><ol><li>系統切成淺色和深色各看一次，按鈕上的字還在嗎？</li><li>打開系統的「減少動態」，效果會停嗎？</li><li>用一台 Windows 電腦第一次打開，會不會卡？</li></ol>
    <p class="note">「減少動態」是手機和電腦的系統設定，給看到動畫容易頭暈的人用。<br>標「實測」的 6 個，數字是用「名字＋一句感覺」請 Claude 做 6 頁，做出效果的頁數。其他 14 個是常見效果，提示詞沒有逐一實測。</p>${foot('02')}`),
  ...pairs.map((p, k) => page('list', `${p.map((e, j) => entry(e, k * 2 + j)).join('')}${foot(no(k + 2))}`)),
  page('last', `<h1>想讓整個團隊<br>都會這樣用 AI？</h1><p class="lead">我做 AI 企業內訓與導入顧問，<br>把「怎麼講、怎麼驗」變成團隊的固定流程。</p>
    <a class="cta" href="${SITE}/services/?utm_source=pdf&utm_medium=lead_magnet&utm_campaign=ui-effects">看合作方式<small>yanchen.app/services</small></a>
    <p class="sub">可以先約 30 分鐘聊聊，對焦會議免費。</p>
    <div class="more"><a href="${SITE}/blog/ui-effect-names-ai-prompt-test/"><b>這份清單怎麼測的</b><span>252 頁實測全文</span></a><a href="${SITE}/blog/ai-ui-prompt-modal-popover-toast/"><b>下一份：20 個 UI 元件怎麼講</b><span>Modal、Popover、Toast…</span></a></div>${mascot('point')}${foot('13')}`),
];

const swipe = '<span class="swipe">往左滑 →</span>';
const handle = '<span class="handle">@yanchen0402</span>';
const bar = (n) => `<div class="bar-top">${handle}<span>${n}／8</span></div>`;
const tested = effects.slice(0, 6);
const others = effects.slice(6);

const sixCard = (media) =>
  page('s s5', `${bar(5)}<h1>先記這 6 個</h1><div class="cards">${tested.map((e) => `<div>${media(e.id)}<b>${e.zh}</b><span>${e.en.replace(/（.*/, '')}</span></div>`).join('')}</div>${swipe}`);

const slides = [
  page('s s1', `${bar(1)}<p class="kick">我請 AI 做網頁動畫，只說</p><h1>「做得<br>高級一點」</h1><div class="zero"><b>36</b><span>頁裡，做對</span><b class="big">0</b><span>頁</span></div>${mascot('worry')}${swipe}`),
  page('s s2', `${bar(2)}<h1>同一個按鈕，<br>只換一句話</h1>
    <figure><img src="proof/metal-a.jpg" alt=""><figcaption><span class="no-hit">沒做出來</span>「整體做得高級一點。」</figcaption></figure>
    <figure><img src="proof/metal-c.jpg" alt=""><figcaption><span class="yes-hit">做出來了</span>「按鈕用 Liquid metal 效果：銀色，反光慢慢流動…」</figcaption></figure>${swipe}`),
  page('s s3', `${bar(3)}<h1>差在你有沒有<br>講出<mark>名字和感覺</mark></h1>${bars}<p class="src">6 種效果、每種說法 36 頁，請 Claude 做完再逐頁判分。完整做法在 yanchen.app。</p>${swipe}`),
  page('s s4', `${bar(4)}<h1>句型直接抄</h1>${formula}${example}<p class="tip">換掉中間的名字，就能換一種效果。</p>${swipe}`),
  sixCard(shot),
  page('s s6', `${bar(6)}<h1>還有 14 個<br>你一定看過</h1><div class="cards small">${others.map((e) => `<div>${shot(e.id)}<b>${e.zh}</b></div>`).join('')}</div>${swipe}`),
  page('s s7', `${bar(7)}<h1>清單裡每個都附<br>可以直接貼的提示詞</h1><div class="sample">${entry(byId.gooey, 3)}</div><p class="tip">先看圖找效果，再複製那一句。</p>${swipe}`),
  page('s s8', `${bar(8)}<h1>留言「<mark>動畫</mark>」<br>我把完整清單<br>傳給你</h1><p class="lead">20 個效果名稱＋提示詞，PDF 免費。<br>也可以點個人檔案的連結直接下載。</p>${mascot('carry')}<span class="swipe">先收藏，做網頁時再打開</span>`),
];

const stories = [
  page('t t1', `${handle}<h1>這道沿著邊框跑的光<br>叫什麼名字？</h1><p class="lead">答案在今天的貼文，還有另外 19 個。</p>${shot('beam')}<div class="slot"></div>`),
  page('t t2', `${handle}<h1>20 個網頁動畫<br>效果名稱<br><mark>＋AI 提示詞</mark></h1><div class="grid6">${['waves', 'gooey', 'metal', 'aurora', 'glass', 'tilt'].map((id) => shot(id)).join('')}</div><p class="lead">免費 PDF，點這裡下載</p><svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v17M5 13l7 7 7-7"/></svg><div class="slot"></div>`),
  page('t t3', `${handle}<h1>清單還沒拿？</h1><p class="lead">到這篇貼文留言「<b>動畫</b>」，<br>我傳給你。</p><div class="slot"></div>${mascot('point')}`),
];

fs.mkdirSync(out, { recursive: true });
const write = (name, html) => fs.writeFileSync(path.join(out, name), html);
write('stills.html', doc([1080, 810], effects.map((e) => `<div class="fx-frame still" id="${e.id}" data-ms="${FREEZE_MS[e.id]}">${demoHtml(e.id)}</div>`).join(''), '.still{width:360px}'));
write('pdf.html', doc([1080, 1350], pdf.join('')));
write('carousel.html', doc([1080, 1350], slides.join('')));
write('video.html', doc([1080, 1350], sixCard(live)));
write('stories.html', doc([1080, 1920], stories.join('')));
write('og.html', doc([1200, 630], page('og', `<div><h1>20 個網頁動畫效果<br><mark>名稱＋AI 提示詞</mark></h1><p class="lead">免費 PDF · yanchen.app</p></div><div class="grid6">${['waves', 'gooey', 'mosaic', 'beam'].map((id) => shot(id)).join('')}</div>`)));
