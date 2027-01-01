// 在角色身上：短按是「戳一下」，按住移動是「拎起來」，手指小幅來回是「搓」。滑鼠、觸控、筆共用一套 Pointer Events。
const LIFT = { mouse: 6, touch: 20, pen: 12 };       // 離按下的位置超過這個距離（px）就拎起來
const LIFT_MS = 260, STEADY = 8;                     // 按著不動這麼久（毫秒）也拎起來；移動不到 STEADY px 算不動
const RUB = { path: 46, turns: 3 };                  // 還沒拎起來之前，來回幾次、總共移動多少 px 算搓
const REACH = { mouse: 3, touch: 14, pen: 8 };       // 沒點準時，往外找最近部位的半徑（px）
const HOLD_MS = 350;                                 // 按住超過這個時間，放開也不算戳
const KEEP_MS = 400;                                 // 移動的紀錄留多久
const SPEED_MS = 80, SLICES = 5, FEWEST = 3;        // 放手速度看最後這段時間，切成幾段；裡面不到 FEWEST 筆移動就當作沒有速度
const WALL_MS = 150;                                 // 滑鼠頂到畫面邊緣後不會再動，這麼久以內放手，速度從頂到的那一刻往前算
const SWING_MS = 16, GAP_MS = 30;                    // 量這一甩拉了多遠時，每段多長；兩筆移動隔超過 GAP_MS 就不算連續
const FACE = [661, 380], HEAD_WIDTH = 450;           // 臉的中心與頭寬，骨架座標

/** 戳到這些部位時播放的反應 */
const REACT = { handL: 'pokeL', handR: 'pokeR', head: 'pokeHead', belly: 'pokeBelly', footL: 'stompL', footR: 'stompR' };
const partOf = ({ name, part, limb }) => {
  if (limb) return `hand${limb}`;
  if (part === 'head' || /^(hair_long|lock_|tail_|tie_)/.test(name)) return 'head';
  if (name === 'torso' || name === 'scarf_front' || name === 'skirt' || name === 'neckline' || name === 'gaiter') return 'belly';
  const leg = /^(leg|shoe|shank)_([LR])$/.exec(name);
  return leg ? `foot${leg[2]}` : null;
};

/** 點到的位置與部位。點在身體外面時，往外一圈一圈找 */
const probe = (rig, st, x, y, reach) => {
  const rings = [[0, 0], ...[0.5, 1].flatMap((k) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * reach * k, Math.sin(i * Math.PI / 4) * reach * k]))];
  for (const [dx, dy] of rings) { const hit = rig.hit(x + dx, y + dy, st); if (hit) return hit; }
  return null;
};

/** trail 在 t 這一刻的位置，兩筆之間照比例 */
const whereAt = (trail, t) => {
  const i = trail.findIndex((p) => p.t >= t);
  if (i < 1) return trail.at(i);
  const a = trail[i - 1], b = trail[i], k = (t - a.t) / (b.t - a.t);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
};
/** 放手的速度（px／秒）與這一甩的距離：速度是最後 SPEED_MS 的平均，但不超過各段速度的中位數，單一兩點的跳動才不算。時間都是事件發生的時間 */
const speedOf = (trail, now, kind) => {
  const wide = document.documentElement.clientWidth, walls = kind === 'mouse' ? [(p) => p.x <= 4, (p) => p.y <= 4, (p) => p.x >= wide - 4] : [];
  // 從哪一筆開始一直頂著邊緣；可能同時頂著兩邊，取先頂到的
  const hits = walls.filter((at) => at(trail.at(-1))).map((at) => trail[trail.findLastIndex((p) => !at(p)) + 1].t).filter((t) => now - t <= WALL_MS);
  const end = Math.min(now, ...hits), start = end - SPEED_MS;
  if (trail.filter((p) => p.t > start && p.t <= end).length < FEWEST) return { vx: 0, vy: 0, swing: 0 };
  const at = Array.from({ length: SLICES + 1 }, (_, i) => whereAt(trail, start + (SPEED_MS * i) / SLICES)), dx = at[SLICES].x - at[0].x, dy = at[SLICES].y - at[0].y, far = Math.hypot(dx, dy);
  if (far < 1) return { vx: 0, vy: 0, swing: 0 };
  const along = at.slice(1).map((p, i) => ((p.x - at[i].x) * dx + (p.y - at[i].y) * dy) / far).sort((a, b) => a - b), k = Math.min(1, Math.max(0, along[SLICES >> 1] * SLICES / far));
  const v = { vx: (dx * k * 1000) / SPEED_MS, vy: (dy * k * 1000) / SPEED_MS };
  return { ...v, swing: swingOf(trail, end, v) };
};

/** 放手前連續都在快速移動的距離，px：從 end 往回一段一段看，慢到放手速度的一半或中間斷掉就停 */
const swingOf = (trail, end, { vx, vy }) => {
  const speed = Math.hypot(vx, vy), broken = trail.findLastIndex((p, i) => i > 0 && p.t - trail[i - 1].t > GAP_MS), since = trail[Math.max(0, broken)].t;
  if (!speed) return 0;
  const along = Array.from({ length: Math.max(0, Math.floor((end - since) / SWING_MS)) }, (_, i) => {
    const a = whereAt(trail, end - SWING_MS * (i + 1)), b = whereAt(trail, end - SWING_MS * i);
    return ((b.x - a.x) * vx + (b.y - a.y) * vy) / speed;
  });
  const slow = along.findIndex((d) => d < (speed * SWING_MS) / 2000);
  return along.slice(0, slow < 0 ? along.length : slow).reduce((sum, d) => sum + d, 0);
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
 *   onLift?: (at: { x: number, y: number, kind: string }) => void, onCarry?: (at: { x: number, y: number }) => void, onRelease?: (at: { x: number, y: number, vx: number, vy: number, swing: number } | null) => void }} options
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
    // 在別的地方放開了左鍵，網頁沒有收到
    if (press.kind === 'mouse' && !(e.buttons & 1)) { end(e); return; }
    const last = press.trail.at(-1), dx = e.clientX - last.x, dy = e.clientY - last.y, step = Math.hypot(dx, dy);
    // 頁面忙的時候瀏覽器會把好幾筆移動併成一筆，拆開來放手速度才準
    const passed = e.getCoalescedEvents?.() ?? [];
    press.trail = [...press.trail, ...(passed.length ? passed : [e]).map((q) => ({ x: q.clientX, y: q.clientY, t: q.timeStamp }))].filter((p) => e.timeStamp - p.t < KEEP_MS);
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
    const { lifted, rubbed, hit, at } = press, dropped = e.type === 'pointerup', thrown = speedOf(press.trail, e.timeStamp, press.kind);
    press = null; tapped = performance.now();
    target()?.actor.look(0, 0, false);
    if (lifted) onRelease?.(dropped ? { x: e.clientX, y: e.clientY, ...thrown } : null);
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
