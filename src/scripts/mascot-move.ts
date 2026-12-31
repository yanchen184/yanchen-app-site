/** 吉祥物在畫面上的移動：速度有上限的臨界阻尼彈簧、放手慣性、停在哪個邊上。 */
export interface Point { x: number; y: number }
export interface Motion { pos: Point; vel: Point }
/** 最高速度與最大加速度，px 與秒 */
export interface Limits { speed: number; push: number }
/** 腳可以踩的邊：元素上緣往下 inset px 的那條線，left 與 right 是能站的範圍 */
export interface Ledge { el: Element; inset: number; left: number; right: number }

/** 角色能站、能看到的範圍：左邊到側欄的右緣，上面到頂部列的下緣 */
export interface Field { left: number; right: number; top: number }

export const RESPONSE_S = 0.8;                 // 彈簧的反應時間，阻尼比 1
const OMEGA = (Math.PI * 2) / RESPONSE_S;
const DECELERATION = 0.99;                     // 放手後慣性的衰減率
const NEAR_ABOVE = 14, NEAR_BELOW = 64;        // 指的位置離邊緣這麼近（px）就踩上去
const SIDE_ROOM = 12;                          // 腳離邊緣兩端至少留這麼多 px

/** 走一格。速度沿用上一格，目標中途改變時會順順轉過去 */
export function advance({ pos, vel }: Motion, target: Point, { speed: maxSpeed, push }: Limits, dt: number): Motion {
  const want = { x: (target.x - pos.x) * OMEGA / 2, y: (target.y - pos.y) * OMEGA / 2 };
  const limit = Math.min(1, maxSpeed / Math.max(Math.hypot(want.x, want.y), 1e-6)), keep = Math.exp(-2 * OMEGA * dt);
  const change = { x: (want.x * limit - vel.x) * (1 - keep), y: (want.y * limit - vel.y) * (1 - keep) }, gain = Math.min(1, push * dt / Math.max(Math.hypot(change.x, change.y), 1e-6));
  const next = { x: vel.x + change.x * gain, y: vel.y + change.y * gain };
  return { pos: { x: pos.x + next.x * dt, y: pos.y + next.y * dt }, vel: next };
}

const FIELD_MS = 200;                          // 量一次用多久
let measured: { at: number; field: Field } | null = null;
/** 側欄在窄畫面隱藏時量到的寬度是 0 */
export function fieldOf(fresh = false): Field {
  const now = performance.now();
  if (!fresh && measured && now - measured.at < FIELD_MS) return measured.field;
  const boxes = (name: string): DOMRect[] => [...document.querySelectorAll(name)].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  const bars = boxes('.sticky').filter((r) => r.top <= 0 && r.width > innerWidth * 0.6);
  const field = { left: Math.max(0, ...boxes('.site-sidebar').map((r) => r.right)), right: document.documentElement.clientWidth, top: Math.max(0, ...bars.map((r) => r.bottom)) };
  measured = { at: now, field };
  return field;
}

/** 這一點有沒有被疊在 root 上面的固定元素蓋住，例如側欄、導覽列 */
export function isCovered({ x, y }: Point, root: Element): boolean {
  const level = Number(getComputedStyle(root).zIndex) || 0;
  const above = (el: Element | null): boolean => {
    if (!el) return false;
    const { position, zIndex } = getComputedStyle(el);
    return ((position === 'fixed' || position === 'sticky') && Number(zIndex) > level) || above(el.parentElement);
  };
  return document.elementsFromPoint(x, y).some((el) => !root.contains(el) && above(el));
}

/** 照放手的速度推算會滑到哪裡 */
export const project = (velocity: number): number => (velocity / 1000) * DECELERATION / (1 - DECELERATION);

const HEADING = 'h1, h2, h3, h4';
const SOLID = 'img, video, pre, table, figure, iframe';

/** 標題看得到的字頂與字寬；標題本身有框時用框的邊 */
const ledgeOf = (el: Element): Ledge | null => {
  const box = el.getBoundingClientRect(), css = getComputedStyle(el);
  const framed = parseFloat(css.borderTopWidth) > 0 || (css.backgroundColor !== 'rgba(0, 0, 0, 0)' && css.backgroundColor !== 'transparent');
  if (framed || el.matches(SOLID)) return { el, inset: 0, left: 0, right: box.width };
  if (!el.matches(HEADING)) return null;
  const range = document.createRange();
  range.selectNodeContents(el);
  const line = [...range.getClientRects()].find((r) => r.width > 0 && r.height > 0);
  if (!line) return null;
  const size = parseFloat(css.fontSize);
  return { el, inset: line.top - box.top + (line.height - size) / 2 + size * 0.08, left: line.left - box.left, right: line.right - box.left };
};

/** 腳要落在 feet 附近時，找最近的一條邊；沒有就回傳 null，站在平地 */
export function findLedge(feet: Point, skip: Element): Ledge | null {
  const seen = new Set<Element>();
  for (let dy = -NEAR_ABOVE; dy <= NEAR_BELOW + 8; dy += 8) document.elementsFromPoint(feet.x, feet.y + dy).forEach((el) => seen.add(el));
  const fits = [...seen].filter((el) => !skip.contains(el) && !el.contains(skip) && !el.closest('nav, header')).flatMap((el) => {
    const ledge = ledgeOf(el);
    if (!ledge) return [];
    const box = el.getBoundingClientRect(), gap = box.top + ledge.inset - feet.y;
    const inside = feet.x >= box.left + ledge.left - SIDE_ROOM && feet.x <= box.left + ledge.right + SIDE_ROOM && ledge.right - ledge.left > SIDE_ROOM * 3;
    return inside && gap >= -NEAR_ABOVE && gap <= NEAR_BELOW ? [{ ledge, gap }] : [];
  });
  return fits.sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap))[0]?.ledge ?? null;
}

const BUSY = 'a, button, input, textarea, select, option, label, summary, audio, video, img, svg, canvas, iframe, pre, code, table, nav, dialog, [role="button"], [role="link"], [contenteditable], [tabindex]';

/** 這個位置是不是空白：不在連結、按鈕、欄位、圖片上，也沒有壓到文字 */
export function isBlank(target: EventTarget | null, { x, y }: Point): boolean {
  if (!(target instanceof Element) || target.closest(BUSY)) return false;
  const texts = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    if (!node.nodeValue?.trim()) continue;
    range.selectNodeContents(node);
    if ([...range.getClientRects()].some((r) => x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 2 && y <= r.bottom + 2)) return false;
  }
  return true;
}
