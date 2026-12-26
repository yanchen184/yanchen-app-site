import { createRig, clamp } from './rig.js';
import { createMotion } from './motion.js';
import { createScene } from './scene.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#c'), back = $('#back'), front = $('#front');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1;
const NOTE = {
  'atlas.webp': '頭髮、圍巾、袖子底下原本看不到的地方，由 AI 和程式補上。',
  'atlas-cut.webp': '只留原圖看得到的像素。側轉或揮手，就會露出破洞。',
};
let rig, motion, scene, showMesh = false, apart = 0, apartTo = 0, zoom = 0, sparks = [];

const setYaw = (deg) => {
  const v = Math.round(clamp(deg, -30, 30));
  motion.hold(v); $('#yaw').value = v; $('#yawv').textContent = `${v}°`;
};

const toggle = (el, on) => el.setAttribute('aria-pressed', !!on);

const doFist = () => { const open = motion.act.fist(); toggle($('#fist'), open); $('#fist').textContent = open ? '握起手' : '張開手'; };
const spark = (x, y) => { sparks = [...sparks, { x, y, t: 0 }]; };
const react = {
  belly: (x, y) => { const [a, b] = [x ?? rig.data.zones.belly[0], y ?? rig.data.zones.belly[1]]; motion.act.belly(a, b); spark(a, b); scene.blow(0.5); },
  pat: (x, y) => { const [a, b] = [x ?? 640, y ?? 170]; motion.act.pat(a, b); spark(a, b); },
  wave: () => motion.act.wave(),
  fist: doFist,
};
const BY_ZONE = { head: 'pat', hand: 'fist', arm: 'wave', belly: 'belly', body: 'belly' };

/** 角色上層的 2D 圖：點擊時的墨線、網格與骨頭 */
function drawOverlay(dt) {
  const g = front.getContext('2d'), { s, ox, oy } = rig.view();
  g.save(); g.setTransform(s, 0, 0, s, ox, oy); g.lineCap = 'round';
  sparks = sparks.map((p) => ({ ...p, t: p.t + dt })).filter((p) => p.t < 0.34);
  for (const p of sparks) {
    const k = p.t / 0.34, r = 46 + 62 * (1 - (1 - k) ** 3);
    g.strokeStyle = '#17150f'; g.lineWidth = 8 * (1 - k); g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; g.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); g.lineTo(p.x + Math.cos(a) * (r + 26 * (1 - k)), p.y + Math.sin(a) * (r + 26 * (1 - k))); }
    g.stroke();
  }
  if (showMesh) {
    g.lineWidth = 1 / s; g.strokeStyle = 'rgba(31,95,191,.6)'; g.beginPath();
    for (const m of rig.visible(motion.st)) for (let i = 0; i < m.tris.length; i += 3) {
      const [a, b, c] = [m.tris[i] * 2, m.tris[i + 1] * 2, m.tris[i + 2] * 2], o = m.out;
      g.moveTo(o[a], o[a + 1]); g.lineTo(o[b], o[b + 1]); g.lineTo(o[c], o[c + 1]); g.closePath();
    }
    g.stroke(); g.lineWidth = 5; g.strokeStyle = g.fillStyle = '#c22f2f';
    rig.joints().forEach(([x, y, px, py]) => {
      if (px !== undefined) { g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); }
      g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
    });
  }
  g.restore();
}

/** 平常是半身近景，拆開圖層或看骨架時拉遠到全身 */
function frame(dt) {
  apart += (apartTo - apart) * (1 - Math.exp(-dt * 9));
  zoom += ((apartTo || showMesh ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 7));
  rig.explode(apart);
  const { close, view } = rig.data;
  rig.setView(close.map((v, i) => v + (view[i] - v) * zoom));
}

function step(dt) {
  const { sway, yaw } = motion.update(dt);
  frame(dt);
  scene.draw(dt, yaw, sway);
  rig.draw(motion.st);
  drawOverlay(dt);
}

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
  for (const c of [canvas, back, front]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
}

function bindStage() {
  let drag = null;
  const gaze = (e) => { const r = canvas.getBoundingClientRect(); motion.look([clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 0.7, -1, 1)]); };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, yaw: +$('#yaw').value, moved: false, hit: rig.hit(e.clientX, e.clientY, motion.st) };
    if (drag.hit && ['belly', 'body', 'head'].includes(drag.hit.zone)) react[BY_ZONE[drag.hit.zone]](drag.hit.x, drag.hit.y);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) { if (e.pointerType === 'mouse') { gaze(e); canvas.style.cursor = rig.hit(e.clientX, e.clientY, motion.st) ? 'pointer' : 'default'; } return; }
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 10) drag.moved = true;
    if (drag.moved) setYaw(drag.yaw + dx * 0.25);
  });
  canvas.addEventListener('pointerleave', () => motion.look(null));
  const end = (e) => {
    if (drag && !drag.moved && e.type === 'pointerup' && drag.hit && ['hand', 'arm'].includes(drag.hit.zone)) react[BY_ZONE[drag.hit.zone]]();
    drag = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
}

function bindPanel() {
  for (const k of Object.keys(react)) $('#' + k).onclick = () => react[k]();
  $('#yaw').oninput = (e) => setYaw(+e.target.value);
  $('#bounce').oninput = (e) => { motion.setBounce(e.target.value / 100); $('#bouncev').textContent = `${e.target.value}%`; };
  $('#mesh').onclick = (e) => { showMesh = !showMesh; toggle(e.target, showMesh); };
  $('#apart').onclick = (e) => { apartTo = apartTo ? 0 : 1; toggle(e.target, apartTo); };
  document.querySelectorAll('[data-atlas]').forEach((b) => b.onclick = async () => {
    await rig.useAtlas(b.dataset.atlas);
    document.querySelectorAll('[data-atlas]').forEach((q) => toggle(q, q === b));
    $('#atlasnote').textContent = NOTE[b.dataset.atlas];
  });
  new ResizeObserver(resize).observe(canvas);
}

let last = 0, frames = 0, cost = 0, mark = 0;
function loop(t) {
  const dt = clamp((t - last) / 1000, 0.001, 0.05);
  last = t;
  const c0 = performance.now();
  step(dt);
  cost += performance.now() - c0; frames++;
  if (t - mark > 1000) {
    $('#fps').textContent = `${Math.round(frames * 1000 / (t - mark))} fps`;
    $('#cpu').textContent = `${(cost / frames).toFixed(2)} ms`;
    frames = 0; cost = 0; mark = t;
  }
  requestAnimationFrame(loop);
}

try {
  [rig, scene] = await Promise.all([createRig(canvas, './'), createScene(back, front, './', { calm })]);
  motion = createMotion(rig, { calm });
  resize(); bindStage(); bindPanel();
  $('#geo').textContent = `${rig.meshes.reduce((n, m) => n + m.z.length, 0)}／${rig.meshes.reduce((n, m) => n + m.tris.length / 3, 0)}`;
  const kb = performance.getEntriesByType('resource').reduce((n, r) => n + r.transferSize, 0);
  $('#kb').textContent = kb ? `${Math.round(kb / 1024)} KB` : '快取中';
  $('#msg').remove();
  window.RIG = { rig, motion, scene, st: motion.st, sp: motion.sp, act: react, step, setYaw };
  requestAnimationFrame((t) => { last = mark = t; loop(t); });
} catch (e) {
  $('#msg').textContent = `載入失敗：${e.message}`;
  console.error(e);
}
