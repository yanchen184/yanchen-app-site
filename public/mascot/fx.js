// 疊在角色上的漫畫符號：漩渦眼、頭上的星星、愛心、生氣、落地的灰塵。畫在另一張透明 canvas，位置跟著臉走。
const TAU = Math.PI * 2, INK = '#0a0a0a', STAR = '#ffc928', HEART = '#f2566b', MAD = '#e2483d', PUFF = '#fffdf6';
const EYES = new Set(['iris', 'eyewhite', 'lash']);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** 漩渦眼時不畫原本的眼睛；給 rig.draw 的第二個參數 */
export const only = (st) => ((st.fx?.swirl || 0) > 0.5 ? (m) => !EYES.has(m.name) : undefined);

/** 臉上一點目前在哪裡：找出它所在的三角形，照頂點現在的位置換算 */
const pins = new WeakMap();
const pinOf = (mesh, x, y) => {
  const key = `${x},${y}`, known = pins.get(mesh) || {};
  if (known[key]) return known[key];
  const { xy, tris } = mesh;
  let best = null, off = Infinity;
  for (let i = 0; i < tris.length; i += 3) {
    const [a, b, c] = [tris[i] * 2, tris[i + 1] * 2, tris[i + 2] * 2], d = (xy[b + 1] - xy[c + 1]) * (xy[a] - xy[c]) + (xy[c] - xy[b]) * (xy[a + 1] - xy[c + 1]);
    if (!d) continue;
    const u = ((xy[b + 1] - xy[c + 1]) * (x - xy[c]) + (xy[c] - xy[b]) * (y - xy[c + 1])) / d, v = ((xy[c + 1] - xy[a + 1]) * (x - xy[c]) + (xy[a] - xy[c]) * (y - xy[c + 1])) / d, miss = Math.max(0, -u, -v, u + v - 1);
    if (miss < off) { off = miss; best = [[a, u], [b, v], [c, 1 - u - v]]; }
  }
  pins.set(mesh, { ...known, [key]: best });
  return best;
};
const spot = (mesh, x, y) => pinOf(mesh, x, y).reduce(([X, Y], [i, k]) => [X + mesh.out[i] * k, Y + mesh.out[i + 1] * k], [0, 0]);

const stroke = (g, width) => { g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); };
const starPath = (g, r) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, d = i % 2 ? r * 0.5 : r; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  g.closePath();
};
const heartPath = (g, r) => {
  g.beginPath(); g.moveTo(0, r * 0.95);
  g.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.85, -r * 1.15, 0, -r * 0.38);
  g.bezierCurveTo(r * 0.85, -r * 1.15, r * 1.5, -r * 0.1, 0, r * 0.95); g.closePath();
};
const at = (g, x, y, r, k, a, paint) => { if (k <= 0 || a <= 0) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.globalAlpha = clamp(a); paint(); g.restore(); };

const spiral = (g, turn, r) => {
  g.beginPath();
  for (let i = 0; i <= 44; i++) { const q = i / 44, a = turn + q * TAU * 2.3, d = 3 + q * (r - 3); g.lineTo(Math.cos(a) * d, Math.sin(a) * d * 1.06); }
};

/** 頭的位置、角度，以及頭頂往上的方向 */
const headOf = (face) => {
  const chin = spot(face, 661, 505), top = spot(face, 661, 260), dx = top[0] - chin[0], dy = top[1] - chin[1], n = Math.hypot(dx, dy) || 1;
  return { x: (chin[0] + top[0]) / 2, y: (chin[1] + top[1]) / 2, ux: dx / n, uy: dy / n, tilt: Math.atan2(dx, -dy) };
};

/** 頭的中心現在在哪裡，骨架座標 */
export const headAt = (rig) => { const { x, y } = headOf(rig.meshes.find((m) => m.name === 'face')); return { x, y }; };

/** 畫這一格的符號。hearts 是 [{ age, x, y, size }]，age 是秒，x、y 是冒出來的位置 */
export function paint(canvas, rig, st, t, hearts = []) {
  const g = canvas.getContext('2d'), fx = st.fx || {}, busy = hearts.length || Object.values(fx).some(Boolean);
  if (!busy && canvas.dataset.clean) return;
  if (busy) delete canvas.dataset.clean; else canvas.dataset.clean = '1';
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  if (!busy) return;
  const { s, ox, oy } = rig.view(), face = rig.meshes.find((m) => m.name === 'face'), head = headOf(face);
  g.setTransform(s, 0, 0, s, ox, oy);

  if (fx.swirl > 0.5) {
    for (const [x, way] of [[600, 1], [728, -1]]) {
      const [ex, ey] = spot(face, x, 412);
      at(g, ex, ey, head.tilt, 1, 1, () => { spiral(g, way * t * 7, 37); stroke(g, 9.5); });
    }
  }
  if (fx.stars) {
    // 五顆星繞著頭頂轉，轉到後面時小一點、淡一點
    // 趴著時只跟著頭歪一半，星星留在頭的上方
    const tilt = head.tilt * 0.5, cx = head.x + Math.sin(tilt) * 265, cy = head.y - Math.cos(tilt) * 265;
    const ring = Array.from({ length: 5 }, (_, i) => t * 4.4 + i * TAU / 5).map((a) => ({ x: Math.cos(a) * 205, y: Math.sin(a) * 46, near: (Math.sin(a) + 1) / 2, a }));
    for (const p of [...ring].sort((a, b) => a.near - b.near)) {
      const c = Math.cos(tilt), k = Math.sin(tilt);
      at(g, cx + c * p.x - k * p.y, cy + k * p.x + c * p.y, p.a * 0.6, (0.62 + 0.45 * p.near) * clamp(fx.stars), 0.55 + 0.45 * p.near, () => { starPath(g, 44); g.fillStyle = STAR; g.fill(); stroke(g, 8); });
    }
  }
  if (fx.mad) {
    // 倒豎的眉毛
    for (const way of [-1, 1]) {
      const [x, y] = spot(face, 664 + way * 66, 352);
      at(g, x, y, head.tilt + way * -0.42, 1, fx.mad, () => { g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(0, -7, 34, 0); stroke(g, 15); });
    }
    // 青筋：四個往外彎的角
    const throb = 1 + 0.12 * Math.sin(t * 16), side = Math.cos(head.tilt) * 175, x = head.x + side + head.ux * 175, y = head.y + head.uy * 175 + Math.sin(head.tilt) * 175;
    at(g, x, y, 0.2, throb * fx.mad, fx.mad, () => {
      for (const [w, color] of [[27, '#fff'], [15, MAD]]) for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(14, 50); g.quadraticCurveTo(14, 14, 50, 14); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = color; g.stroke(); g.restore();
      }
    });
  }
  if (fx.steam !== undefined) {
    for (const [i, way] of [-1, 1, -1, 1].entries()) {
      const p = ((fx.steam - 0.35 - i * 0.24) % 0.96) / 0.96;
      if (fx.steam < 0.35 + i * 0.24 || fx.steam > 2.1) continue;
      at(g, head.x + way * (200 + 90 * p), head.y - 60 - 60 * p, 0, 0.55 + 0.6 * p, 1 - p, () => { g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.fillStyle = PUFF; g.fill(); stroke(g, 7); });
    }
  }
  if (fx.puff !== undefined && fx.puff < 0.5) {
    const p = fx.puff / 0.5;
    for (const [way, k] of [[-1, 1], [1, 1], [-1, 0.6], [1, 0.6]]) at(g, 669 + (fx.puffAt || 0) + way * ((fx.puffAt ? 380 : 250) + 190 * p * k), 1222 - 46 * p * (1.6 - k), 0, (0.6 + 0.7 * p) * k, 1 - p, () => { g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fillStyle = PUFF; g.fill(); stroke(g, 7); });
  }
  for (const h of hearts) {
    const p = h.age / 1.25;
    at(g, h.x + 16 * Math.sin(h.age * 5 + h.x), h.y - 190 * p, 0.16 * Math.sin(h.age * 4 + h.x), h.size * clamp(p / 0.12) * (1 + 0.25 * Math.max(0, 1 - Math.abs(p - 0.14) / 0.1)), clamp((1 - p) / 0.35), () => { heartPath(g, 46); g.fillStyle = HEART; g.fill(); stroke(g, 8); });
  }
}
