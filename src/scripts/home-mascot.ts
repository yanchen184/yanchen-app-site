/** 首頁吉祥物的外殼：延後載入、在 Hero 與右下角圓窗之間搬移、把滑鼠／觸控／捲動轉給共用的個性模組。 */

type Vec = [number, number];
type View = [number, number, number, number];
export type { Hit, Motion, Rig };
interface MotionState { belly: Vec }
interface Hit { zone: string; x: number; y: number }
interface Rig {
  draw(st: MotionState): void;
  hit(x: number, y: number, st: MotionState): Hit | null;
  view(): { s: number };
  setView(v: View): void;
}
interface Motion {
  st: MotionState;
  act: { press(x: number, y: number): void };
  update(dt: number): void;
  look(v: Vec | null): void;
  pull(x: number, y: number): void;
  drop(): void;
}
interface Mind {
  mood: string;
  glancing: boolean;
  touch(zone: string, x?: number, y?: number): void;
  near(on: boolean): void;
  grab(): void;
  drop(): void;
  scroll(dy: number): void;
  bye(): void;
  tick(dt: number): void;
}
interface Body { rig: Rig; motion: Motion }
interface RigModule { createRig(c: HTMLCanvasElement, base: string, o: { atlasName: string }): Promise<Rig> }
interface MotionModule { createMotion(rig: Rig, o: { calm: number; restless: boolean }): Motion }
interface MindModule { createMind(m: Motion, o: { say(kind: string): void }): Mind }
interface Talk { text: string; label: string; href: string }

const STAGE_VIEW: View = [61, -160, 1200, 1071];
const DOCK_VIEW: View = [401, 130, 520, 520];
const DOCK_WAVE_VIEW: View = [381, 110, 700, 700];
const STEP = 1 / 60;
const DRAG_START = 10;
const BUBBLE_MS = 3200;
const TALK_MS = 7000;
const WAVE_MS = 2900;
const BYE_GAP_MS = 30000;
const END_ZONE = 160;
const PIXELS_PER_UNIT = 0.42;
const STILL_POSE_S = 0.7;
const STILL_REST_MS = 2600;

const LINES: Record<string, string> = {
  hi: '嗨，歡迎。戳戳看我。',
  angry: '再戳我要生氣了。摸摸頭才原諒你。',
  grumpy: '哼。',
  forgive: '好啦，原諒你。',
  pat: '嘿嘿。',
  shy: '別摸了，會害羞。',
  held: '放我下來。',
  back: '呼，回來了。',
  sleep: 'Zzz',
  wake: '我沒有睡著。',
  lateWake: '這麼晚還沒睡？',
};
const BYE_TEXT = '看到最後了，謝謝你。';

const must = <T extends Element>(root: ParentNode, sel: string): T => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`吉祥物缺少元素：${sel}`);
  return el;
};
const clamp1 = (v: number): number => Math.min(1, Math.max(-1, v));

/** 訪客穿著的造型代碼；沒換過，或瀏覽器不准讀時是 null */
const wornCode = (root: HTMLElement): string | null => {
  try { return localStorage.getItem(root.dataset.wornKey ?? ''); } catch { return null; }
};

/** 預設的半身角色 */
async function original(lab: string, canvas: HTMLCanvasElement, still: boolean): Promise<Body> {
  const [{ createRig }, { createMotion }] = await Promise.all([
    import(/* @vite-ignore */ `${lab}rig.js`) as Promise<RigModule>,
    import(/* @vite-ignore */ `${lab}motion.js`) as Promise<MotionModule>,
  ]);
  const rig = await createRig(canvas, lab, { atlasName: 'atlas-half.webp' });
  return { rig, motion: createMotion(rig, { calm: still ? 0 : 1, restless: false }) };
}

/** 訪客換過裝就穿他的造型，沒換過或穿不上時是 null */
async function dressed(root: HTMLElement, canvas: HTMLCanvasElement): Promise<Body | null> {
  if (!wornCode(root)) return null;
  try {
    const { base = '', parts = '', partsVersion = '' } = root.dataset;
    return await (await import('./dressup/home-doll')).createDoll(canvas, { base, parts, version: partsVersion });
  } catch (e: unknown) {
    console.warn('換好的造型沒有載入：', e instanceof Error ? e.message : e);
    return null;
  }
}

async function start(root: HTMLElement): Promise<void> {
  const lab = root.dataset.lab ?? '';
  const talks = JSON.parse(root.dataset.talks ?? '[]') as Talk[];
  const stage = must<HTMLElement>(root, '[data-mascot-stage]');
  const dock = must<HTMLElement>(root, '[data-mascot-dock]');
  const actor = must<HTMLElement>(root, '[data-mascot-actor]');
  const canvas = must<HTMLCanvasElement>(root, 'canvas');
  const hit = must<HTMLButtonElement>(root, '.mascot-hit');
  const bubble = must<HTMLElement>(root, '[data-mascot-bubble]');
  const text = must<HTMLElement>(bubble, '[data-mascot-text]');
  const link = must<HTMLAnchorElement>(bubble, 'a');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 767px)');

  const [{ createMind }, { rig, motion }] = await Promise.all([
    import(/* @vite-ignore */ `${lab}mind.js`) as Promise<MindModule>,
    dressed(root, canvas).then((body) => body ?? original(lab, canvas, still)),
  ]);

  // ── 泡泡 ──
  let talkIndex = 0;
  let bubbleTimer = 0;
  let waveUntil = 0;
  const hideBubble = (): void => { bubble.removeAttribute('data-open'); bubble.inert = true; };
  const hideLater = (ms: number): void => {
    clearTimeout(bubbleTimer);
    bubbleTimer = window.setTimeout(() => {
      if (bubble.matches(':hover, :focus-within')) hideLater(1000); else hideBubble();
    }, ms);
  };
  const show = (line: string, talk: Talk | undefined, ms: number): void => {
    text.textContent = line;
    link.hidden = !talk;
    if (talk) { link.href = talk.href; link.textContent = talk.label; }
    bubble.inert = false;
    bubble.setAttribute('data-open', '');
    if (Number.isFinite(ms)) hideLater(ms); else clearTimeout(bubbleTimer);
  };
  const say = (kind: string): void => {
    if (kind === 'hi' || kind === 'bye') waveUntil = performance.now() + WAVE_MS;
    if (kind === 'bye') { show(BYE_TEXT, talks.at(-1), TALK_MS); return; }
    if (kind === 'poke') {
      const talk = talks[talkIndex % talks.length];
      talkIndex += 1;
      show(talk.text, talk, TALK_MS);
      return;
    }
    show(LINES[kind] ?? '', undefined, kind === 'sleep' ? Infinity : BUBBLE_MS);
  };
  const mind = createMind(motion, { say });
  if (mind.mood === 'sleep') say('sleep');

  // ── 畫面 ──
  let docked = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let view: View = STAGE_VIEW;
  const targetView = (): View => (!docked ? STAGE_VIEW : performance.now() < waveUntil ? DOCK_WAVE_VIEW : DOCK_VIEW);
  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const [, , vw, vh] = docked ? DOCK_WAVE_VIEW : STAGE_VIEW;
    const k = Math.max(devicePixelRatio || 1, PIXELS_PER_UNIT / Math.min(w / vw, h / vh));
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
  };
  const paint = (dt: number): void => {
    motion.update(dt);
    const target = targetView();
    const ease = 1 - Math.exp(-dt * 9);
    view = view.map((v, i) => v + (target[i] - v) * ease) as View;
    rig.setView(view);
    rig.draw(motion.st);
  };
  const loop = (t: number): void => {
    const dt = Math.min(Math.max((t - last) / 1000, 0.001), 0.05);
    last = t;
    mind.tick(dt);
    paint(dt);
    frame = requestAnimationFrame(loop);
  };
  const run = (): void => {
    const on = !still && visible && !document.hidden;
    if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
  };
  /** 減少動畫：不跑迴圈，把動作算到定格的那一刻，只畫一張 */
  const pose = (seconds: number): void => {
    for (let t = 0; t < seconds; t += STEP) motion.update(STEP);
    view = targetView();
    paint(STEP);
  };
  let restTimer = 0;
  const poseAndRest = (): void => {
    if (!still) return;
    pose(STILL_POSE_S);
    clearTimeout(restTimer);
    restTimer = window.setTimeout(() => {
      for (let t = 0; t < 10; t += STEP) mind.tick(STEP);
      pose(4);
    }, STILL_REST_MS);
  };

  // ── 站在 Hero，或收進右下角 ──
  let atEnd = false;
  let byeAt = -BYE_GAP_MS;
  let stageSeen = true;
  const place = (): void => {
    const next = !stageSeen && (!phone.matches || atEnd);
    dock.toggleAttribute('data-open', next);
    visible = stageSeen || next;
    if (next !== docked) {
      docked = next;
      hideBubble();
      (docked ? dock : stage).append(actor);
      view = targetView();
      resize();
      if (still) pose(STEP);
      if (mind.mood === 'sleep') say('sleep');
    }
    run();
  };
  new IntersectionObserver(([e]) => { stageSeen = e.isIntersecting; place(); }, { rootMargin: '0px 0px -40px 0px' }).observe(stage);
  new ResizeObserver(() => { resize(); if (still) pose(STEP); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  phone.addEventListener('change', place);

  let lastY = scrollY;
  addEventListener('scroll', () => {
    const dy = scrollY - lastY;
    lastY = scrollY;
    if (!still) mind.scroll(dy);
    const end = scrollY > innerHeight && scrollY + innerHeight > document.documentElement.scrollHeight - END_ZONE;
    if (end === atEnd) return;
    atEnd = end;
    place();
    if (!end || performance.now() - byeAt < BYE_GAP_MS) return;
    byeAt = performance.now();
    mind.bye();
    poseAndRest();
  }, { passive: true });

  // ── 滑鼠與觸控 ──
  let drag: { id: number; x: number; y: number; moved: boolean; on: Hit | null } | null = null;
  if (!still) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || drag || !visible) return;
      const r = hit.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.45);
      if (!mind.glancing) motion.look([clamp1(dx / 420), clamp1(dy / 320)]);
      mind.near(Math.hypot(dx, dy) < r.height * 0.95);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { motion.look(null); mind.near(false); });
  }
  hit.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    hit.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, on: rig.hit(e.clientX, e.clientY, motion.st) };
    if (drag.on && !still) motion.act.press(drag.on.x, drag.on.y);
  });
  hit.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || still) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > DRAG_START) { drag.moved = true; mind.grab(); }
    if (!drag.moved) return;
    const unit = canvas.width / canvas.clientWidth / rig.view().s;
    motion.pull(dx * unit, dy * unit);
  });
  const release = (e: PointerEvent): void => {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, on } = drag;
    drag = null;
    if (moved) { motion.drop(); mind.drop(); return; }
    if (e.type !== 'pointerup' || !on) return;
    mind.touch(on.zone, on.x, on.y);
    poseAndRest();
  };
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', release);
  // 鍵盤觸發的 click，detail 為 0
  hit.addEventListener('click', (e) => { if (e.detail === 0) { mind.touch('arm'); poseAndRest(); } });
  bubble.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hit.focus(); hideBubble(); } });

  canvas.addEventListener('webglcontextlost', () => {
    visible = false;
    run();
    root.dataset.state = 'off';
    dock.removeAttribute('data-open');
  });

  resize();
  pose(still ? 1 : STEP);
  root.dataset.state = 'ready';
  run();
}

const root = document.querySelector<HTMLElement>('[data-mascot]');
if (root) {
  // 用上一頁回來時，如果造型已經換過就重新載入
  const wearing = wornCode(root);
  addEventListener('pageshow', (e) => { if (e.persisted && wornCode(root) !== wearing) location.reload(); });
  const boot = (): void => {
    start(root).catch((e: unknown) => {
      root.dataset.state = 'off';
      console.warn('吉祥物沒有載入：', e instanceof Error ? e.message : e);
    });
  };
  const whenIdle = (): void => {
    if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 4000 }); else setTimeout(boot, 1500);
  };
  if (document.readyState === 'complete') whenIdle(); else addEventListener('load', whenIdle, { once: true });
}
