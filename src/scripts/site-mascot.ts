/** 內頁吉祥物：第一次走進來揮手，之後待機；捲到底拍手，點一下換一個動作。關掉後記住，頁尾可以找回。 */
interface Rig {
  draw(st: unknown): void;
  setView(view: readonly number[]): void;
}
interface Actor {
  st: unknown;
  pose(t: number, dt: number): void;
  play(name: string, options?: { mood?: string; seed?: number; soft?: boolean }): void;
}
interface Modules {
  createRig(canvas: HTMLCanvasElement, base: string, options: { atlasName: string }): Promise<Rig>;
  createActor(rig: Rig): Actor;
  ACTS: Record<string, { dur: number }>;
}

const OFF_KEY = 'site-mascot-off', SEEN_KEY = 'site-mascot-seen';
const VIEW = [160, -221, 1020, 1475] as const;     // 骨架座標裡要畫的範圍，留給跳起來與舉手；改了要一起改 SiteMascot.astro 的 canvas 尺寸
const STAY_MS = 5000;                              // 底下有正文時，最多站這麼久
const CONTENT = 'p, li, h1, h2, h3, h4, h5, h6, img, video, iframe, pre, table, figure, input, textarea, button, a';
const IDLE_MS = 1000 / 30;
const WALK_IN_S = 1.4;
const TRICKS = ['wave', 'jump', 'thumb', 'clap', 'nod', 'think'] as const;
const SMALL_TRICKS = ['clap', 'nod', 'think'] as const;       // 手機站在正文旁的留白，只播手臂不往外伸的動作
const narrow = matchMedia('(max-width: 767px)');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const remember = (store: () => Storage, key: string, value: string | null): void => {
  try {
    if (value === null) store().removeItem(key); else store().setItem(key, value);
  } catch { /* 瀏覽器停用儲存空間時，只影響這一頁 */ }
};
const recall = (store: () => Storage, key: string): boolean => {
  try { return store().getItem(key) !== null; } catch { return false; }
};
const local = (): Storage => localStorage, session = (): Storage => sessionStorage;

async function load(base: string, canvas: HTMLCanvasElement): Promise<{ rig: Rig; actor: Actor; acts: Modules['ACTS'] }> {
  const [{ createRig }, { createActor }, { ACTS }] = await Promise.all([
    import(/* @vite-ignore */ `${base}rig.js`) as Promise<Pick<Modules, 'createRig'>>,
    import(/* @vite-ignore */ `${base}actor.js`) as Promise<Pick<Modules, 'createActor'>>,
    import(/* @vite-ignore */ `${base}acts.js`) as Promise<Pick<Modules, 'ACTS'>>,
  ]);
  const rig = await createRig(canvas, `${base}skins/yanchen/`, { atlasName: 'atlas-small.webp' });
  rig.setView(VIEW);
  await new Promise(requestAnimationFrame);
  return { rig, actor: createActor(rig), acts: ACTS };
}

interface Site { open(): void }

async function start(root: HTMLElement, onClose: () => void): Promise<Site> {
  const canvas = root.querySelector('canvas')!, hit = root.querySelector<HTMLButtonElement>('[data-hit]')!;
  const { rig, actor, acts } = await load(root.dataset.base!, canvas);
  root.hidden = false;

  let act = 'idle', began = 0, last = 0, frame = 0, trick = 0, walking = false, cheered = false, lost = false;
  let open = false, closed = false, lastY = scrollY, stay = 0;

  const resize = (): void => {
    const d = Math.min(devicePixelRatio, 2) * (narrow.matches ? 2 : 1);     // 手機上縮得很小，畫大一倍再縮，線條才乾淨
    canvas.width = Math.round(canvas.clientWidth * d);
    canvas.height = Math.round(canvas.clientHeight * d);
    if (still) rig.draw(actor.st);
  };
  const play = (name: string, mood = 'auto'): void => {
    act = name;
    began = 0;
    actor.play(name, { mood, soft: true, seed: 1 + Math.floor(Math.random() * 1000) });
  };
  const tick = (now: number): void => {
    frame = requestAnimationFrame(tick);
    if (act === 'idle' && now - last < IDLE_MS - 2) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
    last = now;
    if (act !== 'idle' && !walking && began >= acts[act].dur) play('idle');
    actor.pose(began, dt);
    rig.draw(actor.st);
    began += dt;
  };
  const run = (): void => {
    const on = open && !document.hidden && !still && !lost;
    if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
  };
  /** 角色站的位置底下有沒有正文 */
  const covers = (): boolean => {
    const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = root;     // 收起來時有位移，不能用畫面上的位置
    return [0.3, 0.5, 0.7].some((u) => [0.3, 0.5, 0.7, 0.95].some((v) => document
      .elementsFromPoint(left + width * u, top + height * v)
      .some((el) => !root.contains(el) && el.closest(CONTENT) !== null)));
  };
  const leaveSoon = (): void => {
    clearTimeout(stay);
    stay = window.setTimeout(() => { if (act !== 'idle') leaveSoon(); else if (!atEnd() && covers()) show(false); }, STAY_MS);
  };
  const blocked = (): boolean => narrow.matches && covers();
  const show = (wanted: boolean): void => {
    const on = wanted && !blocked();
    if (on === open || (on && (closed || lost))) return;
    open = on;
    root.toggleAttribute('data-open', on);
    root.inert = !on;
    if (on) leaveSoon(); else clearTimeout(stay);
    run();
  };

  /** 從畫面右邊走進來。側面圖朝右，走進來時左右鏡射 */
  const walkIn = async (): Promise<void> => {
    walking = true;
    play('walk');
    const step = canvas.animate([{ transform: 'translateX(100%) scaleX(-1)' }, { transform: 'translateX(0) scaleX(-1)' }], { duration: WALK_IN_S * 1000, easing: 'linear' });
    await step.finished;
    walking = false;
    play(narrow.matches ? 'clap' : 'wave', 'happy');
    canvas.animate([{ transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }], { duration: 160, easing: 'ease-out' });
  };

  const atEnd = (): boolean => scrollY > innerHeight && scrollY + innerHeight > document.documentElement.scrollHeight - 400;
  const onScroll = (): void => {
    const dy = scrollY - lastY;
    if (Math.abs(dy) < 8) return;
    lastY = scrollY;
    const end = atEnd();
    show(dy < 0 || end || (open && !covers()));
    if (end && !cheered && !still && !walking) { cheered = true; play('clap'); }
  };

  hit.addEventListener('click', () => {
    if (still || walking) return;
    const tricks = narrow.matches ? SMALL_TRICKS : TRICKS;
    play(tricks[trick % tricks.length]);
    leaveSoon();
    trick += 1;
  });
  if (still) hit.remove();
  root.querySelector('[data-close]')!.addEventListener('click', () => {
    show(false);
    closed = true;
    onClose();
  });
  canvas.addEventListener('webglcontextlost', () => { lost = true; show(false); });
  document.addEventListener('visibilitychange', run);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', resize);

  actor.play('idle', { soft: true });
  actor.pose(0);
  resize();
  rig.draw(actor.st);
  show(true);
  if (!still && !recall(session, SEEN_KEY)) void walkIn();
  remember(session, SEEN_KEY, '1');
  return {
    open: () => {
      closed = false;
      show(true);
      if (!still) play(narrow.matches ? 'clap' : 'wave', 'happy');
    },
  };
}

const root = document.querySelector<HTMLElement>('[data-site-mascot]');
if (root) {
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
