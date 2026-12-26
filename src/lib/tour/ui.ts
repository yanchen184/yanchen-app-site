/** 導覽畫面的版面與樣式。頁面版與單檔交付版共用。 */
import { CATALOG, FURNITURE_NAMES } from './furniture.ts';
import { THEME_LABELS } from './materials.ts';
import type { Plan } from './types.ts';

export interface TourOptions { planImage?: string; backHref?: string; backLabel?: string }

const CSS = `
.tour{position:fixed;inset:0;overflow:hidden;background:#dfe6ec;color:#f3f5f7;font:100%/1.45 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif;-webkit-user-select:none;user-select:none}
.tour *{box-sizing:border-box}.tour [hidden]{display:none!important}
.tour canvas.view{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;outline:none}.tour canvas.view:active{cursor:grabbing}
.tour .glass{background:rgba(22,26,32,.74);backdrop-filter:blur(20px) saturate(170%);-webkit-backdrop-filter:blur(20px) saturate(170%);border:1px solid rgba(255,255,255,.13);border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.24)}
.tour button,.tour select,.tour a{font:inherit;font-size:.9rem;color:inherit;background:none;border:0;border-radius:10px;min-height:40px;padding:0 .85rem;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;transition:transform 100ms ease-out,background 150ms;touch-action:manipulation}
.tour button:active{transform:scale(.96)}.tour button:disabled{opacity:.4;cursor:default}
.tour :focus-visible{outline:2px solid #ffd27a;outline-offset:2px}
@media (hover:hover){.tour button:not(.on):not(:disabled):hover,.tour a:hover{background:rgba(255,255,255,.1)}}
.tour .on{background:#ffd27a;color:#1b1f26;font-weight:600}
.tour .top{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap;pointer-events:none}
.tour .top>*{pointer-events:auto}.tour .seg{display:flex;padding:3px;gap:2px}
.tour .name{display:flex;align-items:center;min-height:46px;padding:0 1rem 0 .35rem;gap:.2rem;font-weight:600}.tour .name.solo{padding-left:1rem}.tour .name span{white-space:nowrap}
.tour .spacer{flex:1}
.tour .bottom{position:absolute;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));display:flex;justify-content:center;pointer-events:none}
.tour .bar{display:flex;gap:2px;padding:3px;max-width:100%;overflow-x:auto;scrollbar-width:none;pointer-events:auto;align-items:center}.tour .bar::-webkit-scrollbar{display:none}
.tour .bar>*{flex:none}.tour .bar .sel{padding:0 .8rem;font-size:.9rem;color:#ffd27a;font-weight:600}
.tour .bar select{background:rgba(255,255,255,.1);padding:0 .6rem}.tour .bar option{color:#111}
.tour .map{position:absolute;right:12px;bottom:76px;width:230px;padding:6px}.tour .map canvas,.tour .map img{display:block;width:100%;border-radius:9px;background:#fff}
.tour .map button{width:100%;min-height:34px;font-size:.8rem;margin-top:4px}
.tour .stick{position:absolute;left:22px;bottom:84px;width:112px;height:112px;border-radius:50%;touch-action:none;display:none}
.tour .stick i{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px;border-radius:50%;background:rgba(255,255,255,.88);box-shadow:0 2px 8px rgba(0,0,0,.3)}
.tour .hint{position:absolute;left:0;right:0;margin:0 auto;width:max-content;bottom:78px;padding:.6rem 1rem;font-size:.9rem;text-align:center;max-width:min(92vw,34rem);transition:opacity 300ms;pointer-events:none}.tour .hint.off{opacity:0}
.tour .touch{display:none}
@media (pointer:coarse){.tour .stick,.tour .touch{display:block}.tour .touch{display:inline-flex}.tour .hint{bottom:210px}}
@media (max-width:760px){.tour .top{gap:6px}.tour .top .spacer{display:none}.tour button,.tour select,.tour a{padding:0 .7rem;font-size:.86rem}.tour .map{width:132px;bottom:76px;padding:4px}.tour .name{flex:1 0 calc(100% - 100px)}.tour .touch{order:1}.tour .seg[role=group]{order:2}}
@media (max-height:520px){.tour .map{width:140px}.tour .stick{bottom:70px;width:96px;height:96px}}
@media (prefers-reduced-transparency:reduce){.tour .glass{background:#161a20;backdrop-filter:none;-webkit-backdrop-filter:none}}
@media (prefers-reduced-motion:reduce){.tour *{transition:none!important}}
`;

const HTML = `
<canvas class="view" tabindex="0" aria-label="3D 室內導覽畫面"></canvas>
<div class="top">
  <div class="glass name solo"><span data-el="title"></span></div>
  <div class="glass seg" data-el="modes" role="group" aria-label="觀看方式"><button data-mode="walk">走進去</button><button data-mode="doll">俯瞰・擺家具</button></div>
  <div class="spacer"></div>
  <div class="glass seg" data-el="themes" role="group" aria-label="風格"></div>
  <div class="glass seg touch"><button data-el="gyro" aria-pressed="false">陀螺儀</button></div>
</div>
<div class="glass map"><canvas data-el="mini" width="440" height="330" aria-label="目前位置"></canvas><img data-el="plan" alt="原始平面圖" hidden><button data-el="swap" hidden>看原始平面圖</button></div>
<div class="glass hint" data-el="hint" role="status"></div>
<div class="glass stick" data-el="stick" aria-hidden="true"><i></i></div>
<div class="bottom">
  <div class="glass bar" data-el="rooms"><button data-el="tour">自動導覽</button></div>
  <div class="glass bar" data-el="edit" hidden><span class="sel" data-el="sel">點一件家具</span><button data-el="rotate" disabled>旋轉</button><button data-el="remove" disabled>刪除</button><select data-el="catalog" aria-label="新增家具"><option value="">新增家具</option></select><button data-el="reset">還原</button><button data-el="share">複製擺法連結</button></div>
</div>`;

export interface TourUi {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  el: <T extends HTMLElement = HTMLButtonElement>(name: string) => T;
  hint: (text: string, ms?: number) => void;
}

function button(label: string, data: Record<string, string>): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = label;
  Object.assign(b.dataset, data);
  return b;
}

export function renderUi(root: HTMLElement, plan: Plan, options: TourOptions): TourUi {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  root.classList.add('tour');
  root.innerHTML = HTML;
  const el = <T extends HTMLElement = HTMLButtonElement>(name: string): T => root.querySelector<T>(`[data-el="${name}"]`)!;

  el('title').textContent = plan.title;
  if (options.backHref) {
    const a = document.createElement('a');
    a.href = options.backHref;
    a.textContent = `‹ ${options.backLabel ?? '返回'}`;
    el('title').before(a);
    el('title').parentElement!.classList.remove('solo');
  }
  if (options.planImage) {
    el<HTMLImageElement>('plan').src = options.planImage;
    el('swap').hidden = false;
  }
  el('themes').append(...Object.entries(THEME_LABELS).map(([theme, label]) => button(label, { theme })));
  el('rooms').append(...plan.rooms.map((r) => button(r.name, { room: r.id })));
  el('catalog').append(...Object.keys(CATALOG).map((type) => new Option(FURNITURE_NAMES[type], type)));

  let timer = 0;
  const hint = (text: string, ms = 4500): void => {
    const h = el('hint');
    h.textContent = text;
    h.classList.remove('off');
    clearTimeout(timer);
    timer = window.setTimeout(() => h.classList.add('off'), ms);
  };
  return { root, canvas: root.querySelector<HTMLCanvasElement>('canvas.view')!, el, hint };
}

export function markActive(container: HTMLElement, key: string, value: string): void {
  for (const b of container.querySelectorAll('button')) {
    if (!(key in b.dataset)) continue;
    const on = b.dataset[key] === value;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  }
}
