// 舞台：把搭配穿到角色身上，換裝時動作不中斷。
import { createWardrobe } from './doll.js';

const FRAME = 1 / 30, BELLY = [661, 793];
const LOOPS = ['idle', 'walk', 'run'];                 // 一直做下去的動作，其他做完一次回到待機
const VIEW = [10, -370, 1303, 1660];                   // 取景範圍，跳起來、大帽子、跑步甩開的長髮都裝得下
const PHOTO = { height: 1700, pad: 40 };               // 存圖時整個取景的高度、裁切後四周留的邊（像素）

/** 戳到的部位 → 反應 */
const reactionOf = ({ name, limb, part }) => {
  if (limb) return limb === 'R' ? 'pokeR' : 'pokeL';
  if (part === 'head' || /^(hair|lock|tail|tie)/.test(name)) return 'pokeHead';
  if (/_(L|N)$/.test(name) && /^(shoe|sneaker|shank|shin)/.test(name)) return 'stompL';
  if (/_(R|F)$/.test(name) && /^(shoe|sneaker|shank|shin)/.test(name)) return 'stompR';
  return 'pokeBelly';
};

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ base: string, engine: string, still: () => boolean, onAct?: (name: string) => void }} options base 是零件、engine 是動作程式（public/mascot/）的網址；still 為 true 時不自動播放，只有點動作才動
 */
export function createStage(canvas, { base, engine, still, onAct = () => {} }) {
  const wardrobe = createWardrobe(base), engineReady = Promise.all(['rig', 'actor', 'acts'].map((name) => import(/* @vite-ignore */ `${engine}${name}.js`))).then((modules) => Object.assign({}, ...modules));
  let ACTS, buildRig, createActor;
  let rig = null, actor = null, style = null, clip = 'idle', clock = 0, last = 0, wanted = null, busy = null, frame = 0, seen = true;

  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
  };
  const show = () => { if (rig) { fit(); rig.draw(actor.st); } };
  const moving = () => rig && seen && !(still() && clip === 'idle');
  const loop = (now) => {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
    last = now;
    if (!rig) return;
    clock += dt;
    if (clock >= ACTS[clip].dur && (still() || !LOOPS.includes(clip))) start('idle');
    actor.pose(clock, dt);
    show();
    wake();
  };
  const wake = () => { if (!frame && moving()) { last = performance.now(); frame = requestAnimationFrame(loop); } };
  function start(name) { clip = name; clock = 0; actor.play(name, { soft: true }); onAct(name); }

  const dress = async (next) => {
    const [made, loaded] = await Promise.all([wardrobe.assemble(next), engineReady]);
    ({ ACTS, buildRig, createActor } = loaded);
    rig?.dispose();
    rig = buildRig(canvas, made);
    rig.setView(VIEW);
    actor = createActor(rig);
    style = next;
    actor.play(clip);
    for (let t = 0; t < clock; t += FRAME) actor.pose(t, FRAME);      // 新角色從同一個動作的同一個時間點接下去
    actor.pose(clock, FRAME);
    if (!still()) actor.press(...BELLY);
    show();
    wake();
  };

  new ResizeObserver(show).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); rig = null; });
  canvas.addEventListener('webglcontextrestored', () => { if (style) dress(style); });

  return {
    preload: wardrobe.preload,
    /** 換裝。連續換的時候只做最後一次，回傳的 Promise 在穿好之後完成 */
    wear(next) {
      wanted = next;
      busy ||= (async () => { try { while (wanted) { const now = wanted; wanted = null; await dress(now); } } finally { busy = null; } })();
      return busy;
    },
    play(name) { if (rig) { start(name); last = performance.now(); wake(); if (!moving()) { actor.pose(0, FRAME); show(); } } },
    /** 戳畫面上的一點，座標是視窗座標 */
    poke(x, y) {
      const hit = rig?.hit(x, y, actor.st);
      if (!hit) return;
      actor.press(hit.x, hit.y);
      this.play(reactionOf(hit));
    },
    /** 目前這一格的透明 PNG，四周裁到剛好 */
    async photo() {
      const [cw, ch] = [canvas.width, canvas.height], h = PHOTO.height, w = Math.round(h * VIEW[2] / VIEW[3]), full = document.createElement('canvas'), g = full.getContext('2d', { willReadFrequently: true });
      full.width = w; full.height = h;
      canvas.width = w * 2; canvas.height = h * 2;
      rig.draw(actor.st);
      g.imageSmoothingQuality = 'high';
      g.drawImage(canvas, 0, 0, w, h);
      canvas.width = cw; canvas.height = ch;
      rig.draw(actor.st);
      const { data } = g.getImageData(0, 0, w, h);
      let [x0, y0, x1, y1] = [w, h, 0, 0];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const out = document.createElement('canvas'), { pad } = PHOTO;
      out.width = x1 - x0 + 1 + pad * 2; out.height = y1 - y0 + 1 + pad * 2;
      out.getContext('2d').drawImage(full, pad - x0, pad - y0);
      return new Promise((ok, no) => out.toBlob((b) => (b ? ok(b) : no(new Error('存圖失敗'))), 'image/png'));
    },
  };
}
