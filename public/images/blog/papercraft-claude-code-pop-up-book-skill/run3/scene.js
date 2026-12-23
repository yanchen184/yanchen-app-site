// 台北 101 + 夜市：a pop-up night market you can walk through, Taipei 101 rising at the end of the lane.
/*
BRIEF      Taipei night market at night, Taipei 101 behind; stalls, red lanterns, crowds, warm practical light. Walkable.
SUBJECT    a terracotta-brick market lane that bends up the page to the foot of a toy-scale jade 101 (spire in frame);
           the eye goes to the glowing stall signs, then follows the lantern strings to the tower.
STOCK      matte cardstock, quiet fibre; kraft backs.
PALETTE    street #7f7a8c / #6c6880, plaza #b3aab0, lane brick #b77e64 / #9a6450, lantern red #d4442e, vermilion #e0643a,
           gold #f0bf4c, jade #5f9e90 / #9cc8b6, cream #f2e4c4, ink #2b1d18, slate #5b6788, shadow navy (harness night).
LIGHT      night: pale-blue moon key from the left (harness night set), warm lamp pools at every stall and lantern string,
           lit signs / windows / lanterns glow; shadow navy.
LENS       fov 26, pitch 45, sharp band on the lane middle; lanterns and people blur over the bottom edge.
FORMAT     1600x900 review, 16:9 authored.
GROUND     pavement sheet, a torn brick lane with tile courses and grit, a pale granite plaza at the tower, drain covers.
LAYOUT     lane from lower right to the tower (upper left); stalls both sides facing it, seating with red stools lower
           left, scooters and shophouses right, city blocks and hills behind the tower. ~20 kinds.
MOTION     harness hinges (rise with overshoot, staggered from the front); lanterns and people sway lightly.
LIFE       stall steam, grill embers drifting up, stray cats that wander / shy from the hero, lanterns swaying.
TYPES      stalls = box fold counter + back board + slanted awning + valance; 101 = folded frustum segments; shophouses and
           blocks = prism folds; trees = slotted crosses; people, scooters, stools = camera-facing cards; hills = stack.
SOUND      harness paper flaps + steps only.
QA         overview 1600x900, no page errors.
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

const C = {
  street: '#8a8590', streetD: '#76717e', plaza: '#b3aab0', brick: '#b77e64', brickD: '#9a6450', red: '#d4442e', verm: '#e0643a',
  gold: '#f0bf4c', jade: '#5f9e90', jadeL: '#9cc8b6', jadeD: '#3f7a70', cream: '#f2e4c4', ink: '#2b1d18', slate: '#5b6788', slateL: '#7c86a6',
  lamp: '#ffd27a', wood: '#a8683a', teal: '#3f8f86', plum: '#7a4a6a', navy: '#33406a', leaf: '#3f6b55', leafL: '#5f8a5e',
};
const FONT = "'Microsoft JhengHei', 'PingFang TC', 'Noto Sans TC', 'Noto Serif TC', sans-serif";
// the lane: the leading line, lower right -> the foot of the tower (upper left), bending twice in frame
const laneX = (z) => 2 + z * 0.5 + Math.sin(z * 0.22 + 0.5) * 1.6 + Math.sin(z * 0.41) * 0.6;
const TOWER = [-8, -20.5];
const HERO_AT = [laneX(-0.5), -0.5];
const H = createHarness({ ground: C.street, mood: 'night', view: { pitch: 41, dist: 72, target: [-2, 3, -12] }, focus: [laneX(-7), 3, -7], bounds: { x0: -62, x1: 62, z0: -60, z1: 36 }, play: true,
  walkArea: { x0: -16, x1: 14, z0: -16, z1: 9 }, camBox: { x0: -4, x1: 2, z0: -14, z1: -9 }, subject: HERO_AT });
const { walk, flags, THREE } = H;
const D = P2.draw2;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a), pick = (a) => a[Math.floor(rnd() * a.length)];
const { shade, mix, rgba } = P2;
let SEED = 5000;
const card = (pts, paint, o, extra = {}) => makeCard(pts, { ...o, seed: SEED++, paint, ...extra });
const rect = (w, h) => P2.shape.rect(w, h);

// ---- the printed ground ------------------------------------------------------------------------------------------
const lanePts = []; for (let z = 30; z >= -21; z -= 0.5) lanePts.push([laneX(z), z]);
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.street, C.streetD, '#8a8296', '#77708a']);
  // the plaza at the tower's foot: pale granite, torn edge, a grid of slabs
  const plaza = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, w = 1 + 0.06 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7); return [TOWER[0] + 1 + Math.cos(a) * 11 * w, TOWER[1] + 1 + Math.sin(a) * 6.5 * w]; });
  torn(plaza, C.plaza);
  g.strokeStyle = rgba(shade(C.plaza, -0.25), 0.5); g.lineWidth = 0.07 * ppu;
  for (let k = -10; k <= 12; k += 1.6) { g.beginPath(); g.moveTo(X(TOWER[0] + k), Z(TOWER[1] - 6)); g.lineTo(X(TOWER[0] + k + 0.5), Z(TOWER[1] + 8)); g.stroke(); }
  for (let k = -6; k <= 8; k += 1.6) { g.beginPath(); g.moveTo(X(TOWER[0] - 10), Z(TOWER[1] + k)); g.lineTo(X(TOWER[0] + 12), Z(TOWER[1] + k + 0.3)); g.stroke(); }
  // the lane: a darker kerb strip, then the torn brick band, tile courses across it, a worn pale centre
  torn(bandOf(lanePts, 4.1), rgba(C.streetD, 0.9));
  torn(bandOf(lanePts, 3.4), C.brick);
  for (let i = 0; i < lanePts.length - 1; i++) {
    const [x0, z0] = lanePts[i], [x1, z1] = lanePts[i + 1], tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz), nx = -tz / n, nz = tx / n;
    g.strokeStyle = rgba(C.brickD, 0.55); g.lineWidth = 0.06 * ppu;
    g.beginPath(); g.moveTo(X(x0 - nx * 3.2), Z(z0 - nz * 3.2)); g.lineTo(X(x0 + nx * 3.2), Z(z0 + nz * 3.2)); g.stroke();
    for (let k = -3; k <= 3; k += 1) { const o = k + (i % 2) * 0.5; if (Math.abs(o) > 3.1) continue; g.beginPath(); g.moveTo(X(x0 + nx * o), Z(z0 + nz * o)); g.lineTo(X(x1 + nx * o), Z(z1 + nz * o)); g.stroke(); }
  }
  line(lanePts, 2.2, rgba('#d9a487', 0.35));
  for (let k = 0; k < 1600; k++) {   // grit, dropped paper cups' rings, chalk
    const i = Math.floor(r() * lanePts.length), [x, z] = lanePts[i], o = (r() - 0.5) * 6.4;
    g.fillStyle = r() < 0.6 ? rgba(shade(C.brick, -0.35), 0.5) : rgba('#f6e2c8', 0.55);
    g.beginPath(); g.ellipse(X(x + o), Z(z + (r() - 0.5) * 0.5), (0.05 + r() * 0.07) * ppu, (0.04 + r() * 0.05) * ppu, r() * 3, 0, 7); g.fill();
  }
  // a crosswalk where the lane meets the plaza, drain covers, painted kerb marks on the street
  const [cx, cz] = [laneX(-18.5), -18.5];
  g.fillStyle = rgba('#efe6d6', 0.8); for (let k = -3; k <= 3; k++) { g.save(); g.translate(X(cx + k * 0.95), Z(cz)); g.rotate(0.35); g.fillRect(-0.28 * ppu, -1.1 * ppu, 0.56 * ppu, 2.2 * ppu); g.restore(); }
  for (let k = 0; k < 26; k++) { const x = -50 + r() * 100, z = -50 + r() * 80; g.fillStyle = rgba('#4f4a60', 0.7); g.beginPath(); g.arc(X(x), Z(z), 0.55 * ppu, 0, 7); g.fill(); g.strokeStyle = rgba('#a49cb4', 0.6); g.lineWidth = 0.06 * ppu; for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(X(x - 0.4), Z(z + q * 0.18)); g.lineTo(X(x + 0.4), Z(z + q * 0.18)); g.stroke(); } }
  drifts((x, y) => { g.fillStyle = r() < 0.5 ? rgba('#a49cb4', 0.5) : rgba('#5c566e', 0.5); g.fillRect(x, y, 2 + r() * 3, 1.2); });
  // scooter-parking stripes on the right of the lane
  g.strokeStyle = rgba('#efe6d6', 0.6); g.lineWidth = 0.1 * ppu;
  for (let z = 8; z > -8; z -= 1.7) { const x = laneX(z) + 11.5; g.beginPath(); g.moveTo(X(x - 1.6), Z(z)); g.lineTo(X(x + 1.6), Z(z - 0.4)); g.stroke(); }
});

// ---- prints ------------------------------------------------------------------------------------------------------
const glassPaint = (col, { cols = 4, rows = 3, lit = 0.55, trim = C.gold } = {}) => (P) => {
  const { box } = P;
  P.gradient(shade(col, 0.14), shade(col, -0.14), 0.2); P.felt(0.35);
  const cw = box.w / cols, rh = box.h / rows, wins = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) wins.push([box.x0 + cw * (i + 0.2), box.y0 + rh * (j + 0.25), cw * 0.6, rh * 0.5, P.r() < lit]);
  P.layer((g) => { for (const [x, y, w, h] of wins) g.fillRect(x, y, w, h); }, shade(col, -0.32), { depth: 0.5 });
  P.layer((g) => { for (const [x, y, w, h, on] of wins) if (on) g.fillRect(x + w * 0.08, y + h * 0.1, w * 0.84, h * 0.8); }, C.lamp, { depth: 0.35 });
  P.glow((g) => { g.globalAlpha = 0.55; for (const [x, y, w, h, on] of wins) if (on) g.fillRect(x + w * 0.08, y + h * 0.1, w * 0.84, h * 0.8); });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - box.h * 0.06, box.w + 2, box.h * 0.06); }, trim, { depth: 0.5 });
  P.innerShade(shade(col, -0.6), { alpha: 0.35, blurPx: 8 });
};
// one 101 segment face: jade glass, mullions, floor bands, lit windows, a gold rim
const segPaint = (k) => (P) => {
  const { box } = P;
  P.gradient(C.jadeL, C.jadeD, 0.1); P.felt(0.3);
  P.layer((g) => { for (let j = 0; j < 3; j++) g.fillRect(box.x0 - 1, box.y0 + box.h * (0.16 + j * 0.28), box.w + 2, box.h * 0.17); }, shade(C.jade, -0.22), { depth: 0.4 });
  P.layer((g) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) if (((i * 7 + j * 3 + k * 5) % 5) > 2) g.fillRect(box.x0 + box.w * (0.08 + i * 0.125), box.y0 + box.h * (0.19 + j * 0.28), box.w * 0.08, box.h * 0.11); }, '#ffe2a0', { depth: 0.3 });
  P.glow((g) => { g.globalAlpha = 0.6; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) if (((i * 7 + j * 3 + k * 5) % 5) > 2) g.fillRect(box.x0 + box.w * (0.08 + i * 0.125), box.y0 + box.h * (0.19 + j * 0.28), box.w * 0.08, box.h * 0.11); });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - box.h * 0.1, box.w + 2, box.h * 0.1); }, C.gold, { depth: 0.6 });
  P.innerShade('#1f3e38', { alpha: 0.35, blurPx: 6 });
};
const shaftPaint = (P) => {
  const { box } = P;
  P.gradient(C.jadeL, C.jadeD, 0); P.felt(0.3);
  P.layer((g) => { for (let i = 0; i < 9; i++) g.fillRect(box.x0 + box.w * (0.06 + i * 0.105), box.y0, box.w * 0.035, box.h); }, shade(C.jade, -0.25), { depth: 0.4 });
  P.layer((g) => { g.beginPath(); g.arc(0, box.y0 + box.h * 0.72, box.w * 0.15, 0, 7); g.fill(); }, C.gold, { depth: 0.9, rim: 0.6 });   // the coin emblem
  P.layer((g) => { g.fillRect(-box.w * 0.05, box.y0 + box.h * 0.72 - box.w * 0.05, box.w * 0.1, box.w * 0.1); }, C.jadeD, { depth: 0.4 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.12); }, C.gold, { depth: 0.5 });
  P.innerShade('#1f3e38', { alpha: 0.35, blurPx: 6 });
};
const plainPaint = (col, marks = null) => (P) => { P.gradient(shade(col, 0.1), shade(col, -0.12), 0.3); P.felt(0.35); if (marks) P.marks(marks, { color: shade(col, -0.35), alpha: 0.45, size: 0.08 }); P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };

// ---- Taipei 101: toy-scale, its spire in frame; folded frustum segments on a podium ------------------------------
function tower101(x, z) {
  const g = new THREE.Group(), o = { ...H.cardOpts(x, z), pxPerUnit: 48, effects: 1 };
  const pod = prismFold([[-3.4, 0], [3.4, 0], [3.4, -6.8], [-3.4, -6.8]], { h: 1.6, paper: H.paper, seed: SEED++, center: true, print: o,
    paints: { wall: glassPaint(C.slateL, { cols: 6, rows: 2, lit: 0.8 }), roof: plainPaint('#a7a3ad', 'panel') } });
  g.add(pod);
  let y = 1.6, k = 0;
  const frustum = (b, t, h, paint) => {
    const lean = Math.atan2((t - b) / 2, h), s = Math.hypot(h, (t - b) / 2), pts = [[-b / 2, 0], [b / 2, 0], [t / 2, s], [-t / 2, s]];
    for (let i = 0; i < 4; i++) {
      const pv = new THREE.Group(); pv.rotation.y = i * Math.PI / 2;
      const arm = new THREE.Group(); arm.position.set(0, y, b / 2); arm.rotation.x = lean;
      arm.add(card(pts, paint, o, { back: 'kraft', folds: ['bottom', 'left', 'right'] })); pv.add(arm); g.add(pv);
    }
    y += h;
  };
  frustum(3.6, 2.5, 2.8, shaftPaint);
  for (; k < 8; k++) frustum(2.45, 3.05, 1.12, segPaint(k));
  frustum(2.0, 1.5, 0.7, segPaint(9));
  frustum(1.1, 0.9, 0.6, plainPaint(C.jadeD));
  const spire = (ry) => { const m = card([[-0.12, 0], [0.12, 0], [0.04, 2.6], [-0.04, 2.6]], plainPaint('#d9d4c8', 'tick'), o, { back: 'mirror' }); m.position.y = y; m.rotation.y = ry; g.add(m); };
  spire(0); spire(Math.PI / 2);
  const top = y + 2.6;
  const h = H.popup(null, null, { node: g, height: top, x, z, yaw: 0.62, scale: 0.78, solid: 4 });
  H.glowing(h.group);
  for (const [dx, dz] of [[-4.5, 4], [4.5, 4]]) H.lamp(x + dx, 2.5, z + dz, 1.3, 12);
  return h;
}

// ---- background: city blocks, hills -----------------------------------------------------------------------------
function block(x, z, w, d, h, col, yaw = 0) {
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, paper: H.paper, seed: SEED++, center: true, print: H.cardOpts(x, z),
    paints: { wall: glassPaint(col, { cols: Math.max(2, Math.round(w / 1.2)), rows: Math.max(2, Math.round(h / 1.3)), lit: 0.22, trim: shade(col, 0.3) }), roof: plainPaint(shade(col, -0.1)) } });
  const hd = H.popup(null, null, { node, height: h, x, z, yaw, solid: Math.max(w, d) * 0.5 });
  H.glowing(hd.group); return hd;
}
const hillPaint = (col) => (P) => { const { box } = P; P.gradient(shade(col, 0.1), shade(col, -0.1), 0); P.felt(0.4);
  P.layer((g) => { g.beginPath(); for (let i = 0; i < 9; i++) { const cx = box.x0 + box.w * (0.08 + i * 0.11), cy = box.y0 + box.h * (0.25 + 0.25 * Math.sin(i * 1.7)); g.moveTo(cx, cy); g.arc(cx, cy, box.h * 0.13, 0, 7); } g.fill(); }, shade(col, 0.16), { depth: 0.5 });
  P.innerShade(shade(col, -0.6), { alpha: 0.35, blurPx: 8 }); };
function hills(x, z) {
  for (let k = 0; k < 3; k++) { const w = 18 - k * 3, h = 7 - k * 1.6;
    H.popup(P2.roughen(P2.shape.hill(rnd, { w, h, bumps: 3 }), rnd), hillPaint(shade('#4f6f78', -0.12 + k * 0.12)), { x: x + (k - 1) * 1.5, z: z + k * 1.4, yaw: 0.1 }); }
}

// ---- a food stall: box-fold counter, back board with menu, posts, a slanted striped awning, a glowing valance sign --
const STALLS = [
  ['臭豆腐', C.red, '#f6e6c4'], ['珍珠奶茶', C.teal, '#f3e6cf'], ['雞排', C.verm, '#fbe9c4'], ['蚵仔煎', '#c9862f', '#f6ecd4'],
  ['大腸包小腸', C.plum, '#f4e2c8'], ['烤玉米', '#b5432c', '#f2dc9a'], ['地瓜球', '#d08a2a', '#fff0cc'], ['胡椒餅', '#8a5a3a', '#f3e1c0'],
  ['芒果冰', '#e0a32a', '#fff4d6'], ['刈包', C.jadeD, '#f2e4c4'],
];
const LIFE = { steam: [], lamps: [], creatures: [] };
function stall(x, z, yaw, [name, col, light], i) {
  const g = new THREE.Group(), o = H.cardOpts(x, z), w = between(4.2, 4.8), d = 2.2, ch = 1.35, bh = 3.4;
  // counter: a box fold; its front printed with a cloth skirt, display glass and a price strip
  const front = (P) => { const { box } = P; P.gradient(shade(light, 0.04), shade(light, -0.12), 0); P.felt(0.35);
    P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.42); }, col, { depth: 0.6 });
    P.marks('stripe', { color: shade(col, 0.3), alpha: 0.5, size: 0.07, region: { ...box, y1: box.y0 + box.h * 0.42 } });
    P.layer((g) => { g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.5, box.w * 0.84, box.h * 0.36); }, '#f9eccb', { depth: 0.5 });
    P.layer((g) => { for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(box.x0 + box.w * (0.17 + q * 0.165), box.y0 + box.h * 0.66, box.h * 0.11, 0, 7); g.fill(); } }, shade(col, -0.15), { depth: 0.5 });
    P.glow((g) => { g.globalAlpha = 0.45; g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.5, box.w * 0.84, box.h * 0.36); });
    P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 8 }); };
  const counter = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d * 0.6], [-w / 2, -d * 0.6]], { h: ch, paper: H.paper, seed: SEED++, print: o,
    paints: { wall: [front, plainPaint(shade(col, -0.1), 'stripe'), plainPaint(shade(light, -0.2)), plainPaint(shade(col, -0.1), 'stripe')], roof: plainPaint('#c9c2b4', 'dot') } });
  g.add(counter);
  // back board: the menu, lit
  const menu = (P) => { const { box } = P; P.gradient(shade(col, 0.05), shade(col, -0.2), 0); P.felt(0.35);
    P.layer((g) => { g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.48, box.w * 0.84, box.h * 0.4); }, '#fbf0d4', { depth: 0.6 });
    P.glow((g) => { g.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.48, box.w * 0.84, box.h * 0.4); });
    for (let q = 0; q < 3; q++) P.text(['$50', '$70', '$90'][q], box.x0 + box.w * (0.25 + q * 0.25), box.y0 + box.h * 0.58, { size: box.h * 0.08, font: FONT, color: shade(col, -0.4) });
    P.text(name, 0, box.y0 + box.h * 0.76, { size: Math.min(box.h * 0.14, box.w * 0.8 / name.length), font: FONT, weight: 700, color: C.ink, layer: true });
    P.innerShade(shade(col, -0.6), { alpha: 0.35, blurPx: 8 }); };
  const back = card(rect(w, bh), menu, o, { back: 'kraft' }); back.position.z = -d; g.add(back);
  // posts at the front corners
  for (const s of [-1, 1]) { const p = card(rect(0.16, 3.0), plainPaint('#5a4a44'), o, { back: 'mirror' }); p.position.set(s * (w / 2 - 0.12), 0, 0.35); g.add(p); }
  // awning: from the board's top down to the posts, striped both faces
  const L = Math.hypot(bh - 3.0, d + 0.35), th = Math.PI / 2 + Math.atan2(bh - 3.0, d + 0.35);
  const awn = (P) => { const { box } = P; P.fill(light); P.layer((g) => { const n = 7, sw = box.w / n; for (let q = 0; q < n; q += 2) g.fillRect(box.x0 + q * sw, box.y0 - 1, sw, box.h + 2); }, col, { depth: 0.5 }); P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); };
  const aw = new THREE.Group(); aw.position.set(0, bh, -d); aw.rotation.x = th;
  const awc = card(rect(w + 0.5, L), awn, o, { back: 'mirror', folds: [] }); aw.add(awc); g.add(aw);
  // valance with the shop name: scalloped lower edge, glowing letters
  const vw = w + 0.5, vpts = [[-vw / 2, 0.15]];
  for (let q = 0; q <= 10; q++) { const xx = -vw / 2 + q * vw / 10; vpts.push([xx, q % 2 ? 0 : 0.15]); }
  vpts.push([vw / 2, 0.9], [-vw / 2, 0.9]);
  const val = (P) => { const { box } = P; P.fill(col); P.felt(0.3);
    P.layer((g) => { g.fillRect(box.x0 + box.w * 0.1, box.y0 + box.h * 0.28, box.w * 0.8, box.h * 0.6); }, '#fff2cf', { depth: 0.5 });
    P.glow((g) => { g.fillRect(box.x0 + box.w * 0.1, box.y0 + box.h * 0.28, box.w * 0.8, box.h * 0.6); });
    P.text(name, 0, box.y0 + box.h * 0.58, { size: Math.min(box.h * 0.5, box.w * 0.72 / name.length), font: FONT, weight: 800, color: shade(col, -0.35), layer: true });
    P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); };
  const vc = card(vpts, val, o, { back: 'kraft', folds: ['top'] }); vc.position.set(0, 2.25, 0.42); g.add(vc);
  // on the counter: a pot (steams), a tray of skewers / cups
  const pot = card(P2.fromDrawing((gg) => { D.rect(gg, -0.45, 0, 0.9, 0.55, 0.08); D.rect(gg, -0.55, 0.5, 1.1, 0.12, 0.05); D.rect(gg, -0.6, 0.25, 1.2, 0.08); }, { w: 1.3, h: 0.7, name: 'pot' }), plainPaint('#9aa0a6', 'stripe'), o, { back: 'kraft' });
  pot.position.set(-w * 0.22, ch, -0.5); g.add(pot);
  const goods = card(P2.fromDrawing((gg) => { D.rect(gg, -0.6, 0, 1.2, 0.18, 0.04); for (let q = 0; q < 5; q++) D.rect(gg, -0.48 + q * 0.24, 0.1, 0.07, 0.7, 0.03); for (let q = 0; q < 5; q++) D.ell(gg, -0.45 + q * 0.24, 0.62, 0.11, 0.16); }, { w: 1.4, h: 0.9, name: 'skewers' }),
    (P) => { P.fill('#c98a4a'); P.marks('dot', { color: '#7a3a1a', alpha: 0.6, size: 0.12 }); P.layer((gg) => { gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 0.2); }, '#efe2c4'); P.innerShade('#3a1a08', { alpha: 0.35, blurPx: 5 }); }, o, { back: 'kraft' });
  goods.position.set(w * 0.2, ch, -0.4); g.add(goods);
  // the vendor behind the counter
  const vend = person({ apron: true, h: 3.2 });
  const vm = card(vend[0], vend[1], o, { back: 'kraft' }); vm.position.set(0.3, 0, -d * 0.8); g.add(vm);
  const hd = H.popup(null, null, { node: g, height: bh, x, z, yaw, solid: 2.4, sight: false });
  H.glowing(hd.group);
  LIFE.steam.push({ object: pot, offset: [0, 0.75, 0] });
  const lx = x + Math.sin(yaw) * 1.4, lz = z + Math.cos(yaw) * 1.4;
  H.lamp(lx, 2.8, lz, 1.2, 9); LIFE.lamps.push([lx, lz]);
  return hd;
}

// ---- people: camera-facing cards; front or back views, coats, a bubble tea, a skewer, a phone, kids --------------
const COATS = ['#e7b54a', '#3f6f9a', '#c8452d', '#f0e4c8', '#5c8a5a', '#9a4a6a', '#e08a5a', '#4a8a8a', '#d9cfb8', '#7a6aa0'];
const SKIN = ['#f1d6b4', '#e8c39c', '#d7a982'], HAIR = ['#2a1a12', '#3b2416', '#5a3a22', '#1e1a1a', '#8a8a86'];
function person({ h = between(3.1, 3.7), apron = false, backView = rnd() < 0.35, item = pick(['tea', 'skewer', 'phone', 'none', 'bag', 'tea']) } = {}) {
  const k = h / 3.4, coat = pick(COATS), trou = pick(['#3a3a4a', '#4a3a2a', '#2e3e5a', '#5a5a62']), skin = pick(SKIN), hair = pick(HAIR), cap = rnd() < 0.25;
  return P2.drawnPiece((g, ink) => {
    g.save(); g.scale(k, k);
    g.fillStyle = ink(trou); D.rect(g, -0.32, 0.15, 0.27, 1.35, 0.08); D.rect(g, 0.05, 0.15, 0.27, 1.35, 0.08);
    g.fillStyle = ink('#3a2a22'); D.rect(g, -0.36, 0, 0.33, 0.2, 0.08); D.rect(g, 0.03, 0, 0.33, 0.2, 0.08);
    g.fillStyle = ink(coat); D.rect(g, -0.48, 1.3, 0.96, 1.4, 0.24);
    g.fillStyle = ink(coat); D.rect(g, -0.66, 1.45, 0.2, 1.1, 0.1); D.rect(g, 0.46, 1.45, 0.2, 1.1, 0.1);
    g.fillStyle = ink(skin); D.ell(g, -0.56, 1.42, 0.1, 0.1); D.ell(g, 0.56, 1.42, 0.1, 0.1);
    if (apron) { g.fillStyle = ink('#f3ead6'); D.rect(g, -0.36, 1.2, 0.72, 1.2, 0.08); }
    else if (!backView) { g.fillStyle = ink(shade(coat, rnd() < 0.5 ? 0.35 : -0.25), 'print'); D.rect(g, -0.48, 1.9, 0.96, 0.12); }
    g.fillStyle = ink(skin); D.rect(g, -0.1, 2.62, 0.2, 0.2);
    g.fillStyle = ink(backView ? hair : skin); D.ell(g, 0, 3.0, 0.33, 0.36);
    if (!backView) { g.fillStyle = ink(hair); D.ell(g, 0, 3.22, 0.34, 0.18);
      g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.11, 2.98, 0.035, 0.045); D.ell(g, 0.11, 2.98, 0.035, 0.045);
      g.fillStyle = ink('#b8604a', 'print'); D.rect(g, -0.07, 2.82, 0.14, 0.03, 0.015); }
    if (cap) { g.fillStyle = ink(pick(['#c8452d', '#2e3e5a', '#e7b54a'])); D.rect(g, -0.34, 3.2, 0.68, 0.18, 0.08); D.rect(g, backView ? -0.5 : 0.1, 3.2, 0.42, 0.07, 0.03); }
    if (item === 'tea') { g.fillStyle = ink('#f3e6cf'); D.poly(g, [[0.44, 1.35], [0.72, 1.35], [0.68, 0.95], [0.48, 0.95]]); g.fillStyle = ink('#3a2418', 'print'); D.rect(g, 0.47, 0.98, 0.22, 0.12); g.fillStyle = ink('#c8452d', 'print'); D.rect(g, 0.62, 1.35, 0.04, 0.22); }
    if (item === 'skewer') { g.fillStyle = ink('#8a5a3a'); D.rect(g, -0.6, 1.38, 0.05, 0.75); g.fillStyle = ink('#c9782a'); D.ell(g, -0.575, 1.85, 0.1, 0.12); D.ell(g, -0.575, 2.05, 0.09, 0.1); }
    if (item === 'bag') { g.fillStyle = ink(pick(['#f3e6cf', '#e0643a', '#9ac8b6'])); D.rect(g, 0.46, 0.85, 0.36, 0.5, 0.05); }
    if (item === 'phone' && !backView) { g.fillStyle = ink('#9fd0ff', 'print'); D.rect(g, 0.38, 1.6, 0.12, 0.2, 0.02); }
    g.restore();
  }, { w: 1.9 * k, h: 3.6 * k, name: 'person' });
}
const kid = () => person({ h: between(2.1, 2.5), item: pick(['none', 'tea', 'skewer']) });

// ---- props ------------------------------------------------------------------------------------------------------
const K = {
  scooter: () => { const col = pick(['#c8452d', '#3f6f9a', '#f0e4c8', '#5c8a5a', '#e7b54a', '#8a8a92']); return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#2a2228'); D.ell(g, -0.85, 0.3, 0.3, 0.3); D.ell(g, 0.9, 0.3, 0.3, 0.3); D.rect(g, -0.85, 0.3, 1.75, 0.25);
    g.fillStyle = ink(col); D.poly(g, [[-1.15, 0.45], [0.2, 0.45], [0.35, 0.75], [0.8, 1.45], [0.62, 1.5], [0.15, 0.95], [-0.1, 0.95], [-1.2, 1.0]]);
    g.fillStyle = ink('#3a2a2a'); D.rect(g, -1.1, 0.95, 1.0, 0.18, 0.08);
    g.fillStyle = ink('#5a5a60'); D.rect(g, 0.5, 1.45, 0.5, 0.08, 0.03);
    g.fillStyle = ink('#fff2c8', 'print'); D.ell(g, 0.85, 1.32, 0.07, 0.06);
    g.fillStyle = ink('#9aa0a6', 'print'); D.ell(g, -0.85, 0.28, 0.1, 0.1); D.ell(g, 0.9, 0.28, 0.1, 0.1);
  }, { w: 2.6, h: 1.7, name: 'scooter' }); },
  stool: () => { const col = pick(['#d4442e', '#d4442e', '#3f7aa0', '#e0a32a']); return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(col); D.poly(g, [[-0.32, 0], [-0.22, 0], [-0.1, 0.6], [0.1, 0.6], [0.22, 0], [0.32, 0], [0.2, 0.72], [-0.2, 0.72]]); D.rect(g, -0.3, 0.66, 0.6, 0.12, 0.04);
    g.fillStyle = ink(shade(col, 0.3), 'print'); D.rect(g, -0.25, 0.73, 0.5, 0.03); }, { w: 0.8, h: 0.85, name: 'stool' }); },
  table: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#9aa0a6'); D.rect(g, -0.62, 0, 0.08, 1.0); D.rect(g, 0.54, 0, 0.08, 1.0);
    g.fillStyle = ink('#e9e2d2'); D.rect(g, -0.8, 0.95, 1.6, 0.12, 0.03);
    g.fillStyle = ink('#f6efe0'); D.ell(g, -0.35, 1.13, 0.22, 0.1); D.ell(g, 0.3, 1.13, 0.2, 0.09);
    g.fillStyle = ink('#c8452d', 'print'); D.rect(g, -0.55, 1.05, 0.4, 0.03); D.rect(g, 0.12, 1.05, 0.36, 0.03);
  }, { w: 1.8, h: 1.3, name: 'table' }),
  crate: () => { const fruit = pick([['#f0b33a', '#e08a2a'], ['#d4442e', '#b02a2a'], ['#8ab04a', '#5f8a3a']]); return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(fruit[0]); for (let q = 0; q < 4; q++) D.ell(g, -0.5 + q * 0.33, 0.72, 0.19, 0.17);
    g.fillStyle = ink(fruit[1]); for (let q = 0; q < 3; q++) D.ell(g, -0.34 + q * 0.33, 0.86, 0.17, 0.15);
    g.fillStyle = ink('#c79a5a'); D.rect(g, -0.72, 0, 1.44, 0.72, 0.05);
    g.fillStyle = ink('#8a6230', 'print'); D.rect(g, -0.72, 0.22, 1.44, 0.05); D.rect(g, -0.72, 0.46, 1.44, 0.05);
  }, { w: 1.6, h: 1.1, name: 'crate' }); },
  cat: () => { const fur = pick(['#d98a3e', '#8f8172', '#efe4d0', '#3a3030']); return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(fur); D.ell(g, 0, 0.35, 0.32, 0.36); D.ell(g, 0.05, 0.78, 0.22, 0.2);
    D.poly(g, [[-0.12, 0.9], [-0.15, 1.08], [0.0, 0.95]]); D.poly(g, [[0.1, 0.95], [0.24, 1.08], [0.22, 0.88]]);
    D.rect(g, 0.2, 0.05, 0.42, 0.09, 0.04); D.rect(g, 0.55, 0.05, 0.08, 0.36, 0.04);
    g.fillStyle = ink('#2a1a10', 'print'); D.ell(g, -0.02, 0.8, 0.025, 0.035); D.ell(g, 0.12, 0.8, 0.025, 0.035);
  }, { w: 1.4, h: 1.2, name: 'cat' }); },
  bin: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3f7a70'); D.rect(g, -0.35, 0, 0.7, 1.1, 0.06); g.fillStyle = ink('#e7b54a'); D.rect(g, -0.4, 1.05, 0.8, 0.14, 0.05); g.fillStyle = ink('#f3e6cf', 'print'); D.ell(g, 0, 0.6, 0.15, 0.15); }, { w: 0.9, h: 1.3, name: 'bin' }),
  aframe: () => { const col = pick([C.red, C.teal, '#e0a32a']), word = pick(['好吃', '必買', '排隊', '現做']); const [pts, pp] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5a4a44'); D.poly(g, [[-0.5, 0], [-0.4, 0], [0, 1.5], [0.4, 0], [0.5, 0], [0.05, 1.62], [-0.05, 1.62]]); g.fillStyle = ink(col); D.rect(g, -0.45, 0.35, 0.9, 1.0, 0.05); }, { w: 1.1, h: 1.7, name: 'aframe' });
    return [pts, (P) => { pp(P); P.text(word, 0, 0.85, { size: 0.32, font: FONT, weight: 800, color: '#fff2cf', layer: true }); }]; },
  pot: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b5683a'); D.poly(g, [[-0.35, 0], [0.35, 0], [0.45, 0.6], [-0.45, 0.6]]); g.fillStyle = ink(C.leaf); D.ell(g, 0, 0.8, 0.4, 0.3); for (let q = 0; q < 7; q++) { const a = -1.2 + q * 0.4; D.ell(g, Math.sin(a) * 0.45, 0.9 + Math.cos(a) * 0.4, 0.22, 0.12, a); } g.fillStyle = ink(C.leafL); for (let q = 0; q < 4; q++) D.ell(g, -0.3 + q * 0.2, 1.05 + (q % 2) * 0.2, 0.14, 0.08, q); }, { w: 1.4, h: 1.6, name: 'pot plant' }),
  cart: () => { const col = pick([C.red, C.teal, '#e0a32a', C.plum]), um = pick([C.cream, '#f3d07a', '#f2c0b0']); return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#5a4a44'); D.rect(g, -0.05, 1.2, 0.1, 1.5);
    g.fillStyle = ink(um); D.poly(g, [[-1.3, 2.45], [0, 3.05], [1.3, 2.45], [0.9, 2.35], [0.45, 2.42], [0, 2.35], [-0.45, 2.42], [-0.9, 2.35]]);
    g.fillStyle = ink(col); D.rect(g, -0.95, 0.35, 1.9, 0.95, 0.08);
    g.fillStyle = ink('#f6ecd2'); D.rect(g, -0.75, 0.55, 1.5, 0.45, 0.05);
    g.fillStyle = ink('#2a2228'); D.ell(g, -0.6, 0.25, 0.25, 0.25); D.ell(g, 0.6, 0.25, 0.25, 0.25);
    g.fillStyle = ink(shade(col, -0.25), 'print'); D.rect(g, -0.95, 1.18, 1.9, 0.06);
    g.fillStyle = ink('#9aa0a6', 'print'); D.ell(g, -0.6, 0.25, 0.09, 0.09); D.ell(g, 0.6, 0.25, 0.09, 0.09);
  }, { w: 2.8, h: 3.2, name: 'cart' }); },
  neon: () => { const word = pick(['夜市', '小吃', '飲料', '冰品', '滷味', '豆花']), col = pick([C.red, C.teal, C.plum, '#c9862f']);
    return [rect(0.9, 3.4).map(([x, y]) => [x, y]), (P) => { const { box } = P; P.fill(shade(col, -0.2)); P.felt(0.3);
      P.layer((g) => { g.fillRect(box.x0 + 0.1, box.y0 + 1.0, box.w - 0.2, box.h - 1.15); }, '#fff2cf', { depth: 0.5 });
      P.glow((g) => { g.fillRect(box.x0 + 0.1, box.y0 + 1.0, box.w - 0.2, box.h - 1.15); });
      [...word].forEach((ch, q) => P.text(ch, 0, box.y1 - 0.6 - q * 0.75, { size: 0.6, font: FONT, weight: 800, color: shade(col, -0.2), layer: true }));
      P.layer((g) => { g.fillRect(-0.06, box.y0, 0.12, 1.0); }, '#4a4048'); P.innerShade(shade(col, -0.6), { alpha: 0.3, blurPx: 6 }); }]; },
};
const treePts = () => P2.fromDrawing((g) => { D.rect(g, -0.18, 0, 0.36, 2.6, 0.08); for (let q = 0; q < 9; q++) { const a = q / 9 * Math.PI * 2; D.ell(g, Math.cos(a) * 1.3 * (0.8 + rnd() * 0.3), 4.0 + Math.sin(a) * 1.1, 1.0, 0.85); } D.ell(g, 0, 4.0, 1.4, 1.2); }, { w: 5.6, h: 6.2, name: 'tree' });
const treePaint = (P) => { const { box } = P; P.fill(shade(C.leaf, -0.08)); P.felt(0.4);
  P.layer((g) => { g.fillStyle = '#6a4630'; g.fillRect(-0.18, box.y0, 0.36, 2.7); }, '#6a4630');
  P.layer((g) => { for (let q = 0; q < 22; q++) { const x = box.x0 + 0.4 + P.r() * (box.w - 0.8), y = box.y0 + 3.0 + P.r() * (box.h - 3.6); P2.fillLeaf(g, x, y, 0.55, P.r() * 6.28, 0.42); } }, C.leafL, { depth: 0.6 });
  P.layer((g) => { for (let q = 0; q < 8; q++) { const x = box.x0 + 0.6 + P.r() * (box.w - 1.2), y = box.y0 + 3.4 + P.r() * (box.h - 4); P2.fillLeaf(g, x, y, 0.45, P.r() * 6.28, 0.42); } }, '#8fb06a', { depth: 0.5 });
  P.innerShade('#16281e', { alpha: 0.45, blurPx: 10 }); };

// ---- a lantern string across the lane: two poles, a sagging cord, red lanterns that glow -------------------------
function lanternString(x, z, span, { yaw = 0, n = 6, cols = [C.red, C.red, C.verm, C.gold], poleH = 5.6 } = {}) {
  const g = new THREE.Group(), o = H.cardOpts(x, z);
  for (const s of [-1, 1]) { const p = card(rect(0.18, poleH), plainPaint('#4a4048'), o, { back: 'mirror' }); p.position.x = s * span / 2; g.add(p); }
  const sag = (u) => poleH - 0.15 - Math.sin(u * Math.PI) * 0.9;
  const N = 12; for (let q = 0; q < N; q++) {
    const u0 = q / N, u1 = (q + 1) / N, x0 = -span / 2 + u0 * span, x1 = -span / 2 + u1 * span, y0 = sag(u0), y1 = sag(u1), L = Math.hypot(x1 - x0, y1 - y0);
    const c = card([[0, -0.04], [L + 0.02, -0.04], [L + 0.02, 0.04], [0, 0.04]], plainPaint('#2e2630'), o, { back: 'mirror', folds: [] });
    c.position.set(x0, y0, 0.05); c.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(c);
  }
  for (let q = 0; q < n; q++) {
    const u = (q + 0.5) / n, col = cols[q % cols.length], s = between(0.85, 1.1);
    const pts = P2.fromDrawing((gg) => { D.rect(gg, -0.02, 0.9, 0.04, 0.25); D.rect(gg, -0.22, 0.8, 0.44, 0.12, 0.03); D.ell(gg, 0, 0.45, 0.42, 0.38); D.rect(gg, -0.22, 0, 0.44, 0.12, 0.03); D.rect(gg, -0.03, -0.25, 0.06, 0.3); }, { w: 1.0, h: 1.5, name: 'lantern' }).map(([px, py]) => [px * s, py * s]);
    const paint = (P) => { const { box } = P; P.fill(col);
      P.layer((gg) => { for (const fx of [-0.24, 0, 0.24]) { gg.beginPath(); gg.ellipse(fx * s, 0.45 * s, 0.07 * s, 0.36 * s, 0, 0, 7); gg.fill(); } }, shade(col, -0.18), { depth: 0.4 });
      P.layer((gg) => { gg.fillRect(box.x0 - 1, 0.78 * s, box.w + 2, 0.16 * s); gg.fillRect(box.x0 - 1, -0.02 * s, box.w + 2, 0.16 * s); }, C.gold, { depth: 0.5 });
      P.text(pick(['福', '春', '喜', '樂', '旺']), 0, 0.45 * s, { size: 0.32 * s, font: FONT, weight: 800, color: '#ffe6a0', layer: true });
      P.glow((gg) => { gg.globalAlpha = 0.85; gg.beginPath(); gg.ellipse(0, 0.45 * s, 0.4 * s, 0.36 * s, 0, 0, 7); gg.fill(); }); };
    const c = card(pts, paint, o, { back: 'mirror', folds: [], glowColor: '#ff9a50' });
    c.position.set(-span / 2 + u * span, sag(u) - 1.2 * s, 0.1); g.add(c);
  }
  const hd = H.popup(null, null, { node: g, height: poleH, x, z, yaw, sway: 0.25, sight: false });
  H.glowing(hd.group);
  H.lamp(x, poleH - 1.2, z + 0.5, 0.9, 10);
  for (const s of [-1, 1]) walk.solid(x + Math.cos(yaw) * s * span / 2, z - Math.sin(yaw) * s * span / 2, 0.3);
  return hd;
}

// ---- shophouses with arcades (騎樓) and a vertical sign ------------------------------------------------------------
function shophouse(x, z, yaw, col) {
  const w = between(4.6, 5.4), d = 3.6, h = between(5.2, 6.6);
  const front = (P) => { const { box } = P; P.gradient(shade(col, 0.12), shade(col, -0.12), 0); P.felt(0.4);
    P.marks('brick', { color: shade(col, -0.3), alpha: 0.3, size: 0.04 });
    // arcade: three arches, lit shop inside
    P.layer((g) => { for (let q = 0; q < 3; q++) { const cx = box.x0 + box.w * (0.18 + q * 0.32); g.beginPath(); g.moveTo(cx - 0.6, box.y0); g.lineTo(cx - 0.6, box.y0 + 1.8); g.arc(cx, box.y0 + 1.8, 0.6, Math.PI, 0, true); g.lineTo(cx + 0.6, box.y0); g.closePath(); g.fill(); } }, '#ffdf9a', { depth: 0.7 });
    P.glow((g) => { for (let q = 0; q < 3; q++) { const cx = box.x0 + box.w * (0.18 + q * 0.32); g.fillRect(cx - 0.55, box.y0, 1.1, 2.2); } });
    const wins = []; for (let f = 1; f < Math.floor(h / 2.1); f++) for (let q = 0; q < 3; q++) wins.push([box.x0 + box.w * (0.1 + q * 0.31), box.y0 + 0.6 + f * 2.1, box.w * 0.2, 1.1, P.r() < 0.6]);
    P.layer((g) => { for (const [x0, y0, ww, hh] of wins) g.fillRect(x0 - 0.08, y0 - 0.08, ww + 0.16, hh + 0.16); }, shade(col, -0.35), { depth: 0.5 });
    P.layer((g) => { for (const [x0, y0, ww, hh, on] of wins) if (on) g.fillRect(x0, y0, ww, hh); }, '#ffd889', { depth: 0.3 });
    P.glow((g) => { for (const [x0, y0, ww, hh, on] of wins) if (on) g.fillRect(x0, y0, ww, hh); });
    P.layer((g) => { for (let f = 1; f < Math.floor(h / 2.1); f++) g.fillRect(box.x0 - 1, box.y0 + 0.3 + f * 2.1, box.w + 2, 0.14); }, '#e9e0cc', { depth: 0.5 });
    P.innerShade(shade(col, -0.6), { alpha: 0.35, blurPx: 8 }); };
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, paper: H.paper, seed: SEED++, print: H.cardOpts(x, z),
    paints: { wall: [front, glassPaint(shade(col, -0.1), { cols: 2, rows: 3, lit: 0.3, trim: '#e9e0cc' }), plainPaint(shade(col, -0.2)), glassPaint(shade(col, -0.1), { cols: 2, rows: 3, lit: 0.3, trim: '#e9e0cc' })], roof: plainPaint('#8a8494', 'panel') } });
  const [sp, spaint] = K.neon(); const sign = card(sp, spaint, H.cardOpts(x, z), { back: 'kraft', folds: [] }); sign.position.set(w / 2 - 0.2, h * 0.45, 0.6); sign.rotation.y = -0.9; node.add(sign);
  const hd = H.popup(null, null, { node, height: h, x, z, yaw, solid: 2.8 });
  H.glowing(hd.group); H.lamp(x + Math.sin(yaw) * 2, 1.6, z + Math.cos(yaw) * 2, 0.8, 8);
  return hd;
}

// ---- the hero: a visitor model (front + profile cards per part, limbs on pivots), a bubble tea in one hand ----------
const heroDoll = () => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const mk = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m; };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => { const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } }); return out; }, pts);
  const plain = (c) => (P) => { P.gradient(shade(c, 0.08), shade(c, -0.1), 0.5); P.felt(); P.innerShade(shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const hoodie = '#e7b54a', hoodieSide = '#d09a34', trim = '#c8452d', jeans = '#2e3e5a', skin = '#f1d6b4', hair = '#2a1a12', capC = '#3f8f86';
  const Z = { cap: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(hoodie); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(shade(hoodie, -0.15)); D.rect(gg, -0.26, 0.12, 0.52, 0.3, 0.08);
    gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.38, 0.62, 0.76, 0.06);
    gg.fillStyle = ink('#f3ead6', 'print'); D.rect(gg, -0.08, 0.9, 0.03, 0.3); D.rect(gg, 0.05, 0.9, 0.03, 0.3);
  }, { w: 0.85, h: 1.3, name: 'hoodie' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  mk(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(shade(hoodie, -0.06)), name: 'hoodie' });
  const jsp = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(hoodieSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18); gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.24, 0.6, 0.48, 0.06); }, { w: 0.55, h: 1.3, name: 'hoodie side' });
  const TORSO = 0.32, jsz = behind(jsp, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  mk(jsp, 302, { y: 0.8, z: jsz, ry: PROFILE, name: 'hoodie side', cut: band(jsp[0], jacketBack - jsz, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(jeans); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#f3ead6'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(jeans, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#f3ead6'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => { const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip); const side = legSide(i);
    mk(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` }); mk(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` }); return hip; });
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.32, 0.5, 0.64, 0.14, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05);
    gg.fillStyle = ink('#e0907a', 'print'); for (const fx of [-0.2, 0.2]) D.ell(gg, fx, 0.25, 0.05, 0.03);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.17, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  mk(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const capY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38); gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32); gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045); }, { w: 0.75, h: 0.8, name: 'head side' });
  const hsz = behind(headSide, Z.face), headBack = hsz + ext(headSide).x0;
  mk(headSide, 305, { y: headY, z: hsz, ry: PROFILE, name: 'head side', cut: band(headSide[0], jacketTop + GAP - headY, capY - GAP - headY) });
  const capPiece = (c) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.34, 0, 0.68, 0.32, 0.15); gg.fillStyle = ink(shade(c, -0.22)); D.rect(gg, -0.36, 0, 0.72, 0.08, 0.04); gg.fillStyle = ink('#f3e6c8', 'print'); D.ell(gg, 0, 0.18, 0.07, 0.07); }, { w: 0.75, h: 0.4, name: 'cap' });
  mk(capPiece(capC), 306, { y: capY, z: Z.cap, name: 'cap' });
  const capSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(shade(capC, -0.06)); D.rect(gg, -0.34, 0, 0.6, 0.32, 0.15); D.rect(gg, 0.1, 0, 0.42, 0.08, 0.04); }, { w: 1.2, h: 0.45, name: 'cap side' });
  mk(capSide, 307, { y: capY, z: behind(capSide, Z.face), ry: PROFILE, name: 'cap side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(trim); D.rect(gg, -0.1, 0.12, 0.2, 0.08, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(hoodie, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => { const sh = new THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh); const side = armArt(hoodieSide, `arm ${i} side`);
    mk(armArt(hoodie, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` }); mk(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` }); return sh; });
  const tea = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#f3e6cf'); D.poly(gg, [[-0.14, 0.4], [0.14, 0.4], [0.11, 0], [-0.11, 0]]); gg.fillStyle = ink('#3a2418', 'print'); D.rect(gg, -0.12, 0.03, 0.23, 0.12); gg.fillStyle = ink(trim); D.rect(gg, 0.02, 0.38, 0.04, 0.22); }, { w: 0.4, h: 0.7, name: 'bubble tea' });
  mk(tea, 350, { y: -0.8 - GAP - ext(tea).y1, ry: PROFILE, parent: arms[1], name: 'bubble tea' });
  const pack = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3f6f9a'); D.rect(gg, -0.3, 0, 0.6, 0.8, 0.12); gg.fillStyle = ink('#2e5070', 'print'); D.rect(gg, -0.22, 0.12, 0.44, 0.24, 0.06); }, { w: 0.7, h: 0.85, name: 'backpack' });
  mk(pack, 360, { y: 1.02, z: Math.min(jacketBack - GAP - T, headBack - T / 2 - GAP), name: 'backpack' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => { const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1; arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3; body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait; };
  return g;
};

// ---- the world ---------------------------------------------------------------------------------------------------
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const laneDist = (x, z) => { let d = 1e9; for (const [lx, lz] of lanePts) d = Math.min(d, Math.hypot(x - lx, z - lz)); return d; };
const free = (x, z, m = 0) => keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
const normalAt = (z) => { const dx = laneX(z + 0.5) - laneX(z - 0.5); const n = Math.hypot(dx, 1); return [1 / n, -dx / n]; };   // the lane's right-hand normal on the page
const side = (z, off) => { const [nx, nz] = normalAt(z); return [laneX(z) + nx * off, z + nz * off]; };

if (flags.TEST) {
  const doll = heroDoll(); H.setHero(H.popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }), { stride: doll.userData.stride });
  stall(-3, -8, 0.3, STALLS[0], 0); const [pp, pa] = person(); H.popup(pp, pa, { x: 5, z: -5 }); lanternString(0, -2, 7);
} else buildWorld();

function buildWorld() {
  // the tower, its plaza, the city behind it, the hills
  tower101(...TOWER); mark(TOWER[0], TOWER[1], 6);
  for (const [x, z, w, d, h, col, yaw] of [[-20, -27, 5, 4, 8, C.slate, 0.2], [-15, -31, 4, 4, 10, C.navy, 0.1], [3, -29, 5, 4, 9, C.slateL, -0.2], [9, -26, 4.5, 4, 7, C.slate, -0.3], [-26, -22, 4.5, 4, 6, C.slateL, 0.3], [16, -24, 5, 4, 8, C.navy, -0.2], [-2, -33, 4, 4, 11, C.slate, 0]])
    { block(x, z, w, d, h, col, yaw); mark(x, z, 3.4); }
  hills(-34, -36); hills(26, -38);
  for (const [x, z] of [[-16, -19], [-1.5, -21.5], [-19.5, -14.5], [4, -19]]) { H.popup(treePts(), treePaint, { x, z, cross: true, sway: 0.4, scale: between(0.95, 1.15) }); mark(x, z, 2.2); }

  // stalls on both sides of the lane, facing it (and the camera)
  let s = 0;
  for (const z of [6.5, 1, -4.5, -10]) { const [x, zz] = side(z, 5.6); stall(x, zz, -0.55 + between(-0.1, 0.1), STALLS[s % STALLS.length], s); mark(x, zz - 1, 3.4); s++; }
  for (const z of [3.8, -1.8, -7.3, -12.6]) { const [x, zz] = side(z, -5.6); stall(x, zz, 0.85 + between(-0.1, 0.1), STALLS[s % STALLS.length], s); mark(x, zz - 1, 3.4); s++; }
  walk.block((x, z) => laneDist(x, z) > 4.0 && laneDist(x, z) < 7.5);   // the stall rows bound the lane
  // lantern strings across the lane
  for (const [z, n] of [[8.6, 6], [4.2, 7], [-1.4, 6], [-6.9, 7], [-12.2, 6]]) { lanternString(laneX(z), z, 7.6, { n, yaw: Math.atan2(laneX(z + 0.5) - laneX(z - 0.5), 1) * 0.6 }); }
  // shophouses beyond the right-hand stalls, and on the far left
  rnd = P2.rng(77);
  for (const [z, col] of [[9, '#c9a27a'], [3, '#9fb0a8'], [-3, '#d4b48a'], [-9.5, '#b59aa8']]) { const [x, zz] = side(z, 13.5); if (free(x, zz, 1)) { shophouse(x, zz, -0.45, col); mark(x, zz, 3.6); } }
  for (const [z, col] of [[-3, '#c4b090'], [-10, '#9fb0a8'], [4, '#d0a890']]) { const [x, zz] = side(z, -15); if (free(x, zz, 1)) { shophouse(x, zz, 0.5, col); mark(x, zz, 3.6); } }
  // parked scooters in their stripes
  for (let z = 8; z > -8; z -= 1.7) { const x = laneX(z) + 11.5; if (!free(x, z, 0.3)) continue; const [pp, pa] = K.scooter(); H.popup(pp, pa, { x, z, yaw: -0.5 + between(-0.12, 0.12), solid: 0.7 }); mark(x, z, 0.9); }
  // the seating area lower left: tables, red stools, diners
  rnd = P2.rng(88);
  for (const [z, off] of [[6, -10], [0.5, -10.5], [-5, -11]]) {
    const [x, zz] = side(z, off); if (!free(x, zz, 0.5)) continue;
    H.popup(...K.table(), { x, z: zz, solid: 0.6 });
    for (const [dx, dz] of [[-1.2, 0.3], [1.2, 0.2], [0.1, 1.1]]) H.popup(...K.stool(), { x: x + dx, z: zz + dz });
    const [pp, pa] = person({ item: 'none' }); H.popup(pp, pa, { x: x - 1.25, z: zz - 0.35, sway: 0.1 });
    const [qp, qa] = person({ backView: true, item: 'none' }); H.popup(qp, qa, { x: x + 0.3, z: zz + 1.5, sway: 0.1 });
    mark(x, zz, 2.6);
  }
  // street dressing in small groups (4-6 different pieces)
  rnd = P2.rng(99);
  const DRESS = ['crate', 'bin', 'aframe', 'pot', 'stool', 'crate', 'pot', 'cat'], CAP = { cat: 3, bin: 3 }, used = {};
  const groupAt = (x, z, n) => {
    const avail = [...new Set(DRESS)].filter((k) => (used[k] || 0) < (CAP[k] ?? 99)); n = Math.min(n, avail.length); const kinds = [];
    while (kinds.length < n) { const k = pick(DRESS); if (!avail.includes(k) || kinds.includes(k)) continue; kinds.push(k); used[k] = (used[k] || 0) + 1; }
    clusterLayout(x, z, { n: kinds.length, size: 3.4, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
      if (!free(c.x, c.z, 0.1) || laneDist(c.x, c.z) < 3.2) return;
      const h = H.popup(...K[kinds[i]](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale, sway: kinds[i] === 'pot' ? 0.4 : 0 });
      if (kinds[i] === 'cat') LIFE.creatures.push([h, rnd() < 0.5 ? 'shy' : 'pet']);
    });
  };
  for (const [z, off] of [[8.5, -6.5], [-4, -8.5], [-10, -8.5], [4.5, 8.6], [-1.5, 8.8], [-7, 8.6], [-12.5, 8.5], [-14.5, -7.5], [-14.5, 7.5]]) { const [x, zz] = side(z, off); if (free(x, zz, 0.6)) { groupAt(x, zz, 3 + Math.floor(rnd() * 3)); mark(x, zz, 1.8); } }
  // the crowd: people along both edges of the lane and a few crossing it; the hero's way up the middle stays open
  rnd = P2.rng(123);
  const crowd = [];
  for (let z = 10; z > -15.5; z -= 1.15) for (const sd of [-1, 1]) {
    if (rnd() < 0.18) continue;
    const off = sd * between(1.8, 3.1), [x, zz] = side(z + between(-0.4, 0.4), off);
    if (Math.hypot(x - HERO_AT[0], zz - HERO_AT[1]) < 2.2 || crowd.some(([cx, cz]) => Math.hypot(x - cx, zz - cz) < 0.95)) continue;
    crowd.push([x, zz]);
    const [pp, pa] = rnd() < 0.15 ? kid() : person();
    H.popup(pp, pa, { x, z: zz, sway: 0.12, solid: 0.35 });
  }
  for (let z = 8; z > -14; z -= 4.3) { const [x, zz] = side(z + 1.2, between(-0.6, 0.6)); if (Math.abs(zz - HERO_AT[1]) < 3) continue; const [pp, pa] = person(); H.popup(pp, pa, { x, z: zz, sway: 0.12, solid: 0.35 }); }
  // people on the plaza looking up at the tower
  for (const [dx, dz] of [[5, 6], [6.5, 5.2], [-4, 6.5], [8, 7.5], [2, 8.2]]) { const [pp, pa] = person({ backView: true, item: pick(['phone', 'none', 'tea']) }); H.popup(pp, pa, { x: TOWER[0] + dx, z: TOWER[1] + dz, sway: 0.1, solid: 0.35 }); }
  // big blurred pieces over the bottom edge: a lantern string, a stall corner, two passers-by
  rnd = P2.rng(303);
  { const p = H.groundAt(-0.2, -1); if (p) lanternString(p.x, p.z + 5, 12, { n: 8, poleH: 6.5 }); }
  { const p = H.groundAt(-0.85, -1); if (p) { const [pp, pa] = person({ h: 3.6 }); H.popup(pp, pa, { x: p.x, z: p.z + 6, scale: 1.4 }); } }
  { const p = H.groundAt(0.75, -1); if (p) { const [pp, pa] = person({ h: 3.5, backView: true }); H.popup(pp, pa, { x: p.x, z: p.z + 6.5, scale: 1.4 }); } }
  // the fill: everywhere else the overview shows, groups of different pieces with clearings between them
  rnd = P2.rng(404);
  const placed = [];
  for (let gz = -30; gz <= 12; gz += 3.3) for (let gx = -44; gx <= 44; gx += 3.3) {
    const x = gx + (rnd() - 0.5) * 2.2, z = gz + (rnd() - 0.5) * 2.2, roll = rnd();
    if (!H.inFrame(x, z, 0.06, 1) || laneDist(x, z) < 8 || !free(x, z, 1.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.4)) continue;
    if (roll < 0.12) continue;                                     // a clearing
    placed.push([x, z]);
    if (roll < 0.3) { H.popup(treePts(), treePaint, { x, z, cross: true, sway: 0.4, scale: between(0.8, 1.05) }); mark(x, z, 2); }
    else if (roll < 0.52) { for (let q = 0; q < 2 + Math.floor(rnd() * 2); q++) { const [pp, pa] = rnd() < 0.2 ? kid() : person(); H.popup(pp, pa, { x: x + (q - 1) * 0.9, z: z + (q % 2) * 0.6, sway: 0.1, solid: 0.35 }); } mark(x, z, 1.6); }
    else if (roll < 0.66) { const yaw = between(-0.6, 0.6); for (let q = 0; q < 3; q++) H.popup(...K.scooter(), { x: x + q * 0.9, z: z + q * 0.25, yaw: yaw + between(-0.1, 0.1), solid: 0.6 }); mark(x, z, 2); }
    else if (roll < 0.78) { const h = H.popup(...K.cart(), { x, z, solid: 0.8 }); LIFE.lamps.push([x, z]); H.lamp(x, 2.4, z + 0.6, 0.6, 6);
      const [pp, pa] = person({ apron: true }); H.popup(pp, pa, { x: x + 1.2, z: z - 0.3, sway: 0.1 }); H.glowing(h.group); mark(x, z, 2); }
    else { groupAt(x, z, 3 + Math.floor(rnd() * 3)); mark(x, z, 1.8); }
  }
  // the hero, on the lane in the lower right third
  const doll = heroDoll(), hero = H.popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 });
  H.setHero(hero, { stride: doll.userData.stride });
}

// ---- life: steam from the stalls, grill embers, the stray cats ----------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.6, -0.8] });
  life.puffs({ at: LIFE.steam, perEmitter: 2, life: 3.2, rise: 0.35, size: [0.09, 0.18], colors: ['#f3ece0', '#e9e2d6'], night: 1 });
  life.motes({ count: 18, colors: ['#e0703a', '#f09a40'], size: [0.025, 0.04], rise: 0.12, height: [0.3, 1.2], near: 14, glow: 1.0, night: 1 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.0 });
  life.setNight(1);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
