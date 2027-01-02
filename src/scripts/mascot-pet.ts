/**
 * 內頁吉祥物對手勢的反應：拎起來、甩暈、丟出去、繞圈、撲游標、搓、連點、趴底邊、探頭、睡著與叫醒。
 * 角色載入後才下載。目前在做哪個動作就是狀態，動作本身在 public/mascot/antics.js。
 */
import { fieldOf, findLedge, isBlank, type Ledge, type Point } from './mascot-move';
import { createSenses } from './mascot-senses';

interface Mesh { name: string }
interface Rig { draw(st: unknown, only?: (m: Mesh) => boolean): void; setView(view: readonly number[]): void; joints(): number[][] }
interface Actor { st: unknown; look(x: number, y: number, on?: boolean): void; drive(dx: number, dy: number, facing: number): void }
interface Cue {
  angle: number; swing: number; lag: number; spin: number; dir: number; woozy: number; lay: number; tuck: number; out: number; wall: number;
  look: [number, number]; seated: boolean; fall: number; hurt: number;
}
/** middle 是趴平時 MIDDLE 在哪裡、hand 是往前伸的手在哪裡，以朝右為準；其餘是趴下走到第幾秒 */
interface Antics { cue: Cue; LYING: { angle: number; middle: [number, number]; hand: [number, number] }; LAID_AT: number; SQUAT_AT: number; STANDING_AT: number }
/** side、rise 是從頭的中心往旁邊、往上多遠冒出來；at 是冒出來那一刻的位置 */
interface Heart { age: number; size: number; side: number; rise: number; at: Point | null }
interface Fx {
  only(st: unknown): ((m: Mesh) => boolean) | undefined;
  headAt(rig: Rig): Point;
  paint(canvas: HTMLCanvasElement, rig: Rig, st: unknown, t: number, hearts: (Point & { age: number; size: number })[]): void;
}

/** 網站那邊提供的位置與動作控制 */
export interface PetHost {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  base: string;
  rig: Rig;
  actor: Actor;
  acts: Record<string, { dur: number }>;
  view: readonly [number, number, number, number];
  act(): string;
  /** 正在走去某個地方 */
  going(): boolean;
  play(name: string): void;
  pos(): Point;
  size(): { w: number; h: number };
  home(): Point;
  /** 直接換位置 */
  place(pos: Point): void;
  /** 停在目前位置並記住；有 ledge 就踩上去 */
  settle(ledge: Ledge | null): void;
  /** 放掉正在走的目標與腳下的邊 */
  loose(): void;
  walkTo(at: Point, then?: () => void): void;
  sharpness(): number;
}
export interface Release extends Point { vx: number; vy: number; swing: number }
export interface Pet {
  /** 走一格。回傳 true 代表位置由這裡控制 */
  step(dt: number, t: number): boolean;
  draw(t: number): void;
  resize(): void;
  /** 目前的動作做完之後接什麼；null 是沒有意見 */
  next(): string | null;
  /** 這個動作看起來是靜止的，可以少畫幾格 */
  calm(): boolean;
  /** 正在回應手勢，別的動作不要插進來 */
  busy(): boolean;
  /** 戳了一下。回傳 true 代表這裡處理了 */
  poke(name: string | null): boolean;
  rub(): void;
  lift(at: Point & { kind: string }): void;
  carry(at: Point): void;
  release(at: Release | null): void;
  pounce(at: Point): boolean;
  reset(): void;
  /** 正在躲貓貓：躲在邊外，或正要走出去 */
  hiding(): boolean;
}

// 骨架座標。UNIT 是外框寬度對應的長度，外框左邊是 LEFT，底邊是 BOTTOM
const UNIT = 910, LEFT = 215, BOTTOM = 1254, FEET: Point = { x: 665, y: 1242 }, GRIP: Point = { x: 661, y: 230 }, MIDDLE: Point = { x: 669, y: 760 };
const STAGE = [-700, -900, 2730, 2730] as const;     // 翻滾、趴下、探頭時要畫的範圍
const HIPS: Point = { x: 670, y: 858 }, HIPS_TO_CHEST = Math.atan2(-9, 75);      // 站著時髖部的骨頭在哪裡、胸口在它的哪個方向
const SWAY = 430;                                   // 暈的時候，身體離腳底中心最多晃多遠
const SPREAD = { front: 860, back: 450 };            // 趴下的過程中，身體往前、往後最多佔多少
// 身體的外框，以 MIDDLE 為原點。FLYING 是在空中張開手腳；HANGING 是被拎著，留了落下時手張開的寬度
const pair = (x: number, y: number): Point[] => [{ x: -x, y }, { x, y }];
const FLYING: readonly Point[] = [...pair(60, -690), ...pair(215, -580), ...pair(400, 90), ...pair(320, 330), ...pair(200, 400)];
const HANGING: readonly Point[] = [...pair(60, -690), ...pair(330, -560), ...pair(330, -100), ...pair(110, 482)];

// 時間是秒、距離是 px、速度是 px／秒。桌機角色高 208px，縮小時速度門檻跟著調低
const TALL = 208, GRAVITY = 14, SWING_PULL = 46, SWING_DRAG = 4.2, SWING_MAX = 1.2;
const SWING_SPEED = 520, SHAKE = 0.17, SHAKE_FADE = 0.12;       // 每次快速換方向累積 SHAKE，到 1 就暈
// 放手速度往旁邊與往上的部分，到飛出畫面那條線的 THROW 倍才是丟，不然都是放下
const THROW = 0.3;
const SOFTEST = 1200, LAUNCH = 3400;                           // 丟出去的最低、最高速度。LAUNCH 在 60 格時一格約 57 px，看得清楚
// 飛出畫面的線：放手速度要超過，而且這麼快的移動連續 HARD_S 秒（用距離算）。滑鼠是每秒幾個螢幕寬，收在 HARD_MOUSE 之內；手指與筆是 HARD_TOUCH。沒到線的一律撞牆彈回
const HARD_SCREENS = 8, HARD_MOUSE = [12000, 24000], HARD_TOUCH = 8000, HARD_S = 0.0875;
const STEEP = 2.2, DOWNWARD = 0.6;                             // 往上比往旁邊多幾倍算往上丟；往下超過往旁邊的幾倍就不會出去
const PEEK_AT = 1.1, GLANCE_S = 1.3, FALL_AT = 0.9;             // 從放手算起幾秒開始探頭、探多久、幾秒從上面掉下來
const FULL = 0.75, DAZED = 0.75;                               // 力道 0～1：放手速度從 SOFTEST 到那條線的 FULL 倍；超過 DAZED，落地後會暈
const HITS = [2, 4], LAND_S = 2;                               // 最輕、最用力時撞幾下（含最後落地彈起）；從放手算起幾秒內要落地
const STICK_S = 0.12, SPRING = [0.6, 0.78], CEILING = [0.4, 0.55], BUMP = 0.25;     // 貼在牆上多久；最輕、最用力時，左右邊與上緣彈回來剩多少速度
const FALL_S = 0.72;                                           // 畫面比他高很多時重力加大，從頂端掉到底最多幾秒
const TUMBLE = [3, 7];                                         // 最輕、最用力時，翻滾至少每秒轉多少弧度
const FLAT = [0.1, 0.36];                                      // 撞上去的速度從 0 到 LAUNCH，壓扁多少
const BOUNCE = 0.5, HOP = [430, 800], HOP_S = 0.45, LEAST_S = 0.2;       // 落地彈起剩多少速度；最後一次彈起的速度範圍與大約幾秒；中間的彈起少於 LEAST_S 秒就直接當最後一次
const WATCH_ANGLE = 4.2, DIZZY_ANGLE = Math.PI * 8, LOST_AFTER = 0.28, AWAY_S = 0.6;       // 角色站在角落，繞圈時游標會短暫跑出視窗
const FIDGET_S = 0.3, NEAR = 1.9;                              // 抖多久、離身體中心幾個身高的一半以內
const ANGRY_CLICKS = 3.3, CLICK_FADE = 0.7;
const MARGIN = 4;            // 趴著時離畫面左右邊至少多遠
const EDGE = 4, CLEAR = 80, FLOOR = 10, EDGE_S = 0.9, FLOOR_S = 0.7, LURK_S = 2.5, QUIET_S = 5;        // 游標離視窗邊緣多近、停多久；被拎過、丟過之後站好 QUIET_S 秒才會再躲
const MAX_PASSED = 30;       // 一格之內最多記這麼多筆游標位置
const LOAF_LOOK_S = 4.5, LOAF_LOOK = 0.4; // 趴著時每隔多久看一次游標、其中看多久的比例
const SIT_S = 9, TIDY_S = 26, NAP_S = 40, WAKE_MOVE = 60, STARTLE_SPEED = 700, STARTLE_SCROLL = 2200;
const MOVING_S = 0.5, MOVING_PACE = 0.5;                       // 游標停下不到 MOVING_S 算還在動，這時坐下與睡著的計時只走一半
const LULL_S = 1, DEEP_S = 5;                                  // 睡著後游標要先停過 LULL_S，再動才會醒；停過 DEEP_S 才會被嚇醒
const SCROLL_QUIET_MS = 500, SHOWN_S = 5;
const HANDLED = new Set(['held', 'fly', 'drop', 'pounce', 'loaf', 'peek']);
const WIDE = new Set([...HANDLED, 'land', 'flop', 'getup', 'caught', 'crouch', 'dizzy', 'walk', 'run']);      // 往上走時，踩住的腳會低於外框
const RESTING = new Set(['idle', 'sit']);
const DROWSY = new Set(['idle', 'sitdown', 'sit', 'groom', 'yawn', 'sleep']);
const TOSSED = new Set(['held', 'fly', 'drop', 'land', 'flop', 'getup', 'dizzy']);
const CALM = new Set(['idle', 'sit', 'sleep', 'loaf', 'peek']);
const FIRM = new Set(['held', 'fly', 'drop', 'land', 'flop', 'getup', 'dizzy', 'angry', 'pounce', 'caught', 'crouch', 'peek', 'startle']);

const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const turn = (p: Point, r: number): Point => ({ x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) });
const add = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });

/** 撞到牆或地面：先貼著壓扁，STICK_S 之後以 back 的速度彈開，再晃一下 */
interface Crash { t: number; axis: 'x' | 'y'; line: number; size: number; back: Point; spin: number }

/** 被丟出畫面：way 是從左、右（-1、1）還是上緣（0）出去，t 從放手算起 */
interface Trip { t: number; way: number; phase: 'out' | 'gone' | 'back' }

/** 很用力丟的時候從哪一邊出去；往下丟是 null */
const exitOf = ({ x, y }: Point): number | null => (y > Math.abs(x) * DOWNWARD ? null : -y > Math.abs(x) * STEEP ? 0 : Math.sign(x));

export async function createPet(host: PetHost): Promise<Pet> {
  const [{ cue, LYING, LAID_AT, SQUAT_AT, STANDING_AT }, fx] = await Promise.all([
    import(/* @vite-ignore */ `${host.base}antics.js`) as Promise<Antics>,
    import(/* @vite-ignore */ `${host.base}fx.js`) as Promise<Fx>,
  ]);
  const { root, canvas, rig, actor, acts } = host, senses = createSenses();
  // 校正用：網址帶 ?throw=1 才載入，每次放手顯示離飛出去的線多近
  const meter = new URLSearchParams(location.search).get('throw') === '1' ? (await import('./mascot-meter')).createMeter() : null;
  const layer = canvas.cloneNode() as HTMLCanvasElement;
  canvas.after(layer);

  const cursor = { x: -1e4, y: -1e4, inside: false, pressed: false, target: null as EventTarget | null, leftAt: -1e4 };
  const present = (): boolean => cursor.inside || clock - cursor.leftAt < AWAY_S;
  let passed: Point[] = [], outside = true, wide = false, hearts: Heart[] = [], queue: string[] = [], clock = 0;
  let still = 0, unmoved = 0, lull = 0, travelled = 0, slept: Point | null = null, tidied = false, clicks = 0, cooldown = 0, scrolledAt = -1e4, lastScroll = scrollY, scrollSpeed = 0;
  let swingMax = SWING_MAX, layNext = false, lowered = 0, hand: Point = { x: 0, y: 0 }, before: Point = hand, slack: Point = { x: 0, y: 0 }, pull: Point = { x: 0, y: 0 }, lagSpeed = 0, swung = 0, shaken = 0, whirled = 0, heading: number | null = null, kind = 'mouse';
  let vel: Point = { x: 0, y: 0 }, spin = 0, power = 0, flown = 0, hits = 0, bounced = false, tucking = 0, floor = 0, ledge: Ledge | null = null, lost = false, crash: Crash | null = null;
  let trip: Trip | null = null;
  let watched = 0, quiet = 0, orbit: { t: number; at: Point; way: number } | null = null;
  let from: Point = { x: 0, y: 0 }, to: Point = { x: 0, y: 0 }, origin: Point | null = null;
  let edgeTime = 0, floorTime = 0, shown = 0, leaving = false, dragged = false, sneaking = false, lurked = false, tossedAt = -1e4, prey: Point | null = null;

  // ── 座標 ──
  const unit = (): number => host.size().w / UNIT;
  const scale = (): number => clamp(host.size().h / TALL, 0.62, 1);
  /** 骨架座標 → 相對外框左上角的 px */
  const inBox = (p: Point): Point => ({ x: (p.x - LEFT) * unit(), y: host.size().h - (BOTTOM - p.y) * unit() });
  const boxFor = (at: Point, p: Point): Point => add(at, inBox(p), -1);
  const middle = (): Point => add(host.pos(), inBox(MIDDLE));
  const wideOf = (): number => fieldOf().right, leftOf = (): number => fieldOf().left, halfway = (): number => (leftOf() + wideOf()) / 2;
  const footing = (): number => host.home().y;       // 站在底邊時外框的上緣

  /** 身體轉了 angle 時，四邊離 MIDDLE 多遠（px） */
  const reach = (angle: number, hull: readonly Point[]): { left: number; right: number; top: number; bottom: number } => {
    const at = hull.map((p) => turn(p, angle)), xs = at.map((p) => p.x * unit()), ys = at.map((p) => p.y * unit());
    return { left: -Math.min(...xs), right: Math.max(...xs), top: -Math.min(...ys), bottom: Math.max(...ys) };
  };
  /** 把身體中心收進左右邊與上緣之內 */
  const keepIn = (at: Point, angle: number, hull: readonly Point[] = HANGING): Point => {
    const { left, right, top } = reach(angle, hull);
    return { x: clamp(at.x, leftOf() + left, wideOf() - right), y: Math.max(at.y, fieldOf().top + top) };
  };

  const setStage = (on: boolean): void => {
    if (on === wide) return;
    wide = on;
    const [x, y, w, h] = on ? STAGE : host.view, style = on ? { left: `${(x - LEFT) * unit()}px`, top: 'auto', bottom: `${(BOTTOM - y - h) * unit()}px`, width: `${w * unit()}px`, height: `${h * unit()}px` } : { left: '', top: '', bottom: '', width: '', height: '' };
    for (const el of [canvas, layer]) Object.assign(el.style, style);
    rig.setView([x, y, w, h]);
    resize();
  };
  const resize = (): void => {
    const d = host.sharpness();
    for (const el of [canvas, layer]) { el.width = Math.round(el.clientWidth * d); el.height = Math.round(el.clientHeight * d); }
    delete layer.dataset.clean;
  };

  const play = (name: string, ...then: string[]): void => { queue = then; host.play(name); };
  const love = (n = 5): void => { hearts = [...hearts, ...Array.from({ length: n }, (_, i) => ({ age: -0.13 * i, side: [-225, 230, -250, 205, -195][i % 5], rise: [60, 100, 10, 150, 130][i % 5], size: 0.8 + 0.25 * ((i * 7) % 3) / 2, at: null }))]; };
  const wake = (): void => { still = 0; tidied = false; slept = null; };

  // ── 拎著 ──
  const lift = (at: Point & { kind: string }): void => {
    const pos = host.pos();
    host.loose(); stopOrbit(); layNext = false;
    actor.look(0, 0, false);
    wake(); clicks = 0; origin = null; kind = at.kind; leaving = false; crash = null; cue.hurt = 0; sneaking = false; trip = null;
    hand = at; before = at;
    slack = add(add(pos, inBox(GRIP)), at, -1);
    // 身體躺著時從現在的角度與位置拉起來
    const [, hips, chest] = rig.joints(), tilt = Math.atan2(chest[0] - hips[0], hips[1] - chest[1]) - HIPS_TO_CHEST, angle = Math.abs(tilt) > 0.3 ? tilt : 0;
    if (angle) slack = add(add(pos, inBox(add({ x: hips[0], y: hips[1] }, turn(add(GRIP, HIPS, -1), angle)))), at, -1);
    swingMax = Math.max(SWING_MAX, Math.abs(angle));
    pull = { x: 0, y: 0 }; swung = 0; shaken = 0; whirled = 0; heading = null; lagSpeed = 0;
    Object.assign(cue, { angle, swing: 0, lag: 0, lay: 0, tuck: 0, out: 0, woozy: cue.woozy >= 1 ? 1 : 0 });
    play('held');
  };
  /** 拎著的時候抓的地方與身體中心在哪裡。碰到畫面邊緣或地面就貼著，不跟著手出去 */
  const hang = (): { grip: Point; body: Point } => {
    const grip = add(hand, slack), arm = turn({ x: MIDDLE.x - GRIP.x, y: MIDDLE.y - GRIP.y }, cue.angle), body = add(grip, arm, unit()), kept = keepIn(body, cue.angle);
    const lowest = footing() + inBox(FEET).y, at = add(grip, add(kept, body, -1)), up = Math.max(0, kept.y + reach(cue.angle, HANGING).bottom - lowest);
    lowered = up;
    return { grip: { x: at.x, y: at.y - up }, body: { x: kept.x, y: kept.y - up } };
  };
  const hold = (dt: number): void => {
    const ease = Math.exp(-dt * 13), follow = 1 - Math.exp(-dt * 26), raw = { x: (hand.x - before.x) / dt, y: (hand.y - before.y) / dt };
    before = hand;
    const v = { x: pull.x + (raw.x - pull.x) * follow, y: pull.y + (raw.y - pull.y) * follow }, push = clamp((v.x - pull.x) / dt, -16000, 16000), { h } = host.size();
    slack = { x: slack.x * ease, y: slack.y * ease };
    host.place(boxFor(hang().grip, GRIP));
    swingMax = Math.max(SWING_MAX, swingMax - dt * 2);
    // 身體是被手拖著的單擺，分小步算才穩
    for (let i = 0; i < 5; i++) {
      const s = dt / 5;
      cue.swing += (-SWING_PULL * Math.sin(cue.angle) + push / (h * 0.42) * Math.cos(cue.angle) - SWING_DRAG * cue.swing) * s;
      const next = cue.angle + cue.swing * s;
      cue.angle = clamp(next, -swingMax, swingMax);
      if (next !== cue.angle) cue.swing *= -0.2;
      lagSpeed += (-120 * (cue.lag + clamp(cue.swing * 0.09, -0.6, 0.6)) - 11 * lagSpeed) * s;
      cue.lag = clamp(cue.lag + lagSpeed * s, -0.7, 0.7);
    }
    const fast = SWING_SPEED * scale(), way = v.x > fast ? 1 : v.x < -fast ? -1 : 0;
    if (way && way !== swung) { if (swung) shaken += SHAKE; swung = way; }
    shaken = Math.max(0, shaken - dt * SHAKE_FADE);
    if (shaken >= 1 && cue.woozy < 1) cue.woozy = 1;
    // 拎著畫圈：移動方向一直往同一邊轉
    if (Math.hypot(v.x, v.y) > 180) {
      const now = Math.atan2(v.y, v.x);
      if (heading !== null) whirled += Math.atan2(Math.sin(now - heading), Math.cos(now - heading));
      heading = now;
    } else whirled *= Math.exp(-dt * 0.8);
    pull = v;
  };
  /** 飛出畫面的線，px／秒 */
  const hardLine = (): number => (kind === 'mouse' ? clamp(screen.width * HARD_SCREENS, HARD_MOUSE[0], HARD_MOUSE[1]) : HARD_TOUCH * scale());
  /** 離那條線多近，1 就是到線 */
  const scoreOf = (speed: number, swing: number): number => Math.min(speed, swing / HARD_S) / hardLine();
  const powerOf = (speed: number): number => { const least = SOFTEST * scale(); return clamp((speed - least) / (hardLine() * FULL - least)); };
  const release = (at: Release | null): void => {
    if (host.act() !== 'held') return;
    const { h } = host.size(), thrown: Point = at ? { x: at.vx, y: at.vy } : { x: 0, y: 0 }, speed = Math.hypot(thrown.x, thrown.y), score = at ? scoreOf(speed, at.swing) : 0, tossed = Math.hypot(thrown.x, Math.min(0, thrown.y)) >= hardLine() * THROW, way = tossed && score >= 1 ? exitOf(thrown) : null;
    if (at) meter?.show(!tossed ? '放下' : way === null ? '丟' : '飛出去', score, speed, at.swing);
    floor = footing(); ledge = null; cue.spin = cue.angle; lurked = true;
    if (tossed) {
      power = powerOf(speed); flown = 0; hits = 0;
      const k = Math.min(1, mix(SOFTEST, LAUNCH, Math.sqrt(power)) * scale() / speed);
      vel = { x: thrown.x * k, y: thrown.y * k };
      const turned = clamp(vel.x / h * 2.3 + cue.swing * 0.4, -13, 13);
      spin = (turned < 0 ? -1 : 1) * Math.max(Math.abs(turned), mix(TUMBLE[0], TUMBLE[1], power));
      bounced = false; lost = false; cue.tuck = 0;
      trip = way === null ? null : { t: 0, way, phase: 'out' };
      const { body } = hang();
      // 從旁邊出去的，最高只到頭碰上緣，才看得出是從哪一邊飛走
      if (trip?.way) vel = { x: vel.x, y: Math.max(vel.y, -Math.sqrt(2 * GRAVITY * h * Math.max(0, body.y - h * 0.5))) };
      host.place(boxFor(body, MIDDLE));
      play('fly');
      return;
    }
    // 手最後一次移動之後可能還沒畫過，先跟到放開的位置
    if (at) hand = at;
    host.place(boxFor(hang().grip, GRIP));
    if (lowered > h * 0.38) { layNext = true; vel = { x: 0, y: 0 }; play('drop'); return; }
    // 附近有標題或圖片就踩上去，沒有就落到底邊
    const feet = add(host.pos(), inBox(FEET)), near = findLedge(feet, root);
    if (near) { const top = near.el.getBoundingClientRect().top + near.inset, y = boxFor({ x: 0, y: top }, FEET).y; if (y <= footing() && y > fieldOf().top) { ledge = near; floor = y; } }
    lost = Math.abs(whirled) > Math.PI * 1.7 && cue.woozy < 1 && kind !== 'mouse';
    vel = { x: 0, y: 0 };
    play('drop');
  };
  const inWalls = (x: number, half: number): number => clamp(x, leftOf() + half, wideOf() - half);

  const dropping = (dt: number): void => {
    const g = GRAVITY * host.size().h, pos = host.pos(), foot = add(pos, inBox(FEET));
    vel = { x: 0, y: vel.y + g * dt };
    cue.spin *= Math.exp(-dt * 14);
    cue.fall = clamp(vel.y / (700 * scale()));
    // 整個人都在左右邊與上緣之內；身體擺正的時候會往旁邊移，每一格都要算
    const chest = add(add(pos, inBox(GRIP)), turn({ x: MIDDLE.x - GRIP.x, y: MIDDLE.y - GRIP.y }, cue.spin), unit()), kept = keepIn(chest, cue.spin), x = pos.x + kept.x - chest.x, y = pos.y + kept.y - chest.y + vel.y * dt;
    // 放在比地面低的地方時，先滑回地面
    if (pos.y > floor + 1) { vel = { x: 0, y: 0 }; host.place({ x, y: Math.max(floor, floor + (pos.y - floor) * Math.exp(-dt * 16) - dt * 60) }); return; }
    if (y < floor) { host.place({ x, y }); return; }
    host.place({ x: pos.x + inWalls(foot.x, host.size().w * 0.36) - foot.x, y: floor });
    if (ledge && !ledge.el.isConnected) ledge = null;
    host.settle(ledge);
    cue.spin = 0;
    if (layNext) { layNext = false; play('idle'); layDown(true); return; }
    play(cue.woozy >= 1 ? 'dizzy' : 'land');
  };

  /** 現在壓扁多少：正的是沿著撞的方向變扁，負的是拉長 */
  const flat = ({ t, size }: Crash): number => (t < STICK_S ? size * Math.sin(Math.PI * t / STICK_S) : -0.4 * size * Math.sin((t - STICK_S) * Math.PI * 2 / 0.28) * Math.exp(-(t - STICK_S) * 8));
  const hitAt = (axis: 'x' | 'y', line: number, speed: number, back: Point, next: number): void => {
    crash = { t: 0, axis, line, back, spin: next, size: mix(FLAT[0], FLAT[1], clamp(speed / (LAUNCH * scale()))) };
    hits += 1; shaken += BUMP * power;
  };
  /** 飛出畫面，在外面待一會，再探頭或從上面掉下來 */
  const soaring = (dt: number, { t, way, phase }: Trip): void => {
    const { left, right, top, bottom } = reach(cue.spin, FLYING), m = middle();
    if (phase === 'gone') {
      if (way && t > PEEK_AT) { cue.spin = 0; peekFrom(way); return; }
      if (way || t < FALL_AT) return;
      trip = { t, way, phase: 'back' };
      host.place(boxFor({ x: m.x, y: -bottom }, MIDDLE));
      vel = { x: clamp(vel.x * 0.3, -200, 200), y: 500 * scale() };
      return;
    }
    const free = add(m, vel, dt), lowest = footing() + inBox(FEET).y - bottom, landed = free.y > lowest;
    cue.spin += spin * dt;
    vel = { x: vel.x, y: landed ? -Math.abs(vel.y) * BOUNCE : vel.y + GRAVITY * host.size().h * dt };
    // 往上丟的時候左右邊還是牆
    host.place(boxFor({ x: way ? free.x : clamp(free.x, leftOf() + left, wideOf() - right), y: Math.min(free.y, lowest) }, MIDDLE));
    if (way ? free.x + right < leftOf() || free.x - left > wideOf() : free.y + bottom < 0) {
      // 再往外退一個身位，按鈕才不會留在邊緣擋住點擊
      const { w, h } = host.size();
      host.place(add(host.pos(), way ? { x: way * w, y: 0 } : { x: 0, y: -h }));
      trip = { t, way, phase: 'gone' }; shaken = 0; cue.woozy = 0;
    }
  };
  const flying = (dt: number): void => {
    if (trip && trip.phase !== 'back') { soaring(dt, trip); return; }
    const { h } = host.size(), ground = footing() + inBox(FEET).y, g = Math.max(GRAVITY * h, 2 * (ground - fieldOf().top - h) / FALL_S ** 2);
    flown += dt;
    if (crash) {
      const stuck = crash.t < STICK_S;
      cue.hurt = 1 - smooth((crash.t - 0.22) / 0.15);
      crash = { ...crash, t: crash.t + dt };
      if (stuck) {
        // 貼在牆上往下滑一點；貼在地上不動
        const slide = crash.axis === 'x' ? { x: 0, y: crash.back.y * 0.3 } : { x: 0, y: 0 };
        const next = cue.spin + (crash.line === ground ? 0 : crash.spin * 0.1 * dt), at = keepIn(add(middle(), slide, dt), next, FLYING);
        cue.spin = next;
        host.place(boxFor({ x: at.x, y: Math.min(at.y, ground - reach(next, FLYING).bottom) }, MIDDLE));
        if (crash.t >= STICK_S) { vel = crash.back; spin = crash.spin; }
        return;
      }
    }
    const free = add(middle(), vel, dt);
    vel = { x: vel.x, y: vel.y + g * dt };
    cue.spin += spin * dt;
    const kept = keepIn(free, cue.spin, FLYING), low = reach(cue.spin, FLYING).bottom, high = trip ? free.y : kept.y, at = { x: kept.x, y: bounced ? high : Math.min(high, ground - low) }, side = Math.sign(free.x - at.x);
    if (bounced) cue.tuck = Math.max(0.01, smooth((1 - (to.x - cue.spin) / (spin * tucking)) * 1.25));
    if (side && Math.sign(vel.x) === side) {
      const back = { x: -side * Math.max(Math.abs(vel.x) * mix(SPRING[0], SPRING[1], power), 150 * scale()), y: vel.y * 0.8 };
      // 撞夠多下了，或剛撞過上緣（角落）：直接彈開，不再貼一次
      if (bounced || hits >= HITS[1] - 1 || (crash?.axis === 'y' && crash.t < STICK_S + 0.12)) vel = { x: back.x * (bounced ? 1 : 0.5), y: vel.y };
      else { hitAt('x', side > 0 ? wideOf() : leftOf(), Math.abs(vel.x), back, spin * -0.6); host.place(boxFor(at, MIDDLE)); return; }
    }
    // 剛撞過左右邊又碰到上緣（角落）：直接彈開，不再貼一次
    if (!trip && free.y < kept.y && vel.y < 0 && crash && crash.t < STICK_S + 0.12) vel = { x: vel.x, y: -vel.y * mix(CEILING[0], CEILING[1], power) };
    else if (!trip && free.y < kept.y && vel.y < 0) { hitAt('y', fieldOf().top, -vel.y, { x: vel.x * 0.85, y: -vel.y * mix(CEILING[0], CEILING[1], power) }, spin * 0.8); host.place(boxFor(at, MIDDLE)); return; }
    if (free.y + low < ground || vel.y < 0) { host.place(boxFor(at, MIDDLE)); return; }
    if (!bounced) {
      // 還有次數也還有時間：再彈一次，繼續翻滾。彈多高看剩下多少時間
      const spare = LAND_S - flown - HOP_S - STICK_S * 2;
      if (hits + 1 < Math.round(mix(HITS[0], HITS[1], power)) && spare > LEAST_S) {
        hitAt('y', ground, vel.y, { x: vel.x * 0.8, y: -clamp(vel.y * BOUNCE, HOP[0] * scale(), g * spare / 2) }, spin * 0.8);
        host.place(boxFor(at, MIDDLE));
        return;
      }
      // 最後一次彈起來，在空中轉到趴平的角度
      bounced = true;
      const up = clamp(vel.y * BOUNCE, HOP[0] * scale(), HOP[1] * scale()), rest = (FEET.y - LYING.middle[1]) * unit(), rise = Math.max(0, low - rest), air = (up + Math.sqrt(up * up + 2 * g * rise)) / g;
      const goals = [-1, 0, 1].flatMap((k) => [LYING.angle, -LYING.angle].map((a) => a + Math.PI * 2 * (Math.round(cue.spin / (Math.PI * 2)) + k)));
      const cost = (a: number): number => Math.abs(a - cue.spin) + (Math.sign(a - cue.spin) === Math.sign(spin) ? 0 : 1.6);
      const goal = goals.reduce((a, b) => (cost(b) < cost(a) ? b : a));
      to = { x: goal, y: ground - rest }; tucking = air; cue.dir = Math.sin(goal) > 0 ? 1 : -1;
      hitAt('y', ground, vel.y, { x: clamp(vel.x * 0.5, -420, 420), y: -up }, (goal - cue.spin) / air);
      host.place(boxFor({ x: at.x, y: ground - low }, MIDDLE));
      return;
    }
    if (Math.abs(to.x - cue.spin) > Math.abs(spin) * dt * 0.5 && at.y < to.y) { host.place(boxFor(at, MIDDLE)); return; }
    cue.spin = 0; cue.tuck = 0;
    crash = null; cue.hurt = 0;
    host.place(boxFor({ x: at.x, y: to.y }, { x: MIDDLE.x + (LYING.middle[0] - MIDDLE.x) * cue.dir, y: LYING.middle[1] }));
    if (shaken >= 1 || power > DAZED) cue.woozy = 1;
    host.settle(null);
    play('flop', 'getup');
  };
  /** 壓扁是整張畫布沿著牆的方向縮，貼著牆的那一側不動 */
  const squash = (): void => {
    const k = crash && host.act() === 'fly' ? flat(crash) : 0;
    if (Math.abs(k) < 0.004) { for (const el of [canvas, layer]) if (el.style.transform) Object.assign(el.style, { transform: '', transformOrigin: '' }); return; }
    const { t, axis, line } = crash!, m = middle(), pos = host.pos(), { left, right, top, bottom } = reach(cue.spin, FLYING), ground = footing() + inBox(FEET).y;
    const thin = 1 - k, thick = 1 + k * 0.45, grow = Math.max(thin, thick);
    // 變大之後會超出哪一邊，就以那一邊為準縮放
    const rest = (v: number, low: number, high: number, from: number, to: number): number => (v - low * grow < from ? from : v + high * grow > to ? to : v);
    const side = { x: rest(m.x, left, right, leftOf(), wideOf()), y: rest(m.y, top, bottom, fieldOf().top, ground) }, at = t >= STICK_S ? side : axis === 'x' ? { ...side, x: line } : { ...side, y: line };
    const origin = `${at.x - pos.x - canvas.offsetLeft}px ${at.y - pos.y - canvas.offsetTop}px`;
    for (const el of [canvas, layer]) Object.assign(el.style, { transformOrigin: origin, transform: axis === 'x' ? `scale(${thin}, ${thick})` : `scale(${thick}, ${thin})` });
  };

  // ── 繞圈 ──
  const stopOrbit = (): void => { if (orbit) { orbit = null; actor.look(0, 0, false); } };
  const search = (): void => { orbit = { t: 0, at: host.pos(), way: 1 }; watched = 0; senses.forget(); play('run'); };
  /** 原地跑小圈找東西，低頭看地上 */
  const searching = (dt: number): void => {
    const o = orbit!, { w } = host.size(), PERIOD = 1.25, LAPS = 2, t = o.t + dt, a = (t / PERIOD) * Math.PI * 2, wideX = w * 0.55, side = o.at.x + w / 2 > halfway() ? -1 : 1;
    const at = { x: o.at.x + side * wideX * (1 - Math.cos(a)), y: o.at.y - w * 0.1 * (1 - Math.cos(a)) * 0.5 + w * 0.05 * Math.sin(a) * -side }, was = host.pos(), u = unit(), vx = at.x - was.x;
    if (t >= PERIOD * LAPS) { host.place(o.at); stopOrbit(); play('ask'); return; }
    const way = Math.abs(vx / dt) > 40 ? Math.sign(vx) : o.way;
    orbit = { ...o, t, way };
    host.place(at);
    actor.drive(vx / u, (at.y - was.y) / u, way);
    actor.look(0.5 * way, 0.9);
  };
  const watching = (dt: number): void => {
    const m = middle(), dx = cursor.x - m.x, dy = cursor.y - m.y, n = Math.hypot(dx, dy) || 1;
    watched += Math.abs(senses.turned);
    cue.look = [dx / n, dy / n];
    cue.woozy = clamp(watched / DIZZY_ANGLE) * 0.95;
    actor.look(dx / n, dy / n);
    quiet = Math.abs(senses.circling) > WATCH_ANGLE * 0.45 || (!cursor.inside && present()) ? 0 : quiet + dt;
    if (watched > DIZZY_ANGLE) { actor.look(0, 0, false); senses.forget(); cue.woozy = 1; play('dizzy'); return; }
    if (quiet > LOST_AFTER) { cue.woozy = 0; actor.look(0, 0, false); search(); }
  };

  // ── 撲 ──
  const crouch = (at: Point): void => { host.loose(); prey = at; origin = host.pos(); cue.dir = at.x >= middle().x ? 1 : -1; cooldown = 6; senses.forget(); play('crouch', 'pounce'); };
  /** 腳下那條邊夠不夠長，撐得住朝 dir 趴下的整個身體 */
  const holds = (box: Point, dir: number): boolean => {
    const feet = add(box, inBox(FEET)), near = findLedge(feet, root), u = unit();
    if (!near) return false;
    const at = near.el.getBoundingClientRect(), back = feet.x - SPREAD.back * u * dir, front = feet.x + SPREAD.front * u * dir;
    return Math.abs(at.top + near.inset - feet.y) < 2 && Math.min(back, front) >= at.left + near.left && Math.max(back, front) <= at.left + near.right;
  };
  const leap = (): void => {
    const at = cursor.inside ? cursor : prey!, reach = { x: FEET.x + (LYING.hand[0] - FEET.x) * cue.dir, y: LYING.hand[1] }, pos = host.pos(), { h } = host.size(), raw = boxFor(at, reach), far = Math.hypot(raw.x - pos.x, raw.y - pos.y), k = Math.min(1, h * 1.7 / Math.max(far, 1));
    from = pos;
    const centre = inBox(FEET).x, x = inWalls(mix(pos.x, raw.x, k) + centre, host.size().w * 0.36) - centre;
    to = { x, y: holds({ x, y: pos.y }, cue.dir) ? pos.y : footing() };
  };
  const leaping = (t: number): void => {
    const p = clamp(t / acts.pounce.dur);
    host.place({ x: mix(from.x, to.x, p), y: mix(from.y, to.y, p) - host.size().h * 0.32 * Math.sin(p * Math.PI) });
  };

  // ── 邊緣 ──
  /** 趴在底邊：全身都留在畫面裡，往放得下的那一側趴，兩側都放得下就朝中間；都放不下時先走到放得下的地方 */
  function layDown(byHand: boolean, moved = false): void {
    const u = unit(), centre = inBox(FEET).x, left = leftOf() + MARGIN, right = wideOf() - MARGIN, room = right - left;
    const front = Math.min(SPREAD.front * u, room / 2), back = Math.min(SPREAD.back * u, room / 2), x = host.pos().x + centre;
    const spots = [-1, 1].map((dir) => { const at = clamp(x, left + (dir > 0 ? back : front), right - (dir > 0 ? front : back)); return { dir, at, far: Math.abs(at - x) }; });
    const inward = x > (left + right) / 2 ? -1 : 1, best = spots.reduce((a, b) => (b.far < a.far - 1 || (Math.abs(b.far - a.far) <= 1 && b.dir === inward) ? b : a));
    if (best.far > 1 && !moved) { host.walkTo({ x: best.at - centre, y: footing() }, () => layDown(byHand, true)); return; }
    dragged = byHand; shown = 0; leaving = false;
    cue.dir = best.dir;
    cue.lay = host.act() === 'sit' ? SQUAT_AT : 0;
    host.settle(null);
    play('loaf');
  }
  const lying = (dt: number): void => {
    shown += dt;
    const near = cursor.inside && cursor.y > innerHeight - 70;
    if (dragged ? shown > SHOWN_S : !near) leaving = true;
    cue.lay = clamp(cue.lay + (leaving ? -dt : dt), 0, LAID_AT);
    if (leaving && cue.lay <= STANDING_AT) { actor.look(0, 0, false); host.settle(null); play('idle'); return; }
    // 偶爾看向游標，頭只往面向的那一側轉
    const m = middle(), glance = !leaving && cursor.inside && cue.lay >= LAID_AT && (shown % LOAF_LOOK_S) / LOAF_LOOK_S > 1 - LOAF_LOOK;
    if (glance) actor.look(cue.dir * clamp(((cursor.x - m.x) * cue.dir) / 260, 0.35, 1), clamp((cursor.y - m.y) / 400, -0.5, 0.2)); else actor.look(0, 0, false);
  };
  const peekSpot = (wall: number, out: number): Point => ({ x: (wall > 0 ? wideOf() : leftOf()) + wall * mix(400, 130, out) * unit() - inBox(FEET).x, y: footing() });
  function peekFrom(wall: number): void {
    shown = 0; leaving = false; sneaking = false; cue.wall = wall; cue.out = 0;
    host.place(add(peekSpot(wall, 0), { x: trip ? wall * host.size().w : 0, y: 0 }));
    play('peek');
  }
  /** 先跑出最近的那一側，再從游標那一側探頭 */
  const hide = (wall: number): void => {
    origin = host.pos();
    const exit = middle().x > halfway() ? 1 : -1;
    sneaking = true;
    host.walkTo(peekSpot(exit, 0), () => { if (cursorWall() === wall) peekFrom(wall); else comeBack(); });
  };
  const comeBack = (): void => {
    sneaking = false; lurked = true;
    const back = origin ?? { x: cue.wall > 0 ? wideOf() - host.size().w : leftOf(), y: footing() };
    origin = null;
    host.walkTo(back);
  };
  const cursorWall = (): number => (!cursor.inside ? 0 : cursor.x <= EDGE + 24 ? -1 : cursor.x >= wideOf() - EDGE - 24 ? 1 : 0);
  const peeking = (dt: number, t: number): void => {
    shown += dt;
    if (trip ? shown > GLANCE_S : cursorWall() !== cue.wall || shown > LURK_S) leaving = true;
    const hidden = t < 0.35 && !leaving;
    if (!hidden) cue.out = clamp(cue.out + (leaving ? -dt / 0.3 : dt / 0.42));
    const k = smooth(cue.out), y = clamp((cursor.y - middle().y) / 400, -1, 1);
    // 從翻滾換成探頭的姿勢時，先待在更外面，邊緣才不會露出還在轉的手腳
    host.place(add(peekSpot(cue.wall, k), { x: trip && hidden ? cue.wall * host.size().w : 0, y: 0 }));
    if (!leaving) actor.look(-0.5 * cue.wall, trip ? 0 : y * 0.6); else actor.look(0, 0, false);
    if (leaving && cue.out <= 0) comeBack();
  };

  // ── 游標在旁邊做了什麼 ──
  const overBody = (): boolean => { const m = middle(), { w, h } = host.size(); return Math.abs(cursor.x - m.x) < w * 0.32 && Math.abs(cursor.y - m.y) < h * 0.46; };
  /** 游標停在空白處、沒有按著、也不是正在捲動，才可能是在逗角色 */
  const playful = (): boolean => present() && !cursor.pressed && clock * 1000 - scrolledAt > SCROLL_QUIET_MS && !(getSelection()?.toString());
  const react = (): boolean => {
    if (!playful()) return false;
    const m = middle(), near = Math.hypot(cursor.x - m.x, cursor.y - m.y) / (host.size().h / 2);
    if (Math.abs(senses.circling) > WATCH_ANGLE && near < 3.4) { watched = Math.abs(senses.circling); quiet = 0; host.loose(); play('watch'); return true; }
    if (senses.fidget < FIDGET_S || cooldown > 0) return false;
    if (overBody()) { senses.forget(); cooldown = 1.5; play('itch'); return true; }
    if (near < NEAR && cursor.y < innerHeight - 40 && isBlank(cursor.target, cursor)) { crouch({ x: cursor.x, y: cursor.y }); return true; }
    return false;
  };
  const edges = (dt: number): boolean => {
    const calm = playful() && senses.speed < 60, wall = !cursor.inside ? 0 : cursor.x <= EDGE ? -1 : cursor.x >= wideOf() - EDGE ? 1 : 0, low = cursor.y >= innerHeight - FLOOR;
    // 躲過一次、或剛把他放下之後，游標要離開邊緣再回來才會再躲或再趴
    if (cursor.inside && Math.min(cursor.x, wideOf() - cursor.x, innerHeight - cursor.y) > CLEAR) lurked = false;
    edgeTime = calm && wall && !low && !lurked && clock - tossedAt > QUIET_S ? edgeTime + dt : 0;
    floorTime = calm && low && !wall && !lurked ? floorTime + dt : 0;
    if (edgeTime > EDGE_S) { edgeTime = 0; hide(wall); return true; }
    if (floorTime > FLOOR_S) {
      floorTime = 0;
      const { x, y } = host.pos();
      host.loose();
      if (Math.abs(y - footing()) > 2) host.walkTo({ x, y: footing() }, () => layDown(false)); else layDown(false);
      return true;
    }
    return false;
  };
  const doze = (): void => {
    const act = host.act();
    if (act === 'idle' && still > SIT_S && !host.going()) { cue.dir = middle().x > halfway() ? -1 : 1; play('sitdown', 'sit'); }
    if (act !== 'sit') return;
    if (still > NAP_S) { slept = { x: cursor.x, y: cursor.y }; travelled = 0; lull = unmoved; play('yawn', 'sleep'); } else if (still > TIDY_S && !tidied) { tidied = true; cue.seated = true; play('groom', 'sit'); }
  };
  /** 睡著時：慢慢動就醒來伸懶腰，動太快會嚇醒 */
  const sleeping = (): void => {
    if (scrollSpeed > STARTLE_SCROLL && matchMedia('(hover: none)').matches) { wake(); play('startle', 'gasp'); return; }
    if (travelled < WAKE_MOVE) return;
    const fast = senses.speed > STARTLE_SPEED && lull > DEEP_S;
    wake(); travelled = 0;
    if (fast) play('startle', 'gasp'); else play('standup', 'stretch');
  };

  /** 暈的時候身體會左右晃：太靠近牆就慢慢往裡面站 */
  const stagger = (dt: number): void => {
    const pos = host.pos(), x = pos.x + inBox(FEET).x, off = inWalls(x, SWAY * unit()) - x;
    if (Math.abs(off) > 0.5) host.place({ x: pos.x + off * (1 - Math.exp(-dt * 7)), y: pos.y });
  };

  const step = (dt: number, t: number): boolean => {
    clock = performance.now() / 1000;
    unmoved += dt; lull = Math.max(lull, unmoved); still += dt * (unmoved < MOVING_S ? MOVING_PACE : 1); clicks = Math.max(0, clicks - dt * CLICK_FADE); cooldown = Math.max(0, cooldown - dt); scrollSpeed *= Math.exp(-dt * 8);
    hearts = hearts.map((h) => ({ ...h, age: h.age + dt })).filter((h) => h.age < 1.25);
    if (cursor.inside) { senses.update(passed.length ? passed : [{ x: cursor.x, y: cursor.y }], middle(), host.size().h * 0.6, dt, outside); outside = false; } else outside = true;
    passed = [];
    const act = host.act();
    if (!DROWSY.has(act) || host.going()) wake();
    if (trip) trip = act === 'fly' || act === 'peek' || host.going() ? { ...trip, t: trip.t + dt } : null;
    if (trip || TOSSED.has(act)) tossedAt = clock;
    if (act === 'pounce' && t === 0) leap();
    if (act !== 'groom') cue.seated = false;
    if (orbit) { if (act === 'run') { searching(dt); return true; } stopOrbit(); }
    switch (act) {
      case 'held': hold(dt); return true;
      case 'fly': flying(dt); return true;
      case 'drop': dropping(dt); return true;
      case 'pounce': leaping(t); return true;
      case 'loaf': lying(dt); return true;
      case 'peek': peeking(dt, t); return true;
      case 'watch': watching(dt); return true;
      case 'sleep': case 'yawn': sleeping(); return false;
      case 'dizzy': if (t > 3.5) cue.woozy = 0; if (!ledge) stagger(dt); return false;
      default:
    }
    if (RESTING.has(act) && !host.going() && !react() && !edges(dt)) doze();
    return false;
  };

  const next = (): string | null => {
    const act = host.act();
    if (queue.length) { const [name, ...rest] = queue; queue = rest; return name; }
    if (act === 'getup') {
      if (cue.woozy >= 1) { queue = ['groom']; return 'dizzy'; }
      if (origin) { const back = origin; origin = null; requestAnimationFrame(() => host.walkTo(back)); return 'idle'; }
      return 'groom';
    }
    if (act === 'caught') return 'getup';
    if (act === 'angry') return 'groom';
    if (act === 'land' && lost) { lost = false; requestAnimationFrame(search); return 'idle'; }
    if (act === 'pounce') { love(3); return 'caught'; }
    return ['sit', 'sleep', 'loaf', 'peek', 'held', 'fly', 'drop', 'watch'].includes(act) ? act : null;
  };

  const poke = (name: string | null): boolean => {
    const act = host.act();
    if (act === 'sleep' || act === 'yawn') { wake(); play('standup', 'stretch'); return true; }
    wake();
    if (FIRM.has(act) || orbit || trip) return true;
    clicks += 1;
    if (clicks > ANGRY_CLICKS) { clicks = 0; hearts = []; play('angry'); return true; }
    if (act === 'loaf') { love(3); return true; }
    if (name !== 'joy') return false;
    love();
    play('jump');
    return true;
  };

  const track = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') { still = 0; return; }
    const moved = cursor.x > -1e3 ? Math.hypot(e.clientX - cursor.x, e.clientY - cursor.y) : 0;
    Object.assign(cursor, { x: e.clientX, y: e.clientY, inside: true, pressed: e.buttons !== 0, target: e.target });
    passed = [...passed.slice(-MAX_PASSED), { x: e.clientX, y: e.clientY }];
    if (slept && lull > LULL_S) travelled += moved;
    if (moved > 2) unmoved = 0;
  };
  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerdown', track, { passive: true });
  addEventListener('pointerup', track, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cursor.inside = false; cursor.leftAt = performance.now() / 1000; });
  addEventListener('scroll', () => {
    const now = performance.now(), dy = Math.abs(scrollY - lastScroll);
    scrollSpeed = Math.max(scrollSpeed, dy / Math.max(0.016, (now - scrolledAt) / 1000));
    lastScroll = scrollY; scrolledAt = now;
  }, { passive: true });

  resize();
  return {
    step, next, poke, lift, release, resize,
    draw(t) {
      setStage(WIDE.has(host.act()) || cue.out > 0);
      squash();
      rig.draw(actor.st, fx.only(actor.st));
      meter?.follow(host.pos(), host.size());
      const head = hearts.length ? fx.headAt(rig) : null;
      hearts = hearts.map((h) => (head && h.age > 0 && !h.at ? { ...h, at: { x: head.x + h.side, y: head.y - h.rise } } : h));
      fx.paint(layer, rig, actor.st, t, hearts.flatMap((h) => (h.at ? [{ ...h.at, age: h.age, size: h.size }] : [])));
    },
    calm: () => CALM.has(host.act()) && !hearts.length && !(host.act() === 'loaf' && cue.lay < LAID_AT) && !(host.act() === 'peek' && cue.out < 1),
    busy: () => FIRM.has(host.act()) || orbit !== null || host.act() === 'loaf' || host.act() === 'watch',
    rub: () => { if (!trip && !FIRM.has(host.act())) { wake(); play('itch'); } },
    carry: (at) => { hand = at; },
    pounce: (at) => {
      const m = middle();
      if (trip || FIRM.has(host.act()) || Math.hypot(at.x - m.x, at.y - m.y) > host.size().h * 1.5) return false;
      wake();
      crouch(at);
      return true;
    },
    reset: () => { stopOrbit(); layNext = false; queue = []; hearts = []; origin = null; leaving = false; crash = null; sneaking = false; trip = null; squash(); wake(); Object.assign(cue, { woozy: 0, lay: 0, tuck: 0, out: 0, spin: 0, angle: 0, hurt: 0 }); setStage(false); actor.look(0, 0, false); },
    hiding: () => trip !== null || host.act() === 'peek' || (sneaking && host.going()),
  };
}
