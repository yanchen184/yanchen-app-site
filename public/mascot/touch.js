// 在角色身上：短按是「戳一下」，按住移動是「拎起來」，手指小幅來回是「搓」。滑鼠、觸控、筆共用一套 Pointer Events。
const LIFT = { mouse: 6, touch: 20, pen: 12 };       // 離按下的位置超過這個距離（px）就拎起來
const LIFT_MS = 260, STEADY = 8;                     // 按著不動這麼久（毫秒）也拎起來；移動不到 STEADY px 算不動
const RUB = { path: 46, turns: 3 };                  // 還沒拎起來之前，來回幾次、總共移動多少 px 算搓
const REACH = { mouse: 3, touch: 14, pen: 8 };       // 沒點準時，往外找最近部位的半徑（px）
const HOLD_MS = 350;                                 // 按住超過這個時間，放開也不算戳
const TRAIL = 40;                                    // 最多記幾筆移動
const RECENT_MS = 100;                               // 放手速度看最後這段時間
const RUN_MS = 40;                                   // 一截至少這麼長
const STILL_MS = 100;                                // 最後一次移動到放手超過這麼久，就是停住了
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

/** 眼睛和頭轉向畫面上的一點。soft 是平常跟著游標看：轉得比較慢，游標靠近時轉得少；low 是頭比站著低多少，骨架單位 */
export const aimAt = ({ rig, actor }, x, y, { soft = false, low = 0 } = {}) => {
  const at = rig.locate(FACE[0], FACE[1] + low), wide = HEAD_WIDTH * at.scale * (soft ? 1.6 : 0.9), dx = x - at.x, dy = y - at.y;
  actor.look(lean(dx, wide, dx < 0 ? at.x : innerWidth - at.x), lean(dy, wide, dy < 0 ? at.y : innerHeight - at.y), true, soft);
};

/**
 * @param {HTMLElement} el 接收手勢的元素
 * @param {{ target: () => ({ rig: object, actor: object } | null), locked?: () => boolean, onPoke: (act: string | null) => void, onRub?: () => void,
 *   onLift?: (at: { x: number, y: number, kind: string }) => void, onCarry?: (at: { x: number, y: number }) => void, onRelease?: (at: { x: number, y: number, vx: number, vy: number } | null) => void }} options
 * onPoke 的 act 是 null 時，代表點到角色旁邊；點到沒有專屬反應的部位是 'joy'。onRelease 收到 null 是手勢被系統取消。
 */
export function attachTouch(el, { target, locked = () => false, onPoke, onRub, onLift, onCarry, onRelease }) {
  let press = null, tapped = -Infinity, timer = 0;

  const aim = (x, y) => aimAt(target(), x, y);
  const lift = () => {
    if (!press?.hit || press.lifted || press.rubbed) return;
    press.lifted = true;
    target()?.actor.look(0, 0, false);
    onLift?.({ x: press.trail.at(-1).x, y: press.trail.at(-1).y, kind: press.kind });
  };
  /** 放手的速度：最後 RECENT_MS 裡最快的一截，放手前手慢下來一下也算數。停住一會才放手就沒有慣性 */
  const speed = (now) => {
    const { trail } = press, last = trail.at(-1), near = trail.findIndex((p) => last.t - p.t <= RECENT_MS), from = trail.slice(Math.max(0, near - 1));
    if (now - last.t > STILL_MS) return { vx: 0, vy: 0 };
    const runs = from.flatMap((a, i) => from.slice(i + 1).filter((z) => z.t - a.t >= RUN_MS && z.t - a.t <= RECENT_MS * 2).map((z) => ({ vx: (z.x - a.x) * 1000 / (z.t - a.t), vy: (z.y - a.y) * 1000 / (z.t - a.t) })));
    return runs.reduce((best, v) => (Math.hypot(v.vx, v.vy) > Math.hypot(best.vx, best.vy) ? v : best), { vx: 0, vy: 0 });
  };

  const down = (e) => {
    if (press || !e.isPrimary || e.button !== 0 || !target() || locked()) return;
    const { rig, actor } = target(), hit = probe(rig, actor.st, e.clientX, e.clientY, REACH[e.pointerType] ?? REACH.touch);
    if (!hit && e.pointerType !== 'mouse') return;
    press = { id: e.pointerId, kind: e.pointerType, x: e.clientX, y: e.clientY, at: performance.now(), hit, path: 0, turns: 0, way: [0, 0], lifted: false, rubbed: false, trail: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }] };
    el.setPointerCapture(e.pointerId);
    if (hit) actor.press(hit.x, hit.y);
    aim(e.clientX, e.clientY);
    timer = setTimeout(() => { if (press && press.path < STEADY) lift(); }, LIFT_MS);
  };
  const move = (e) => {
    if (press?.id !== e.pointerId) return;
    const last = press.trail.at(-1), dx = e.clientX - last.x, dy = e.clientY - last.y, step = Math.hypot(dx, dy);
    // 頁面忙的時候瀏覽器會把好幾筆移動併成一筆，拆開來放手速度才準
    const passed = e.getCoalescedEvents?.() ?? [];
    press.trail = [...press.trail, ...(passed.length ? passed : [e]).map((q) => ({ x: q.clientX, y: q.clientY, t: q.timeStamp }))].slice(-TRAIL);
    press.path += step;
    if (press.lifted) { onCarry?.({ x: e.clientX, y: e.clientY }); return; }
    if (step > 1.5) { if (dx * press.way[0] + dy * press.way[1] < 0) press.turns += 1; press.way = [dx, dy]; }
    aim(e.clientX, e.clientY);
    if (!press.rubbed && press.kind !== 'mouse' && press.turns >= RUB.turns && press.path > RUB.path) { press.rubbed = true; onRub?.(); }
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > (LIFT[press.kind] ?? LIFT.touch)) lift();
  };
  const end = (e) => {
    if (press?.id !== e.pointerId) return;
    clearTimeout(timer);
    const { lifted, rubbed, hit, at } = press, { vx, vy } = speed(e.timeStamp), dropped = e.type === 'pointerup';
    press = null; tapped = performance.now();
    target()?.actor.look(0, 0, false);
    if (lifted) onRelease?.(dropped ? { x: e.clientX, y: e.clientY, vx, vy } : null);
    else if (!rubbed && dropped && tapped - at < HOLD_MS) onPoke(hit ? REACT[partOf(hit)] || 'joy' : null);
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
