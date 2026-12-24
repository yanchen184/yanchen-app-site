const $ = (id) => document.getElementById(id);
const R = (window.R = { fixed, ua: navigator.userAgent });
const say = (id, text) => { $(id).textContent = text; };
$(fixed ? 'm1' : 'm0').setAttribute('aria-current', 'page');

// 1 手指離開 600ms 後，:hover 還在不在、底色有沒有變回來
$('hover').addEventListener('click', (event) => setTimeout(() => {
  const style = getComputedStyle(event.target).backgroundColor;
  R.hoverStuck = style !== 'rgb(255, 255, 255)';
  R.hoverMatch = $('hover').matches(':hover');
  say('o-hover', R.hoverStuck ? '黏住了：手指已離開，按鈕還是黃色' : '正常：顏色已經恢復');
}, 600));

// 2 點擊底色由瀏覽器畫在頁面之上，JavaScript 讀不到像素，只能讀設定值
$('flash').addEventListener('click', (event) => event.preventDefault());
R.tapColor = getComputedStyle($('flash')).webkitTapHighlightColor;
say('o-flash', `瀏覽器的點擊底色設定：${R.tapColor}`);

// 3 量「版面用的高度」和「看得到的高度」差多少
function height() {
  R.shell = Math.round(document.querySelector('.shell').getBoundingClientRect().height);
  R.visible = Math.round(window.visualViewport.height * window.visualViewport.scale);
  const over = R.shell - R.visible;
  say('o-height', over > 1 ? `版面 ${R.shell}px，看得到 ${R.visible}px，底部有 ${over}px 被切掉` : `正常：版面 ${R.shell}px，看得到 ${R.visible}px`);
}

// 4 點輸入框後的縮放倍率
$('field').addEventListener('focus', () => setTimeout(() => {
  R.zoom = Number(window.visualViewport.scale.toFixed(2));
  say('o-zoom', R.zoom > 1.01 ? `整頁放大到 ${R.zoom} 倍` : '沒有放大');
}, 800));

// 5 手指離開到 click 觸發
const taps = [];
let up = 0;
$('tap').addEventListener('pointerup', (event) => { up = event.timeStamp; });
$('tap').addEventListener('click', () => {
  taps.push(performance.now() - up);
  R.tap = taps.map((ms) => Math.round(ms));
  say('o-tap', `手指離開到觸發：${R.tap.slice(-3).join('、')} 毫秒`);
});

// 6 每次載入 +1，往下拉後增加就是被重新整理了
R.loads = Number(sessionStorage.getItem('loads') || 0) + 1;
sessionStorage.setItem('loads', R.loads);
say('o-ptr', `這一頁載入過 ${R.loads} 次`);

// 7 安全距離與內容左緣
function safe() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.append(probe);
  const s = getComputedStyle(probe);
  R.safe = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat);
  probe.remove();
  R.width = [window.innerWidth, screen.width];
  say('o-safe', `上 ${R.safe[0]}、右 ${R.safe[1]}、下 ${R.safe[2]}、左 ${R.safe[3]}（px），頁面寬 ${window.innerWidth}`);
}

// 8 長按後有沒有選到字
document.addEventListener('selectionchange', () => {
  const text = String(getSelection());
  if (!text) return;
  R.selected = text;
  say('o-select', `選到了「${text}」`);
});
$('press').addEventListener('pointerup', () => { if (!R.selected) say('o-select', '正常：沒有選到文字'); });

// 9 拖曳中途被瀏覽器收走就會收到 pointercancel
let start = null;
let moved = 0;
$('car').addEventListener('pointerdown', (event) => { start = event.clientX; moved = 0; R.cancel = false; R.scrollFrom = scrollY; });
$('car').addEventListener('pointermove', (event) => {
  if (start === null) return;
  moved = event.clientX - start;
  $('track').style.transform = `translateX(${moved}px)`;
});
const finish = (cancelled) => {
  start = null;
  $('track').style.transform = '';
  R.cancel = cancelled;
  R.moved = Math.round(moved);
  R.scrolled = Math.round(scrollY - R.scrollFrom);
  say('o-car', cancelled ? `滑到 ${Math.abs(R.moved)}px 就被瀏覽器拿去捲動頁面` : `正常：跟著手指移動 ${Math.abs(R.moved)}px`);
};
$('car').addEventListener('pointerup', () => finish(false));
$('car').addEventListener('pointercancel', () => finish(true));

// 10
const theme = document.querySelector('meta[name=theme-color]');
R.theme = theme ? theme.content : null;
say('o-theme', theme ? `頁面要求的顏色：${theme.content}` : '頁面沒有指定顏色');

const all = () => { height(); safe(); };
all();
addEventListener('resize', all);
window.visualViewport.addEventListener('resize', height);
