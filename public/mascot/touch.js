// 按住拖曳是「看過來」，短按是「戳一下」。滑鼠、觸控、筆共用一套 Pointer Events。
const SLOP = { mouse: 5, touch: 10, pen: 8 };        // 移動超過這個距離（px）就算拖曳
const REACH = { mouse: 3, touch: 14, pen: 8 };       // 沒點準時，往外找最近部位的半徑（px）
const HOLD_MS = 350;                                 // 按住超過這個時間，放開也不算戳
const RECENT_MS = 100;                               // 放手速度取最後這段時間的移動
const FACE = [661, 380], HEAD_WIDTH = 450;           // 臉的中心與頭寬，骨架座標

/** 戳到這些部位時播放的反應 */
const REACT = { handL: 'pokeL', handR: 'pokeR', head: 'pokeHead', belly: 'pokeBelly', footL: 'stompL', footR: 'stompR' };
const partOf = ({ name, part, limb }) => {
  if (limb) return `hand${limb}`;
  if (part === 'head' || name === 'hair_long') return 'head';
  if (name === 'torso' || name === 'scarf_front' || name === 'skirt') return 'belly';
  const leg = /^(leg|shoe)_([LR])$/.exec(name);
  return leg ? `foot${leg[2]}` : null;
};

/** 點到的位置與部位。點在身體外面時，往外一圈一圈找 */
const probe = (rig, st, x, y, reach) => {
  const rings = [[0, 0], ...[0.5, 1].flatMap((k) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * reach * k, Math.sin(i * Math.PI / 4) * reach * k]))];
  for (const [dx, dy] of rings) { const hit = rig.hit(x + dx, y + dy, st); if (hit) return hit; }
  return null;
};

/** 差距換成 -1～1：靠近時跟得緊，越遠越推不動。room 是到畫面邊緣的距離，貼邊站時也轉得到底 */
const lean = (d, wide, room) => { const r = Math.max(8, Math.min(wide, room * 0.55)); return d / Math.hypot(d, r); };

/**
 * @param {HTMLElement} el 接收手勢的元素
 * @param {{ target: () => ({ rig: object, actor: object } | null), locked?: () => boolean, onGrab?: () => void, onPoke: (act: string | null) => void,
 *   onAim?: (at: { x: number, y: number }) => void, onDrop?: (at: { x: number, y: number, vx: number, vy: number } | null) => void }} options
 * onPoke 的 act 是 null 時，代表點到沒有定義反應的地方。onDrop 收到 null 是手勢被系統取消。
 */
export function attachTouch(el, { target, locked = () => false, onGrab, onPoke, onAim, onDrop }) {
  let press = null, tapped = -Infinity;

  const aim = (x, y) => {
    const { rig, actor } = target(), at = rig.locate(...FACE), wide = HEAD_WIDTH * at.scale * 0.9, dx = x - at.x, dy = y - at.y;
    actor.look(lean(dx, wide, dx < 0 ? at.x : innerWidth - at.x), lean(dy, wide, dy < 0 ? at.y : innerHeight - at.y));
  };
  const speed = () => {
    const last = press.trail.at(-1), first = press.trail.find((p) => last.t - p.t <= RECENT_MS) || last, dt = (last.t - first.t) / 1000;
    // 停住一會才放手就沒有慣性
    return dt > 0 && performance.now() - last.t < 60 ? { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt } : { vx: 0, vy: 0 };
  };

  const down = (e) => {
    if (press || !e.isPrimary || e.button !== 0 || !target() || locked()) return;
    const { rig, actor } = target(), hit = probe(rig, actor.st, e.clientX, e.clientY, REACH[e.pointerType] ?? REACH.touch);
    if (!hit && e.pointerType !== 'mouse') return;
    press = { id: e.pointerId, kind: e.pointerType, x: e.clientX, y: e.clientY, at: performance.now(), hit, moved: false, trail: [{ x: e.clientX, y: e.clientY, t: performance.now() }] };
    el.setPointerCapture(e.pointerId);
    if (hit) actor.press(hit.x, hit.y);
    aim(e.clientX, e.clientY);
  };
  const move = (e) => {
    if (press?.id !== e.pointerId) return;
    press.trail = [...press.trail.slice(-12), { x: e.clientX, y: e.clientY, t: performance.now() }];
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > (SLOP[press.kind] ?? SLOP.touch)) { press.moved = true; onGrab?.(); }
    aim(e.clientX, e.clientY);
    if (press.moved) onAim?.({ x: e.clientX, y: e.clientY });
  };
  const end = (e) => {
    if (press?.id !== e.pointerId) return;
    const { moved, hit, at } = press, { vx, vy } = speed(), dropped = e.type === 'pointerup';
    press = null; tapped = performance.now();
    target()?.actor.look(0, 0, false);
    if (moved) onDrop?.(dropped ? { x: e.clientX, y: e.clientY, vx, vy } : null);
    else if (dropped && tapped - at < HOLD_MS) onPoke(hit && REACT[partOf(hit)] || null);
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  // 按在吉祥物身上才擋住捲動；同一塊區域的空白處照常捲
  el.addEventListener('touchstart', (e) => {
    const { clientX, clientY } = e.changedTouches[0], now = target();
    if (now && e.cancelable && !locked() && probe(now.rig, now.actor.st, clientX, clientY, REACH.touch)) e.preventDefault();
  }, { passive: false });
  el.addEventListener('contextmenu', (e) => { if (press) e.preventDefault(); });
  // 鍵盤與輔助工具觸發的點擊沒有位置
  el.addEventListener('click', () => { if (performance.now() - tapped > 500 && target() && !locked()) onPoke(null); });

  return { get held() { return press !== null; } };
}
