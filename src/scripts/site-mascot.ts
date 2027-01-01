/**
 * 內頁吉祥物：第一次走進來揮手，之後待機；捲到底拍手。關掉後記住，頁尾可以找回。
 * 滑鼠移動時頭和眼睛跟著看；戳身體有反應，按住身體會被拎起來，雙擊空白處會走過去；換頁後站在同一個位置。
 * 拎著之後的反應在 mascot-pet.ts，角色出現後才載入。
 */
import { advance, fieldOf, findLedge, isBlank, isCovered, type Ledge, type Motion, type Point } from './mascot-move';
import type { Pet, Release } from './mascot-pet';

interface Rig {
  draw(st: unknown, only?: (m: { name: string }) => boolean): void;
  setView(view: readonly number[]): void;
  joints(): number[][];
}
interface Actor {
  st: unknown;
  steps: { settled(): boolean };
  busy: boolean;
  /** 正從坐或趴的姿勢起身 */
  rising: boolean;
  look(x: number, y: number, on?: boolean, soft?: boolean): void;
  pose(t: number, dt?: number): void;
  play(name: string, options?: { mood?: string; seed?: number; soft?: boolean; facing?: number }): void;
  drive(dx: number, dy: number, facing: number): void;
}
interface Touch { held: boolean }
interface TouchOptions {
  target(): { rig: Rig; actor: Actor } | null;
  onPoke(act: string | null): void;
  onRub(): void;
  onLift(at: Point & { kind: string }): void;
  onCarry(at: Point): void;
  onRelease(at: Release | null): void;
}
interface Modules {
  createRig(canvas: HTMLCanvasElement, base: string, options: { atlasName: string }): Promise<Rig>;
  buildRig(canvas: HTMLCanvasElement, outfit: { data: unknown; image: TexImageSource }): Rig;
  createActor(rig: Rig): Actor;
  ACTS: Record<string, { dur: number }>;
  attachTouch(el: HTMLElement, options: TouchOptions): Touch;
  aimAt(target: { rig: Rig; actor: Actor }, x: number, y: number, options?: { soft?: boolean; low?: number }): void;
}

const OFF_KEY = 'site-mascot-off', SEEN_KEY = 'site-mascot-seen', SPOT_KEY = 'site-mascot-spot';
const VIEW = [160, -221, 1020, 1475] as const;     // 骨架座標裡要畫的範圍，留給跳起來與舉手；改了要一起改 SiteMascot.astro 的 canvas 尺寸
const STAY_MS = 5000;                              // 底下有正文時，最多站這麼久；這一頁拎過他之後就不再自己收起來
const CONTENT = 'p, li, h1, h2, h3, h4, h5, h6, img, video, iframe, pre, table, figure, input, textarea, button, a';
const IDLE_MS = 1000 / 30, TURN_MS = 1000 / 60;      // 待機、待機時轉頭，多久畫一格
const GLANCE_MS = 2500;                            // 游標停住多久後看回正前方
const SEATED = 300;                                // 坐著時頭低多少，骨架單位；要跟 antics.js 的 seat 一致
const TRICKS = ['wave', 'jump', 'thumb', 'clap', 'nod', 'think', 'bow', 'beckon', 'up', 'down', 'ask', 'gasp', 'cheer', 'thumbs', 'ok', 'shy', 'stretch', 'doze'] as const;
// 移動，單位是吉祥物的寬度：多遠用跑的、走與跑的最高速度（每秒）、最大加速度（每秒平方）
const RUN_FROM = 1.4, WALK_SPEED = 0.71, RUN_SPEED = 2.9, PUSH = 12;
const RUN_ABOVE = 900, WALK_BELOW = 700;           // 換步態的速度，骨架單位／秒
const PARTS = [0.39, 0.66, 0.95];                  // 頭、身體、腳的中心，占外框高度的比例
const BUTTON = { large: [6, 0], small: [-4, -8] };   // 關閉鈕看得到的圓從外框左上角算起在哪裡；跟 SiteMascot.astro 的 .site-mascot-close 一致
const FOOT = { x: 450 / 910, y: 12 / 910 };        // 腳底中心：離左邊的寬度比例、離底邊的距離對寬度的比例
const ADRIFT_S = 2;                                // 人在畫面外多久就自己走回來
const LET_GO_MS = 500;                             // 放手後這段時間內的點擊不算按關閉
const GONE_MS = 5300, WATCH_MS = 250;                // 開著卻看不到他這麼久就直接帶回來；每隔多久看一次
const INVITE_MS = 4000;                            // 戳過之後「換衣服」留多久；手機沒有滑過，靠這個出現
const AWAY_MS = 700;                               // 站著的地方捲出畫面多久後回到角落
const narrow = matchMedia('(max-width: 767px)');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const remember = (store: () => Storage, key: string, value: string | null): void => {
  try {
    if (value === null) store().removeItem(key); else store().setItem(key, value);
  } catch { /* 瀏覽器停用儲存空間時，只影響這一頁 */ }
};
const read = (store: () => Storage, key: string): string | null => {
  try { return store().getItem(key); } catch { return null; }
};
const recall = (store: () => Storage, key: string): boolean => read(store, key) !== null;
/** 上一頁站的位置，畫面可走範圍的比例 */
const lastSpot = (): Point | null => {
  const [x, y] = (read(session, SPOT_KEY) ?? '').split(',').map(Number);
  return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
};
const local = (): Storage => localStorage, session = (): Storage => sessionStorage;

/** 訪客換過裝就穿他的造型，沒換過或穿不上時是 null */
const dressed = async (root: HTMLElement): Promise<Parameters<Modules['buildRig']>[1] | null> => {
  if (!recall(local, root.dataset.wornKey!)) return null;
  try {
    return await (await import('./dressup/outfit')).loadOutfit({ parts: root.dataset.parts!, version: root.dataset.partsVersion! });
  } catch (e: unknown) {
    console.warn('換好的造型沒有載入：', e instanceof Error ? e.message : e);
    return null;
  }
};

async function load(root: HTMLElement, canvas: HTMLCanvasElement): Promise<{ rig: Rig; actor: Actor; acts: Modules['ACTS']; attachTouch: Modules['attachTouch']; aimAt: Modules['aimAt'] }> {
  const base = root.dataset.base!;
  const [{ createRig, buildRig }, { createActor }, { ACTS }, { attachTouch, aimAt }, outfit] = await Promise.all([
    import(/* @vite-ignore */ `${base}rig.js`) as Promise<Pick<Modules, 'createRig' | 'buildRig'>>,
    import(/* @vite-ignore */ `${base}actor.js`) as Promise<Pick<Modules, 'createActor'>>,
    import(/* @vite-ignore */ `${base}acts.js`) as Promise<Pick<Modules, 'ACTS'>>,
    import(/* @vite-ignore */ `${base}touch.js`) as Promise<Pick<Modules, 'attachTouch' | 'aimAt'>>,
    dressed(root),
  ]);
  const rig = outfit ? buildRig(canvas, outfit) : await createRig(canvas, `${base}skins/yanchen/`, { atlasName: 'atlas-small.webp' });
  rig.setView(VIEW);
  await new Promise(requestAnimationFrame);
  return { rig, actor: createActor(rig), acts: ACTS, attachTouch, aimAt };
}

interface Site { open(): void }

async function start(root: HTMLElement, onClose: () => void): Promise<Site> {
  const canvas = root.querySelector('canvas')!, hit = root.querySelector<HTMLButtonElement>('[data-hit]')!, mark = document.querySelector<HTMLElement>('[data-mascot-mark]')!;
  const { rig, actor, acts, attachTouch, aimAt } = await load(root, canvas);
  root.hidden = false;

  let act = 'idle', began = 0, last = 0, frame = 0, trick = '', cheered = false, lost = false;
  let open = false, closed = false, lastY = scrollY, stay = 0, away = 0, resting = 0;
  let home: Point = { x: 0, y: 0 }, size = { w: 1, h: 1 };
  let motion: Motion = { pos: home, vel: { x: 0, y: 0 } };
  let goal: { at: () => Point; speed: number; ledge: Ledge | null; then?: () => void } | null = null;
  let standing: Ledge | null = null, placed = false, kept = false, way = 1;
  let pet: Pet | null = null;
  let adrift = 0, midway = false, letGo = -Infinity, carried = false, inviting = 0;

  // ── 位置 ──
  const apply = (): void => { root.style.translate = `${motion.pos.x - home.x}px ${motion.pos.y - home.y}px`; tidyLink(); };
  /** 被拎著、飛出去、躲著、走動中不顯示「換衣服」；在畫面左半邊時換到另一側 */
  const tidyLink = (): void => {
    root.toggleAttribute('data-busy', carried || goal !== null || (pet !== null && (pet.busy() || pet.hiding())));
    root.toggleAttribute('data-west', motion.pos.x + size.w / 2 < document.documentElement.clientWidth / 2);
    // 貼著側欄或頂部列站時，兩個按鈕往裡面移，才不會被蓋住
    const { left, top } = fieldOf(), [x, y] = narrow.matches ? BUTTON.small : BUTTON.large;
    root.style.setProperty('--shift-x', `${Math.max(0, Math.round(left + 2 - motion.pos.x - x))}px`);
    root.style.setProperty('--shift-y', `${Math.max(0, Math.round(top + 2 - motion.pos.y - y))}px`);
  };
  const invite = (on: boolean): void => {
    clearTimeout(inviting);
    root.toggleAttribute('data-invite', on);
    if (on) inviting = window.setTimeout(() => invite(false), INVITE_MS);
  };
  const measure = (): void => {
    fieldOf(true);
    size = { w: root.offsetWidth, h: root.offsetHeight };
    home = { x: root.offsetLeft, y: root.offsetTop };
  };
  const bounds = (): { min: Point; max: Point } => {
    const { left, right, top } = fieldOf();
    return { min: { x: left - 0.1 * size.w, y: Math.min(home.y, top + 4) }, max: { x: right - 0.9 * size.w, y: home.y } };
  };
  const inside = (p: Point): Point => {
    const { min, max } = bounds();
    return { x: Math.min(max.x, Math.max(min.x, p.x)), y: Math.min(max.y, Math.max(min.y, p.y)) };
  };
  /** 腳站在 feet 時，左上角在哪裡；以及反過來 */
  const fromFeet = (p: Point): Point => ({ x: p.x - size.w * FOOT.x, y: p.y - size.h + size.w * FOOT.y });
  const toFeet = (p: Point): Point => ({ x: p.x + size.w * FOOT.x, y: p.y + size.h - size.w * FOOT.y });
  /** 外框左上角在畫面上的位置，不含收起時往旁邊滑開的位移 */
  const corner = (): Point => {
    const { left, top } = root.getBoundingClientRect(), slide = new DOMMatrix(getComputedStyle(root).transform);
    return { x: left - slide.e, y: top - slide.f };
  };
  /** 踩在元素的邊上時，跟著元素一起捲動，位置由瀏覽器處理 */
  const stand = (ledge: Ledge): void => {
    standing = ledge;
    Object.assign(root.style, { position: 'absolute', right: 'auto', bottom: 'auto', left: '0px', top: '0px', translate: 'none' });
    const zero = corner();
    root.style.left = `${motion.pos.x - zero.x}px`;
    root.style.top = `${motion.pos.y - zero.y}px`;
  };
  const leaveLedge = (): void => {
    if (!standing) return;
    const pos = corner();
    standing = null;
    Object.assign(root.style, { position: '', right: '', bottom: '', left: '', top: '' });
    motion = { pos, vel: { x: 0, y: 0 } };
    apply();
  };
  const settle = (): void => {
    const { min, max } = bounds(), { x, y } = motion.pos, part = (v: number, a: number, b: number): number => (b > a ? Math.min(1, Math.max(0, (v - a) / (b - a))) : 1);
    placed = Math.hypot(x - home.x, y - home.y) > size.w * 0.25;
    remember(session, SPOT_KEY, placed ? `${part(x, min.x, max.x).toFixed(4)},${part(y, min.y, max.y).toFixed(4)}` : null);
    if (placed || kept) clearTimeout(stay); else leaveSoon();
  };
  const showMark = (feet: Point | null): void => {
    mark.toggleAttribute('data-on', feet !== null);
    if (feet) mark.style.translate = `${feet.x}px ${feet.y}px`;
  };

  // ── 動作 ──
  const sharpness = (): number => Math.min(devicePixelRatio, 2) * (narrow.matches ? 2 : 1);     // 手機上縮得很小，畫大一倍再縮，線條才乾淨
  const resize = (): void => {
    if (pet) { pet.resize(); return; }
    const d = sharpness();
    canvas.width = Math.round(canvas.clientWidth * d);
    canvas.height = Math.round(canvas.clientHeight * d);
    if (still) rig.draw(actor.st);
  };
  /** cut 是直接換過去，不從目前的姿勢接；角色看不到或換了位置時用 */
  const play = (name: string, mood = 'auto', cut = false): void => {
    act = name;
    began = 0;
    actor.play(name, { mood, soft: !cut, seed: 1 + Math.floor(Math.random() * 1000), facing: way });
  };
  const marching = (): boolean => act === 'walk' || act === 'run';
  /** 往目標走一格，並告訴角色身體實際移動多少，腳才踩得準 */
  const travel = (dt: number): void => {
    if (!goal && Math.hypot(motion.vel.x, motion.vel.y) < 1) return;
    if (goal && marching() && (began === 0 || actor.rising)) { actor.drive(0, 0, way); return; }     // 站起來了才開始走
    const before = motion.pos, to = goal ? goal.at() : { x: before.x + motion.vel.x * 0.05, y: before.y + motion.vel.y * 0.05 };
    motion = advance(motion, to, { speed: goal ? goal.speed : Infinity, push: size.w * PUSH }, dt);
    apply();
    if (!goal || !marching()) return;
    const unit = size.w / 910, speed = Math.hypot(motion.vel.x, motion.vel.y) / unit;
    if (Math.abs(motion.vel.x) / unit > 60) way = Math.sign(motion.vel.x);
    if (act === 'walk' && speed > RUN_ABOVE) play('run'); else if (act === 'run' && speed < WALK_BELOW) play('walk');
    actor.drive((motion.pos.x - before.x) / unit, (motion.pos.y - before.y) / unit, way);
    if (Math.hypot(to.x - motion.pos.x, to.y - motion.pos.y) < 1 && speed < 40 && actor.steps.settled()) arrive();
  };
  const arrive = (): void => {
    const { ledge, then } = goal!;
    motion = { pos: goal!.at(), vel: { x: 0, y: 0 } };
    goal = null;
    apply();
    showMark(null);
    settle();
    if (ledge) stand(ledge);
    play('idle');
    then?.();
  };
  /** 身體中心在畫面外，而且不是正在躲貓貓、被拎著、正要走回來 */
  const outOfSight = (): boolean => {
    if (touch.held || pet?.hiding()) return false;
    return !seen(standing ? corner() : motion.pos) && !(goal && seen(goal.at()));
  };
  const within = (x: number, y: number): boolean => { const { left, right, top } = fieldOf(); return x >= left && x <= right && y >= top && y <= innerHeight; };
  const seen = (p: Point): boolean => within(p.x + size.w / 2, p.y + size.h / 2);
  /** 站在 p 時，頭、身體、腳都在範圍內，也沒有被固定的元素蓋住 */
  const clear = (p: Point): boolean => PARTS.every((v) => { const at = { x: p.x + size.w * FOOT.x, y: p.y + size.h * v }; return within(at.x, at.y) && !isCovered(at, root); });
  /** 不管什麼原因跑到畫面外，都從最近的邊走回來 */
  const comeInside = (): void => {
    if (standing) { reappear(); return; }
    const { x } = motion.pos, { left, right } = fieldOf(), to = inside({ x, y: home.y });
    pet?.reset();
    motion = { pos: { x: Math.min(right, Math.max(left - size.w, x)), y: home.y }, vel: { x: 0, y: 0 } };
    apply();
    set(() => to);
  };
  /** 直接站到最近、看得到的位置，不管正在做什麼。整個畫面都被蓋住時（例如打開選單）不動 */
  const rescue = (): void => {
    const pos = [inside({ x: corner().x, y: home.y }), home].find(clear);
    if (!pos) return;
    pet?.reset();
    leaveLedge();
    goal = null; adrift = 0;
    showMark(null);
    motion = { pos, vel: { x: 0, y: 0 } };
    apply();
    settle();
    play('idle', 'auto', true);
    root.animate({ opacity: [0, 1] }, { duration: 200 });
  };
  // 最後一道保險：只看他在畫面上看不看得到與真實時間，不看在做什麼動作，也不靠動畫迴圈
  let gone = 0, looked = performance.now();
  setInterval(() => {
    const now = performance.now(), past = Math.min(now - looked, WATCH_MS * 4);
    looked = now;
    if (document.hidden) return;
    gone = !open || lost || touch.held || clear(corner()) ? 0 : gone + past;
    if (gone > GONE_MS) { gone = 0; rescue(); }
  }, WATCH_MS);
  const tick = (now: number): void => {
    frame = requestAnimationFrame(tick);
    if ((pet ? pet.calm() : act === 'idle') && !goal && now - last < (actor.busy ? TURN_MS - 4 : IDLE_MS - 2)) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
    last = now;
    if (act !== 'idle' && !marching() && began > acts[act].dur - 1e-3) play(pet?.next() ?? 'idle');
    if (!pet?.step(dt, began)) travel(dt);
    adrift = outOfSight() ? adrift + dt : 0;
    if (adrift > ADRIFT_S) { adrift = 0; comeInside(); }
    tidyLink();
    glance(now);
    actor.pose(began, dt);
    if (pet) pet.draw(began); else rig.draw(actor.st);
    began += dt;
  };
  const run = (): void => {
    const on = open && !document.hidden && !still && !lost;
    if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
  };

  /** 減少動態效果時不走過去，淡出再從新位置淡入 */
  const fadeTo = async (pos: Point, ledge: Ledge | null): Promise<void> => {
    await root.animate({ opacity: [1, 0] }, { duration: 140, fill: 'forwards' }).finished;
    leaveLedge();
    motion = { pos, vel: { x: 0, y: 0 } };
    apply();
    settle();
    if (ledge) stand(ledge);
    showMark(null);
    root.getAnimations().forEach((a) => a.cancel());
    root.animate({ opacity: [0, 1] }, { duration: 200 });
  };
  /** 走到腳踩在 feet 的位置，附近有邊就踩在邊上 */
  const goTo = (feet: Point): void => {
    leaveLedge();
    const near = findLedge(feet, root), box = near?.el.getBoundingClientRect();
    const spot = inside(fromFeet(near && box ? { x: Math.min(box.left + near.right - 14, Math.max(box.left + near.left + 14, feet.x)), y: box.top + near.inset } : feet));
    // 邊太靠近畫面上下緣、站不下一個人時，當成平地
    const ledge = near && box && Math.abs(toFeet(spot).y - box.top - near.inset) < 1 ? near : null;
    const offset = box ? spot.x - box.left : 0;
    const at = (): Point => {
      if (!ledge?.el.isConnected) return inside(spot);
      const now = ledge.el.getBoundingClientRect();
      return { x: now.left + offset, y: fromFeet({ x: 0, y: now.top + ledge.inset }).y };
    };
    showMark(toFeet(spot));
    if (still) { void fadeTo(spot, ledge); return; }
    set(at, ledge);
  };
  const set = (at: () => Point, ledge: Ledge | null = null, then?: () => void): void => {
    const to = at(), far = Math.hypot(to.x - motion.pos.x, to.y - motion.pos.y) > size.w * RUN_FROM;
    goal = { at, ledge, then, speed: size.w * (far ? RUN_SPEED : WALK_SPEED) };
    if (!marching()) { way = to.x >= motion.pos.x ? 1 : -1; play('walk'); }
    show(true);
  };
  /** 停下來，把腳步收完 */
  const halt = (): void => {
    if (!goal) return;
    const { pos, vel } = motion, at = inside({ x: pos.x + vel.x * 0.12, y: pos.y + vel.y * 0.12 });
    goal = { at: () => at, ledge: null, speed: size.w * WALK_SPEED };
    showMark(null);
  };

  // ── 出現與收起 ──
  /** 角色站的位置底下有沒有正文 */
  const covers = (): boolean => {
    const { x: left, y: top } = motion.pos, { w: width, h: height } = size;     // 收起來時有位移，不能用畫面上的位置
    return [0.3, 0.5, 0.7].some((u) => [0.3, 0.5, 0.7, 0.95].some((v) => document
      .elementsFromPoint(left + width * u, top + height * v)
      .some((el) => !root.contains(el) && el.closest(CONTENT) !== null)));
  };
  const leaveSoon = (): void => {
    clearTimeout(stay);
    stay = window.setTimeout(() => { if ((act !== 'idle' && act !== 'sit' && act !== 'sleep') || touch.held || root.hasAttribute('data-invite') || root.querySelector('[data-dress]:hover, :focus-visible')) leaveSoon(); else if (!placed && !kept && !atEnd() && covers()) show(false); }, STAY_MS);
  };
  const show = (on: boolean): void => {
    if (on === open || (on && (closed || lost))) return;
    // 上次收起時動作做到一半，人可能在邊外或半空中
    if (on && midway && !standing && !goal) { motion = { pos: inside({ x: motion.pos.x, y: home.y }), vel: { x: 0, y: 0 } }; apply(); }
    if (on) midway = false;
    open = on;
    root.toggleAttribute('data-open', on);
    root.inert = !on;
    if (!on) { clearTimeout(stay); invite(false); showMark(null); if (pet && !goal) { midway = pet.busy() || pet.hiding(); pet.reset(); play('idle', 'auto', true); } } else if (!placed && !kept) leaveSoon();
    run();
  };
  const goHome = (): void => {
    leaveLedge();
    goal = null;
    motion = { pos: home, vel: { x: 0, y: 0 } };
    apply();
    settle();
    if (!still) play('idle', 'auto', true);
  };

  const atEnd = (): boolean => scrollY > innerHeight && scrollY + innerHeight > document.documentElement.scrollHeight - 400;
  const reappear = (): void => { show(false); goHome(); requestAnimationFrame(() => show(true)); };
  /** 站的地方捲出畫面就回到角落 */
  const followScroll = (): void => {
    clearTimeout(away);
    adrift = 0;
    away = window.setTimeout(() => {
      if (!standing) return;
      const { top, bottom } = root.getBoundingClientRect();
      if (bottom > 0 && top < innerHeight) return;
      reappear();
    }, AWAY_MS);
  };
  const onScroll = (): void => {
    if (standing) { followScroll(); return; }
    const dy = scrollY - lastY;
    if (Math.abs(dy) < 8) return;
    lastY = scrollY;
    const end = atEnd();
    show(dy < 0 || end || placed || kept || goal !== null || touch.held || (pet?.busy() ?? false) || (open && !covers()));
    if (end && !cheered && !still && !goal && !touch.held && !pet?.busy()) { cheered = true; play('clap'); }
  };

  // ── 互動 ──
  const pickTrick = (): string => {
    const rest = TRICKS.filter((name) => name !== trick);
    trick = rest[Math.floor(Math.random() * rest.length)];
    return trick;
  };
  const react = (name: string): void => {
    if (still) {
      // 不播動畫，換成那個動作的一格，過一會換回來
      clearTimeout(resting);
      actor.play(name); actor.pose(acts[name].dur * 0.35); rig.draw(actor.st);
      resting = window.setTimeout(() => { actor.play('idle'); actor.pose(0); rig.draw(actor.st); }, 1400);
      return;
    }
    if (goal) { goal = null; showMark(null); settle(); }
    play(name);
    if (!placed) leaveSoon();
  };
  const settleAt = (ledge: Ledge | null): void => {
    motion = { ...motion, vel: { x: 0, y: 0 } };
    settle();
    if (ledge) stand(ledge);
  };
  const loose = (): void => { leaveLedge(); goal = null; showMark(null); };
  // 減少動態效果，或拎起來的動作還沒載入時：位置跟著手，放開就站在那裡
  let grip: Point = { x: 0, y: 0 };
  const plain = {
    lift: (at: Point): void => { loose(); grip = { x: at.x - motion.pos.x, y: at.y - motion.pos.y }; },
    carry: (at: Point): void => { motion = { pos: inside({ x: at.x - grip.x, y: at.y - grip.y }), vel: { x: 0, y: 0 } }; apply(); },
    release: (): void => {
      const near = findLedge(toFeet(motion.pos), root), y = near ? fromFeet({ x: 0, y: near.el.getBoundingClientRect().top + near.inset }).y : home.y;
      const ledge = near && y >= bounds().min.y && y <= home.y ? near : null;
      motion = { pos: { x: motion.pos.x, y: ledge ? y : home.y }, vel: { x: 0, y: 0 } };
      apply();
      settleAt(ledge);
    },
  };
  let holder: Pick<Pet, 'lift' | 'carry' | 'release'> = plain;
  const touch = attachTouch(hit, {
    target: () => ({ rig, actor }),
    onPoke: (name) => { invite(true); if (!pet?.poke(name)) react(name && name !== 'joy' ? name : pickTrick()); },
    onRub: () => pet?.rub(),
    onLift: (at) => { kept = true; carried = true; invite(false); tidyLink(); holder = pet ?? plain; holder.lift(at); clearTimeout(stay); },
    onCarry: (at) => holder.carry(at),
    onRelease: (at) => { letGo = performance.now(); carried = false; holder.release(at); },
  });
  // 在空白處按住拖曳：眼睛和頭跟著看。不擋選字
  let gazing = false;
  const gaze = (e: PointerEvent): void => { if (gazing) aimAt({ rig, actor }, e.clientX, e.clientY); };
  const lookBack = (): void => { if (gazing) { gazing = false; glancing = true; } };
  // 平常站著或坐著時，滑鼠移到哪就看到哪；做別的動作時不看
  let mouse = { x: 0, y: 0, at: -Infinity }, glancing = false;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && (e.clientX !== mouse.x || e.clientY !== mouse.y)) mouse = { x: e.clientX, y: e.clientY, at: performance.now() };
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = { ...mouse, at: -Infinity }; });
  const glance = (now: number): void => {
    if (gazing || touch.held) { glancing = false; return; }
    const resting = (act === 'idle' || act === 'sit') && !goal;
    if (resting && now - mouse.at < GLANCE_MS) {
      glancing = true;
      aimAt({ rig, actor }, mouse.x, mouse.y, { soft: true, low: act === 'sit' ? SEATED : 0 });
    } else if (glancing) { glancing = false; actor.look(0, 0, false, resting); }
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !open || still || pet?.busy() || root.contains(e.target as Node) || !isBlank(e.target, { x: e.clientX, y: e.clientY })) return;
    gazing = true;
    gaze(e);
  });
  document.addEventListener('pointermove', gaze, { passive: true });
  for (const name of ['pointerup', 'pointercancel', 'blur'] as const) addEventListener(name, lookBack);
  let tapKind = 'mouse';
  document.addEventListener('pointerdown', (e) => { tapKind = e.pointerType; }, { passive: true });
  document.addEventListener('dblclick', (e) => {
    if (closed || lost || root.contains(e.target as Node) || !isBlank(e.target, { x: e.clientX, y: e.clientY })) return;
    getSelection()?.removeAllRanges();
    const at = { x: e.clientX, y: e.clientY };
    if (tapKind !== 'mouse' && open && pet?.pounce(at)) return;     // 手指雙擊角色旁邊：撲過去
    if (pet?.busy()) return;
    goTo(at);
  });
  root.querySelector<HTMLButtonElement>('[data-close]')!.addEventListener('click', (e) => {
    // 想抓他卻按到旁邊的關閉鈕，不算關閉；鍵盤觸發的 detail 是 0
    if (e.detail > 0 && (touch.held || act === 'fly' || act === 'drop' || performance.now() - letGo < LET_GO_MS)) return;
    show(false);
    closed = true;
    onClose();
  });
  canvas.addEventListener('webglcontextlost', () => { lost = true; show(false); });
  document.addEventListener('visibilitychange', run);
  addEventListener('scroll', onScroll, { passive: true });

  /** 站到記住的位置；附近有邊就踩在邊上 */
  const takeSpot = (spot: Point): void => {
    const { min, max } = bounds(), pos = { x: min.x + spot.x * (max.x - min.x), y: min.y + spot.y * (max.y - min.y) }, ledge = findLedge(toFeet(pos), root);
    motion = { pos: ledge ? { x: pos.x, y: fromFeet({ x: 0, y: ledge.el.getBoundingClientRect().top + ledge.inset }).y } : pos, vel: { x: 0, y: 0 } };
    if (motion.pos.y < min.y || motion.pos.y > max.y) motion = { pos, vel: motion.vel };
    apply();
    placed = true;
    if (ledge && motion.pos !== pos) stand(ledge);
  };
  addEventListener('resize', () => {
    const spot = lastSpot();
    leaveLedge();
    goal = null;
    pet?.reset();
    if (act !== 'idle') play('idle', 'auto', true);
    showMark(null);
    measure();
    resize();
    motion = { pos: home, vel: { x: 0, y: 0 } };
    if (spot) takeSpot(spot); else apply();
  });

  actor.play('idle', { soft: true });
  actor.pose(0);
  measure();
  resize();
  rig.draw(actor.st);
  const spot = lastSpot(), first = !recall(session, SEEN_KEY);
  motion = { pos: home, vel: { x: 0, y: 0 } };
  if (spot) takeSpot(spot);
  else if (first && !still) {
    motion = { pos: { x: home.x + size.w * 1.1, y: home.y }, vel: { x: 0, y: 0 } };
    apply();
    root.style.transition = 'none';      // 走進來時外框不另外滑入，腳才踩得準
    set(() => home, null, () => { root.style.transition = ''; play('wave', 'happy'); });
  }
  show(true);
  remember(session, SEEN_KEY, '1');
  if (!still) {
    const wake = async (): Promise<void> => {
      const { createPet } = await import('./mascot-pet');
      const ready = await createPet({
        root, canvas, base: root.dataset.base!, rig, actor, acts, view: VIEW, sharpness, play, loose,
        act: () => act, going: () => goal !== null, pos: () => (standing ? corner() : motion.pos), size: () => size, home: () => home,
        place: (pos) => { motion = { pos, vel: { x: 0, y: 0 } }; apply(); },
        settle: settleAt,
        walkTo: (at, then) => { leaveLedge(); set(() => at, null, then); },
      });
      if (!touch.held) { pet = ready; return; }
      addEventListener('pointerup', () => { setTimeout(() => { pet = ready; }); }, { once: true });
    };
    wake().catch((e: unknown) => console.warn('吉祥物的新動作沒有載入：', e instanceof Error ? e.message : e));
  }
  return {
    open: () => {
      closed = false;
      show(true);
      if (!still) play('wave', 'happy');
    },
  };
}

const root = document.querySelector<HTMLElement>('[data-site-mascot]');
if (root) {
  // 用上一頁回來時，如果造型已經換過就重新載入
  const worn = (): string | null => read(local, root.dataset.wornKey!), wearing = worn();
  addEventListener('pageshow', (e) => { if (e.persisted && worn() !== wearing) location.reload(); });
  const back = document.querySelector<HTMLButtonElement>('[data-mascot-back]');
  let site: Site | null = null;
  const setOff = (off: boolean): void => {
    remember(local, OFF_KEY, off ? '1' : null);
    if (back) back.hidden = !off;
  };
  const boot = async (): Promise<void> => {
    try {
      site = await start(root, () => setOff(true));
    } catch (e: unknown) {
      root.hidden = true;
      console.warn('吉祥物沒有載入：', e instanceof Error ? e.message : e);
    }
  };
  const whenIdle = (): void => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => void boot(), { timeout: 4000 }); else setTimeout(boot, 1500);
  };
  back?.addEventListener('click', () => {
    setOff(false);
    if (site) site.open(); else void boot();
  });
  if (recall(local, OFF_KEY)) setOff(true);
  else if (document.readyState === 'complete') whenIdle();
  else addEventListener('load', whenIdle, { once: true });
}
