// 台北 101 夜市：紙雕立體書場景（papercraft skill，three.js 3D 模板）
//
// BRIEF    台北夜市的夜晚：前景一條彎曲的夜市街，兩側攤位、紅燈籠拱門、人群、機車、塑膠椅；後方台北 101 收尾。
//          鍵盤可走進去逛。不可：灰黑陰影、白天光、照抄範例的鄉村色。
// SUBJECT  一條斜向延伸的夜市街，把視線一路帶到盡頭的 101（玩具比例，頂端在畫面內）。
// STOCK    卡紙（攤位、建築）、牛皮紙背、燈籠用較亮的紅卡；纖維量 1。
// PALETTE  地面 #a59d93 / #8d877f（舊磨石子灰）、街道磚 #b77a5c、燈籠紅 #c8402e、金 #e5b24a、
//          101 玉綠 #6d9d92 / 深綠 #3f6f68、遮雨棚藍 #3f6d96、綠 #5d8a58、奶油 #f1e4c8、墨 #2b1d14、陰影 #1c2048
// LIGHT    night：淡藍月光 key，暖色燈籠與攤位燈（H.lamp），陰影海軍藍
// LENS     fov 26、pitch 44、dist 70；銳利帶落在夜市中段，底部有大塊模糊的攤位與人
// GROUND   磨石子地磚、彎曲的紅磚夜市街（撕紙邊）、101 前的廣場石板、水溝蓋
// LAYOUT   街道從右下彎到左上 101 廣場；兩側攤位成排；三座燈籠拱門跨街；後排矮樓天際線
// LIFE     攤位蒸氣、燈籠飄出的暖色火星、燈下的飛蛾、會讓人摸的貓、怕人的小狗
// TYPES    攤位：prismFold 櫃台 + 背板 + 斜遮雨棚 + 招牌（組合）；101：自製倒錐台堆疊（摺疊量體）；
//          樓房：prismFold；燈籠：crossCard；行道樹：crossCard；人、機車、椅子：單張卡
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

const C = {
  ground: '#a59d93', groundB: '#8d877f', groundC: '#b3ab9f', lane: '#b77a5c', laneB: '#9c6047', plaza: '#a8aca4',
  red: '#c8402e', redD: '#962b22', gold: '#e5b24a', jade: '#6d9d92', jadeD: '#3f6f68', jadeL: '#9cc4b8',
  blue: '#3f6d96', green: '#5d8a58', orange: '#d9772f', cream: '#f1e4c8', ink: '#2b1d14', steel: '#8b94a0',
  wallA: '#c9b79a', wallB: '#b8a58f', wallC: '#a7b0ae', wallD: '#c2a48a', lit: '#ffd38a', dark: '#3b3f57', tree: '#4f6e52', treeB: '#6b8a5c',
};
const CJK = "'Microsoft JhengHei','PingFang TC','Noto Sans TC','Noto Sans CJK TC',sans-serif";

// 夜色：沿用 harness 的 night，霧與陰影換成這座城市的海軍藍
const moods = { ...MOODS, night: { ...MOODS.night, glow: 1.6, lamp: 5.5, post: { ...MOODS.night.post, haze: '#1a2244', vignetteColor: '#0c0e26', shadowTint: '#1c2048' } } };

// 街道（視覺主線）：從右下彎向左上，盡頭是 101 廣場
const laneX = (z) => 2.5 + z * 0.45 + Math.sin(z * 0.2 + 1) * 1.6 + Math.sin(z * 0.33) * 0.7;
const TOWER = [-6, -17.5];
const HERO_AT = [laneX(4) + 0.3, 4];

const H = createHarness({
  ground: C.groundB, mood: 'night', moods, play: true,
  view: { pitch: 41, dist: 56, target: [-1.5, 3, -10.5] }, focus: [-2, 2, -4],
  lens: { focusBand: 0.34, ramp: 0.34, maxBlur: 13 },
  walkArea: { x0: -16, x1: 15, z0: -15, z1: 9 }, camBox: { x0: -5, x1: 3, z0: -12, z1: -6 }, subject: HERO_AT,
});
const { walk, flags } = H;
const D = P2.draw2;
let rnd = P2.rng(101);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

// ---- 地面 ------------------------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts, bandOf }) => {
  washes([C.ground, C.groundB, C.groundC, C.ground]);
  // 磨石子地磚格線
  g.strokeStyle = P2.rgba(P2.shade(C.groundB, -0.25), 0.35); g.lineWidth = 0.06 * ppu;
  for (let x = -64; x <= 64; x += 2.4) { g.beginPath(); g.moveTo(X(x), Z(-62)); g.lineTo(X(x + 1.2), Z(38)); g.stroke(); }
  for (let z = -62; z <= 38; z += 2.4) { g.beginPath(); g.moveTo(X(-64), Z(z)); g.lineTo(X(64), Z(z - 0.8)); g.stroke(); }
  // 101 廣場：撕紙邊的淺灰石板
  const plaza = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, w = 1 + 0.06 * Math.sin(a * 3) + 0.04 * Math.sin(a * 7 + 1); return [TOWER[0] + Math.cos(a) * 11 * w, TOWER[1] + 1.5 + Math.sin(a) * 6.5 * w]; });
  torn(plaza, C.plaza);
  g.strokeStyle = P2.rgba('#f3efe6', 0.4); g.lineWidth = 0.08 * ppu;
  for (let k = -5; k <= 5; k++) { g.beginPath(); g.ellipse(X(TOWER[0]), Z(TOWER[1] + 1.5), Math.abs(k) * 1.0 * ppu + 0.1, Math.abs(k) * 0.6 * ppu + 0.1, 0, 0, 7); if (k > 0) g.stroke(); }
  // 夜市街：撕紙邊的紅磚帶，人字磚紋，中線磨亮
  torn(band(laneX, (z) => 3.4 + Math.sin(z * 0.4) * 0.15, -14, 38), '#e9dcc2');
  torn(band(laneX, (z) => 3.0 + Math.sin(z * 0.3 + 1) * 0.15, -14, 38), C.lane);
  for (let z = -13.5; z < 38; z += 0.55) for (let s = -2.6; s <= 2.6; s += 0.75) {
    const x = laneX(z) + s, a = ((Math.round(z / 0.55) + Math.round(s / 0.75)) % 2) ? 0.6 : -0.6;
    g.strokeStyle = P2.rgba(C.laneB, 0.55); g.lineWidth = 0.07 * ppu;
    g.beginPath(); g.moveTo(X(x - Math.cos(a) * 0.25), Z(z - Math.sin(a) * 0.25)); g.lineTo(X(x + Math.cos(a) * 0.25), Z(z + Math.sin(a) * 0.25)); g.stroke();
  }
  ribbon(laneX, 1.4, P2.rgba('#e9b58f', 0.35), -13.5, 38, 0.3);
  // 街邊的黃色標線（分段）
  for (const sd of [-1, 1]) {
    g.setLineDash([0.9 * ppu, 0.6 * ppu]);
    ribbon((z) => laneX(z) + sd * 3.75, 0.16, P2.rgba('#e8c25a', 0.75), -13, 38);
    g.setLineDash([]);
  }
  // 水溝蓋與人孔
  for (let k = 0; k < 40; k++) {
    const z = -13 + r() * 50, x = laneX(z) + (r() < 0.5 ? -1 : 1) * (4.3 + r() * 0.4);
    g.fillStyle = P2.rgba('#5d5850', 0.7); g.fillRect(X(x) - 0.35 * ppu, Z(z) - 0.2 * ppu, 0.7 * ppu, 0.4 * ppu);
    g.strokeStyle = P2.rgba('#2f2b26', 0.6); g.lineWidth = 0.05 * ppu;
    for (let q = -2; q <= 2; q++) { g.beginPath(); g.moveTo(X(x) + q * 0.13 * ppu, Z(z) - 0.16 * ppu); g.lineTo(X(x) + q * 0.13 * ppu, Z(z) + 0.16 * ppu); g.stroke(); }
  }
  for (const [mx, mz] of [[laneX(-6) + 0.8, -6], [laneX(6) - 1, 6]]) { g.fillStyle = P2.rgba('#5f5a52', 0.8); g.beginPath(); g.arc(X(mx), Z(mz), 0.6 * ppu, 0, 7); g.fill(); g.strokeStyle = P2.rgba('#c9c0b0', 0.6); g.lineWidth = 0.06 * ppu; g.stroke(); }
  // 地上散落的紙屑與竹籤（成團分布）
  drifts((x, y) => {
    const c = r(); g.fillStyle = c < 0.4 ? P2.rgba('#efe2c6', 0.7) : c < 0.7 ? P2.rgba('#c8402e', 0.5) : P2.rgba('#6e665c', 0.55);
    g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillRect(-2, -1, 4 + r() * 3, 2); g.restore();
  }, { n: 7000 });
});

// ---- 印刷小工具 ---------------------------------------------------------------------------------------------------
const plain = (c, k = 0.1) => (P) => { P.gradient(P2.shade(c, k), P2.shade(c, -k), 0.4); P.felt(0.5); P.innerShade(P2.shade(c, -0.55), { alpha: 0.3, blurPx: 8 }); };
const rect = (w, h) => P2.shape.rect(w, h);
const ring = (cx, cy, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

// ---- 台北 101：八節倒錐台（每節四片向外斜的梯形牆），底座、塔身、塔冠、尖塔 -------------------------------------
function frustum(parent, y, a, b, h, paint, seed, glowPaint = true) {
  // a：底半寬，b：頂半寬；四面牆各自向外斜
  const s = Math.hypot(h, b - a), tilt = Math.atan2(b - a, h);
  const pts = [[-a, 0], [a, 0], [b, s], [-b, s]];
  const mat = makeCard(pts, { paint, paper: H.paper, thickness: 0.06, edgeWidth: 0.05, pxPerUnit: 48, seed, back: 'kraft', folds: [] }).material;
  for (let k = 0; k < 4; k++) {
    const side = new THREE.Group(); side.rotation.y = k * Math.PI / 2; side.position.y = y;
    const m = makeCard(pts, { paper: H.paper, thickness: 0.06, materials: mat, folds: [], seed: seed + k });
    m.position.z = a; m.rotation.x = tilt; side.add(m); parent.add(side);
  }
}
const towerGlass = (bands = 4, ruyi = false) => (P) => {
  const { box, g } = P;
  P.gradient(C.jadeL, C.jade, 0);
  P.layer((gg) => { for (let i = 0; i < bands; i++) gg.fillRect(box.x0 - 1, box.y0 + box.h * (i + 0.15) / bands, box.w + 2, box.h * 0.07); }, C.jadeD, { depth: 0.5 });
  P.layer((gg) => { for (let i = -3; i <= 3; i++) gg.fillRect(i * box.w / 7 - box.w * 0.012, box.y0, box.w * 0.024, box.h); }, P2.shade(C.jadeD, 0.1), { depth: 0.4 });
  if (ruyi) P.layer((gg) => { gg.beginPath(); gg.arc(0, box.y0 + box.h * 0.5, box.h * 0.26, 0, 7); gg.fill(); }, C.gold, { depth: 0.6 });
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16 + 1), C.jadeD, { depth: 0.7 });
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y1 - box.h * 0.07, box.w + 2, box.h * 0.07 + 1), C.cream, { depth: 0.4 });
  P.glow((gg) => { gg.globalAlpha = 0.3; for (let i = 0; i < bands; i++) gg.fillRect(box.x0, box.y0 + box.h * (i + 0.55) / bands, box.w, box.h * 0.04); });
  P.innerShade('#1f3c38', { alpha: 0.35, blurPx: 6 });
};
function taipei101(x, z) {
  const g = new THREE.Group();
  // 底座（裙樓）
  const pod = prismFold([[-3.2, 0], [3.2, 0], [3.2, -3.6], [-3.2, -3.6]], { h: 1.1, roof: 'flat', paper: H.paper, seed: 501, center: true,
    paints: { wall: (P) => { plain(C.wallC, 0.06)(P); const { box } = P; P.layer((gg) => { for (let i = 0; i < 9; i++) gg.fillRect(box.x0 + box.w * (i + 0.2) / 9, box.y0 + box.h * 0.25, box.w * 0.08, box.h * 0.5); }, '#4f5b66', { depth: 0.4 }); P.glow((gg) => { gg.globalAlpha = 0.7; for (let i = 0; i < 9; i++) gg.fillRect(box.x0 + box.w * (i + 0.2) / 9, box.y0 + box.h * 0.25, box.w * 0.08, box.h * 0.5); }); },
      roof: plain('#9aa3a0', 0.05) } });
  g.add(pod);
  frustum(g, 1.1, 1.5, 1.2, 2.6, towerGlass(5, true), 520);           // 塔身（向上收）
  let y = 3.7;
  for (let k = 0; k < 8; k++) { frustum(g, y, 0.98, 1.48, 0.78, towerGlass(2), 540 + k * 7); y += 0.78; }   // 八節「花開富貴」
  frustum(g, y, 1.0, 0.72, 0.6, towerGlass(2, true), 620); y += 0.6;     // 塔冠
  const spirePts = [[-0.22, 0], [0.22, 0], [0.1, 0.6], [0.05, 1.5], [0, 1.75], [-0.05, 1.5], [-0.1, 0.6]];
  const spire = crossCard(spirePts, { paint: (P) => { P.gradient('#d9d6cc', '#8f96a0', 0); P.glow((gg) => { gg.globalAlpha = 0.8; gg.fillRect(-0.06, 1.6, 0.12, 0.6); }); }, paper: H.paper, thickness: 0.05, edgeWidth: 0.04, pxPerUnit: 60, seed: 640 });
  spire.position.y = y; g.add(spire);
  const total = y + 1.75;
  const h = H.popup(null, null, { node: g, height: total, x, z, yaw: 0.25, solid: 3.6 });
  H.glowing(g);
  H.lamp(x + 2, 3, z + 4.5, 1.2, 12);
  return h;
}

// ---- 後排樓房：prismFold 平頂，暖色窗、直式招牌 ---------------------------------------------------------------------
const SIGNS = ['旅社', '茶行', '藥局', '銀樓', '書店', '麵館', '診所', '當舖', '眼鏡', '餅舖'];
const bldgWall = (wall, sign) => (P) => {
  const { box, g } = P;
  plain(wall, 0.07)(P);
  const cols = Math.max(2, Math.round(box.w / 1.1)), rows = Math.max(2, Math.round(box.h / 1.3)), cw = box.w / cols, rh = box.h / rows;
  const wins = [];
  for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) wins.push([box.x0 + i * cw + cw * 0.22, box.y0 + j * rh + rh * 0.2, cw * 0.56, rh * 0.52, P.r() < 0.4]);
  P.layer((gg) => { for (const [wx, wy, ww, wh] of wins) gg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12); }, P2.shade(wall, -0.3), { depth: 0.4 });
  P.layer((gg) => { for (const [wx, wy, ww, wh, on] of wins) { gg.fillStyle = on ? C.lit : C.dark; gg.fillRect(wx, wy, ww, wh); } }, C.dark, { depth: 0.3, lip: 0.5 });
  P.glow((gg) => { gg.globalAlpha = 0.55; for (const [wx, wy, ww, wh, on] of wins) if (on) gg.fillRect(wx, wy, ww, wh); });
  // 騎樓
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y0, box.w + 2, rh * 0.85), P2.shade(wall, -0.42), { depth: 0.6 });
  if (sign) {
    const sx = box.x0 + box.w * 0.82, sw = Math.min(0.7, box.w * 0.16), sh = Math.min(box.h * 0.6, sign.length * 0.9 + 0.4), sy = box.y0 + box.h * 0.3;
    P.layer((gg) => gg.fillRect(sx - sw / 2, sy, sw, sh), C.red, { depth: 0.7, rim: 0.5 });
    [...sign].forEach((ch, i) => P.text(ch, sx, sy + sh - 0.55 - i * 0.85, { size: sw * 0.75, font: CJK, weight: 700, color: C.cream }));
    P.glow((gg) => { gg.globalAlpha = 0.85; gg.fillRect(sx - sw / 2, sy, sw, sh); });
  }
  P.innerShade(P2.shade(wall, -0.6), { alpha: 0.3, blurPx: 8 });
};
function building(x, z, { w, d, h, wall, sign, yaw }) {
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed: Math.round(x * 31 + z * 17) & 4095,
    paints: { wall: [bldgWall(wall, sign), bldgWall(P2.shade(wall, -0.08), null), bldgWall(wall, null), bldgWall(P2.shade(wall, -0.08), null)], roof: plain('#8f8a86', 0.05) }, print: H.cardOpts(x, z) });
  const hh = H.popup(null, null, { node, height: h, x, z, yaw, solid: Math.min(w, d) * 0.5 });
  H.glowing(node);
  return hh;
}

// ---- 攤位：櫃台（prismFold）＋背板菜單＋斜遮雨棚＋發光招牌＋櫃上食物 --------------------------------------------------
const STALLS = [
  { name: '雞排', awn: C.red, alt: C.cream, food: 'fry' }, { name: '珍珠奶茶', awn: C.green, alt: C.cream, food: 'tea' },
  { name: '蚵仔煎', awn: C.blue, alt: C.cream, food: 'pan' }, { name: '臭豆腐', awn: C.orange, alt: C.cream, food: 'pot' },
  { name: '大腸包小腸', awn: C.red, alt: C.gold, food: 'grill' }, { name: '鹽酥雞', awn: C.blue, alt: C.gold, food: 'fry' },
  { name: '芒果冰', awn: C.green, alt: C.gold, food: 'ice' }, { name: '烤玉米', awn: C.orange, alt: C.ink, food: 'grill' },
  { name: '胡椒餅', awn: C.red, alt: C.cream, food: 'pot' }, { name: '滷味', awn: C.green, alt: C.cream, food: 'pot' },
  { name: '割包', awn: C.blue, alt: C.gold, food: 'pan' }, { name: '豆花', awn: C.orange, alt: C.cream, food: 'tea' },
  { name: '彈珠台', awn: C.red, alt: C.gold, food: 'game' }, { name: '撈金魚', awn: C.blue, alt: C.cream, food: 'game' },
];
const awningPaint = (a, b) => (P) => {
  const { box } = P;
  P.fill(b);
  P.layer((gg) => { const n = 7; for (let i = 0; i < n; i += 2) gg.fillRect(box.x0 + box.w * i / n, box.y0 - 1, box.w / n, box.h + 2); }, a, { depth: 0.6 });
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y1 - box.h * 0.14, box.w + 2, box.h * 0.14), P2.shade(a, -0.25), { depth: 0.5 });
  P.felt(0.4); P.innerShade(P2.shade(a, -0.6), { alpha: 0.3, blurPx: 6 });
};
const scallopEdge = (w, L) => { const p = [[-w / 2, 0]], n = 7; for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), x = -w / 2 + t * w; p.push([x, -L + 0.22 - 0.22 * Math.abs(Math.sin(t * n * Math.PI))]); } p.push([w / 2, 0]); return p.reverse(); };
const menuPaint = (st) => (P) => {
  const { box } = P;
  plain('#6b4a34', 0.08)(P);
  P.layer((gg) => gg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.35, box.w * 0.76, box.h * 0.5), C.cream, { depth: 0.5, rim: 0.4 });
  const items = ['招牌', '小份', '大份', '加辣'];
  items.forEach((t, i) => { P.text(t, box.x0 + box.w * 0.3, box.y0 + box.h * (0.77 - i * 0.11), { size: box.h * 0.07, font: CJK, weight: 700, color: C.ink }); P.text(String(40 + i * 15 + (st.name.length * 5)), box.x0 + box.w * 0.72, box.y0 + box.h * (0.77 - i * 0.11), { size: box.h * 0.07, font: CJK, weight: 700, color: C.redD }); });
  P.glow((gg) => { gg.globalAlpha = 0.45; gg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.35, box.w * 0.76, box.h * 0.5); });
};
const signPaint = (st) => (P) => {
  const { box } = P;
  P.fill(C.ink);
  P.layer((gg) => gg.fillRect(box.x0 + 0.1, box.y0 + 0.1, box.w - 0.2, box.h - 0.2), st.awn === C.orange ? C.gold : C.cream, { depth: 0.5, rim: 0.4 });
  P.text(st.name, 0, box.y0 + box.h * 0.5, { size: Math.min(box.h * 0.55, (box.w - 0.5) / st.name.length), font: CJK, weight: 800, color: st.awn === C.cream ? C.red : P2.shade(st.awn, -0.25) });
  P.glow((gg) => { gg.globalAlpha = 0.75; gg.fillRect(box.x0 + 0.1, box.y0 + 0.1, box.w - 0.2, box.h - 0.2); gg.globalAlpha = 1; gg.fillStyle = '#000'; gg.save(); gg.translate(0, box.y0 + box.h * 0.5); gg.scale(1 / P.ppu, -1 / P.ppu); gg.font = `800 ${Math.min(box.h * 0.55, (box.w - 0.5) / st.name.length) * P.ppu * 1.08}px ${CJK}`; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(st.name, 0, 0); gg.restore(); });
};
const counterPaint = (st) => (P) => {
  const { box } = P;
  plain('#e7d6b6', 0.06)(P);
  P.layer((gg) => gg.fillRect(box.x0 - 1, box.y1 - box.h * 0.2, box.w + 2, box.h * 0.2), '#9aa3a8', { depth: 0.5 });   // 不鏽鋼檯面
  P.layer((gg) => { const n = Math.round(box.w / 0.5); for (let i = 0; i < n; i += 2) gg.fillRect(box.x0 + i * box.w / n, box.y0, box.w / n, box.h * 0.78); }, P2.mix(st.awn, '#f1e4c8', 0.25), { depth: 0.4 });
  P.innerShade('#3a2010', { alpha: 0.3, blurPx: 6 });
};
// 櫃上的食物（各攤不同）：一張卡、自己的輪廓
const FOOD = {
  fry: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.7, 0, 1.4, 0.35, 0.05); D.ell(gg, -0.35, 0.45, 0.32, 0.18); D.ell(gg, 0.3, 0.42, 0.34, 0.2); }, { w: 1.6, h: 0.7, name: 'fry' }),
    (P) => { const { box } = P; P.fill('#a8b0b6'); P.layer((gg) => { D.ell(gg, -0.35, 0.45, 0.32, 0.18); D.ell(gg, 0.3, 0.42, 0.34, 0.2); }, '#c98a3a', { depth: 0.5 }); P.marks('dot', { color: '#8a5420', alpha: 0.6, size: 0.06, region: { ...box, y0: box.y0 + box.h * 0.45 } }); }],
  tea: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.7, 0, 1.4, 0.08); for (const cx of [-0.45, 0, 0.45]) { D.poly(gg, [[cx - 0.16, 0], [cx + 0.16, 0], [cx + 0.2, 0.7], [cx - 0.2, 0.7]]); D.rect(gg, cx + 0.02, 0.65, 0.05, 0.3); } }, { w: 1.4, h: 1.0, name: 'tea' }),
    (P) => { const { box } = P; P.fill('#efe4cf'); P.layer((gg) => gg.fillRect(box.x0, box.y0, box.w, box.h * 0.45), '#b08055', { depth: 0.4 }); P.marks('dot', { color: '#2b1d14', alpha: 0.85, size: 0.08, region: { ...box, y1: box.y0 + box.h * 0.2 } }); P.layer((gg) => gg.fillRect(box.x0, box.y0 + box.h * 0.65, box.w, box.h * 0.35), C.red, { depth: 0.3 }); }],
  pan: () => [P2.fromDrawing((gg) => { D.ell(gg, 0, 0.18, 0.8, 0.18); D.rect(gg, 0.7, 0.15, 0.6, 0.08); }, { w: 2.8, h: 0.45, name: 'pan' }),
    (P) => { P.fill('#3e3a38'); P.layer((gg) => D.ell(gg, 0, 0.24, 0.6, 0.1), '#e3c27a', { depth: 0.4 }); P.marks('dab', { color: '#6f9a4e', alpha: 0.8, size: 0.12 }); }],
  pot: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.55, 0, 1.1, 0.75, 0.12); D.rect(gg, -0.65, 0.7, 1.3, 0.1); D.rect(gg, -0.75, 0.4, 0.2, 0.1); D.rect(gg, 0.55, 0.4, 0.2, 0.1); }, { w: 1.6, h: 0.85, name: 'pot' }),
    (P) => { const { box } = P; P.gradient('#b9c0c4', '#7a838a', 0.5); P.layer((gg) => gg.fillRect(box.x0, box.y0 + box.h * 0.3, box.w, box.h * 0.08), '#5c646a', { depth: 0.4 }); P.innerShade('#2a2f34', { alpha: 0.35 }); }],
  grill: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.8, 0, 1.6, 0.3, 0.04); for (let i = 0; i < 4; i++) D.rect(gg, -0.6 + i * 0.4, 0.28, 0.16, 0.5, 0.06); }, { w: 1.7, h: 0.8, name: 'grill' }),
    (P) => { const { box } = P; P.fill('#4a4440'); P.layer((gg) => { for (let i = 0; i < 4; i++) D.rect(gg, -0.6 + i * 0.4, 0.28, 0.16, 0.5, 0.06); }, '#b4552c', { depth: 0.5 }); P.marks('hatch', { color: '#5a2410', alpha: 0.6, size: 0.06, angle: 0.4, region: { ...box, y0: box.y0 + box.h * 0.35 } }); }],
  ice: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.75, 0, 1.5, 0.08); for (const cx of [-0.4, 0.4]) { D.poly(gg, [[cx - 0.25, 0], [cx + 0.25, 0], [cx + 0.32, 0.25], [cx - 0.32, 0.25]]); D.ell(gg, cx, 0.42, 0.3, 0.25); } }, { w: 1.5, h: 0.7, name: 'ice' }),
    (P) => { const { box } = P; P.fill('#f4ead8'); P.layer((gg) => { D.ell(gg, -0.4, 0.42, 0.3, 0.25); D.ell(gg, 0.4, 0.42, 0.3, 0.25); }, '#f0a63a', { depth: 0.5 }); P.marks('dot', { color: '#d9772f', alpha: 0.6, size: 0.07, region: { ...box, y0: box.y0 + box.h * 0.4 } }); }],
  game: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.75, 0, 1.5, 0.45, 0.08); }, { w: 1.6, h: 0.5, name: 'tub' }),
    (P) => { P.fill('#3f8fb0'); P.marks('wave', { color: '#e9f2f0', alpha: 0.6, size: 0.12 }); P.marks('dab', { color: C.orange, alpha: 0.9, size: 0.1, density: 0.5 }); }],
};
const LIFE = { steam: [], creatures: [], lamps: [] };
function stall(x, z, st, yaw, scale = 1) {
  const w = 4.2, d = 2.2, ch = 1.45, back = 3.3, L = 2.0, a = 0.38;
  const g = new THREE.Group();
  const print = H.cardOpts(x, z, scale);
  const counter = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d * 0.55], [-w / 2, -d * 0.55]], { h: ch, roof: 'flat', paper: H.paper, seed: Math.round(x * 13 + z * 7) & 4095,
    paints: { wall: [counterPaint(st), plain('#d9c7a6', 0.05), plain('#cdbb9a', 0.05), plain('#d9c7a6', 0.05)], roof: plain('#a7aeb2', 0.05) }, print });
  g.add(counter);
  const opt = (seed, paint, extra = {}) => ({ paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit, effects: print.effects, seed, ...extra });
  const panel = makeCard(rect(w, back), opt(print.seed + 1, menuPaint(st))); panel.position.z = -d; g.add(panel);
  // 遮雨棚：掛在背板頂，向前下斜
  const awn = new THREE.Group(); awn.position.set(0, back, -d + 0.05); awn.rotation.x = a - Math.PI / 2;
  const awnCard = makeCard(scallopEdge(w + 0.5, L), opt(print.seed + 2, awningPaint(st.awn, st.alt), { back: 'mirror', folds: ['top'] })); awn.add(awnCard); g.add(awn);
  const fy = back - L * Math.sin(a), fz = -d + 0.05 + L * Math.cos(a);
  for (const sx of [-1, 1]) { const post = makeCard(rect(0.14, fy), opt(print.seed + 3, plain('#5a5550', 0.1))); post.position.set(sx * (w / 2 + 0.05), 0, fz - 0.12); g.add(post); }
  // 招牌（背板上方）
  const sign = makeCard(rect(w * 0.86, 1.05), opt(print.seed + 4, signPaint(st), { folds: [] })); sign.position.set(0, back, -d - 0.06); g.add(sign);
  // 掛在棚前的小燈籠
  const lan = makeCard(lanternPts(0.42), opt(print.seed + 5, lanternPaint(C.red), { folds: [] })); lan.position.set(w * 0.3, fy - 0.75, fz + 0.05); g.add(lan);
  // 櫃上食物
  const [fp, fpaint] = FOOD[st.food]();
  const food = makeCard(fp, opt(print.seed + 6, fpaint)); food.position.set(-0.5, ch + 0.08, -0.5); g.add(food);
  const steamAt = new THREE.Object3D(); steamAt.position.set(-0.5, ch + 0.9, -0.5); g.add(steamAt);
  g.userData.follow = (p) => counter.userData.follow(p);
  const h = H.popup(null, null, { node: g, height: back + 1, x, z, yaw, scale, solid: 2.0 });
  H.glowing(g);
  if (['fry', 'pot', 'grill', 'pan'].includes(st.food)) LIFE.steam.push({ object: steamAt });
  return h;
}

// ---- 燈籠與燈籠拱門 -----------------------------------------------------------------------------------------------
function lanternPts(r) { return P2.shape.fromDrawing((g) => { D.ell(g, 0, r * 1.15 + 0.12, r, r * 1.15); D.rect(g, -r * 0.45, 0, r * 0.9, 0.2); D.rect(g, -r * 0.45, r * 2.22 + 0.12, r * 0.9, 0.2); }, { w: r * 2.3, h: r * 2.6 + 0.4, name: 'lantern' }); }
const lanternPaint = (col) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.1), 0);
  P.layer((gg) => { for (let i = 1; i < 5; i++) { gg.beginPath(); gg.ellipse(0, box.y0 + box.h * 0.5, box.w * 0.5 * Math.sin(i / 5 * Math.PI) + 0.01, box.h * 0.4, 0, 0, 7); gg.lineWidth = box.w * 0.04; gg.stroke(); } }, P2.shade(col, -0.25), { depth: 0.3, lip: 0.3 });
  P.layer((gg) => { gg.fillRect(box.x0 - 1, box.y0, box.w + 2, box.h * 0.13); gg.fillRect(box.x0 - 1, box.y1 - box.h * 0.13, box.w + 2, box.h * 0.13); }, C.gold, { depth: 0.6 });
  P.text('福', 0, box.y0 + box.h * 0.5, { size: box.h * 0.32, font: CJK, weight: 800, color: C.gold });
  P.glow((gg) => { gg.globalAlpha = 0.4; gg.beginPath(); gg.ellipse(0, box.y0 + box.h * 0.5, box.w * 0.42, box.h * 0.36, 0, 0, 7); gg.fill(); });
};
let lanternMat = null;
function lanternArch(cx, cz, span = 9.5) {
  const g = new THREE.Group(), print = H.cardOpts(cx, cz);
  const poleH = 6.2, sag = 0.9, n = 7, r = 0.42;
  const opt = (seed, paint, extra = {}) => ({ paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.06, pxPerUnit: print.pxPerUnit, effects: print.effects, seed, ...extra });
  for (const sx of [-1, 1]) {
    const pole = crossCard(P2.shape.fromDrawing((gg) => { D.rect(gg, -0.12, 0, 0.24, poleH); D.rect(gg, -0.3, 0, 0.6, 0.3, 0.06); D.ell(gg, 0, poleH, 0.22, 0.22); }, { w: 0.7, h: poleH + 0.3, name: 'pole' }),
      opt(print.seed + (sx > 0 ? 1 : 2), (P) => { P.gradient(C.redD, P2.shade(C.redD, -0.2), 0.3); P.layer((gg) => { for (let i = 1; i < 6; i++) gg.fillRect(-0.3, i * poleH / 6, 0.6, 0.12); }, C.gold, { depth: 0.4 }); }));
    pole.position.x = sx * span / 2; g.add(pole);
  }
  // 吊繩：一條有厚度的彎曲紙帶
  const rope = [], k = 24;
  for (let i = 0; i <= k; i++) { const t = i / k, x = -span / 2 + t * span; rope.push([x, poleH - 0.15 - sag * 4 * t * (1 - t) + 0.08]); }
  for (let i = k; i >= 0; i--) { const t = i / k, x = -span / 2 + t * span; rope.push([x, poleH - 0.15 - sag * 4 * t * (1 - t) - 0.08]); }
  const ropeCard = makeCard(rope, opt(print.seed + 3, plain('#3a2a20', 0.05), { folds: [] })); g.add(ropeCard);
  lanternMat = lanternMat || H.printed(lanternPts(r), lanternPaint(C.red), { cross: true });
  for (let i = 1; i < n; i++) {
    const t = i / n, x = -span / 2 + t * span, y = poleH - 0.15 - sag * 4 * t * (1 - t) - 0.1 - r * 2.5 - 0.25;
    const lan = crossCard(lanternPts(r), { paper: H.paper, thickness: 0.06, edgeWidth: 0.05, materials: lanternMat, seed: print.seed + 10 + i });
    lan.position.set(x, y, 0); lan.rotation.y = 0.5 + (i % 2) * 0.3; g.add(lan);
    const str = makeCard(rect(0.05, 0.3), opt(print.seed + 30 + i, plain(C.ink, 0), { folds: [] })); str.position.set(x, y + r * 2.5, 0); g.add(str);
    if (i % 3 === 0) LIFE.lamps.push([cx + x * Math.cos(0), y, cz]);
  }
  const yaw = Math.atan2(laneX(cz + 0.5) - laneX(cz - 0.5), 1);
  const h = H.popup(null, null, { node: g, height: poleH, x: cx, z: cz, yaw });
  H.glowing(g);
  H.lamp(cx, poleH - 1.5, cz + 0.5, 0.9, 10);
  walk.solid(cx - Math.cos(yaw) * span / 2, cz + Math.sin(yaw) * span / 2, 0.35);
  walk.solid(cx + Math.cos(yaw) * span / 2, cz - Math.sin(yaw) * span / 2, 0.35);
  return h;
}

// ---- 人群：單張卡，各自的衣服、髮型、手上拿的東西 ----------------------------------------------------------------
const SKIN = ['#f1d6b4', '#e3bd94', '#c99a6e', '#f3dcc0'];
const HAIR = ['#2a1a12', '#3b2416', '#1d1512', '#5a3a22', '#8a8a8a'];
const TOPS = ['#c8402e', '#3f6d96', '#e5b24a', '#5d8a58', '#f1e4c8', '#8a4a7a', '#d9772f', '#2f6f7a', '#e6a5a0'];
const BOTTOMS = ['#2f3a52', '#4a3a2e', '#5c5c66', '#3a4a3a', '#7a6a58'];
function person(hgt = 3.2, { kid = false, hold = null } = {}) {
  const skin = pick(SKIN), hair = pick(HAIR), top = pick(TOPS), bot = pick(BOTTOMS), hat = rnd() < 0.25, skirt = !kid && rnd() < 0.3, k = hgt / 3.2;
  const bag = rnd() < 0.3;
  const art = (gg, ink) => {
    gg.fillStyle = ink('#2b2420'); D.rect(gg, -0.3, 0, 0.24, 0.16, 0.06); D.rect(gg, 0.06, 0, 0.24, 0.16, 0.06);           // 鞋
    gg.fillStyle = ink(bot); if (skirt) D.poly(gg, [[-0.42, 0.55], [0.42, 0.55], [0.3, 1.45], [-0.3, 1.45]]); else { D.rect(gg, -0.28, 0.12, 0.24, 1.35, 0.06); D.rect(gg, 0.04, 0.12, 0.24, 1.35, 0.06); }
    if (skirt) { gg.fillStyle = ink(skin); D.rect(gg, -0.22, 0.12, 0.14, 0.5); D.rect(gg, 0.08, 0.12, 0.14, 0.5); }
    gg.fillStyle = ink(top); D.rect(gg, -0.4, 1.3, 0.8, 1.1, 0.18); D.rect(gg, -0.55, 1.45, 0.18, 0.85, 0.08); D.rect(gg, 0.37, 1.45, 0.18, 0.85, 0.08);
    gg.fillStyle = ink(skin); D.ell(gg, -0.46, 1.42, 0.09, 0.09); D.ell(gg, 0.46, 1.42, 0.09, 0.09); D.ell(gg, 0, 2.72, 0.3, 0.33);
    gg.fillStyle = ink(hair); D.ell(gg, 0, 2.86, 0.32, 0.24); if (!hat && rnd() < 0.4) D.rect(gg, -0.33, 2.3, 0.18, 0.55, 0.08);
    if (hat) { gg.fillStyle = ink(pick(['#e5b24a', '#3f6d96', '#f1e4c8', '#c8402e'])); D.rect(gg, -0.34, 2.9, 0.68, 0.22, 0.1); D.rect(gg, -0.05, 2.92, 0.5, 0.08, 0.04); }
    if (bag) { gg.fillStyle = ink(pick(['#7a4a2a', '#2b2420', '#c8a070'])); D.rect(gg, -0.62, 1.2, 0.3, 0.38, 0.06); }
    if (hold === 'tea') { gg.fillStyle = ink('#f1e4c8'); D.poly(gg, [[0.42, 1.38], [0.66, 1.38], [0.7, 1.82], [0.38, 1.82]]); gg.fillStyle = ink('#b08055', 'print'); D.rect(gg, 0.42, 1.38, 0.24, 0.2); gg.fillStyle = ink('#c8402e', 'print'); D.rect(gg, 0.56, 1.82, 0.04, 0.3); }
    if (hold === 'skewer') { gg.fillStyle = ink('#c98a3a'); D.rect(gg, 0.44, 1.4, 0.06, 0.8); D.ell(gg, 0.47, 1.85, 0.1, 0.14); D.ell(gg, 0.47, 2.1, 0.1, 0.12); }
    if (hold === 'balloon') { gg.fillStyle = ink('#f1e4c8'); D.rect(gg, 0.45, 1.4, 0.03, 1.8); gg.fillStyle = ink(pick(['#c8402e', '#e5b24a', '#3f6d96'])); D.ell(gg, 0.47, 3.4, 0.32, 0.38); }
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.1, 2.72, 0.035, 0.045); D.ell(gg, 0.1, 2.72, 0.035, 0.045);
    gg.fillStyle = ink('#c9845a', 'print'); D.rect(gg, -0.06, 2.57, 0.12, 0.03, 0.015);
  };
  const piece = P2.drawnPiece(art, { w: 1.6, h: hold === 'balloon' ? 3.9 : 3.2, name: 'person' });
  return [piece[0].map(([x, y]) => [x * k, y * k]), (P) => { P.g.save(); P.g.scale(k, k); piece[1](P); P.g.restore(); }];
}
// ---- 道具：機車、塑膠椅桌、垃圾桶、行道樹、路燈、貓狗 ------------------------------------------------------------
const PROPS = {
  scooter: () => { const col = pick(['#c8402e', '#f1e4c8', '#3f6d96', '#5d8a58', '#e5b24a']); return [P2.fromDrawing((gg) => { D.ell(gg, -0.95, 0.32, 0.32, 0.32); D.ell(gg, 0.95, 0.32, 0.32, 0.32); D.poly(gg, [[-1.2, 0.5], [0.4, 0.5], [0.75, 1.5], [0.55, 1.6], [0.2, 0.9], [-1.25, 0.95]]); D.rect(gg, -1.15, 0.9, 0.95, 0.22, 0.1); D.rect(gg, 0.45, 1.5, 0.12, 0.5); D.rect(gg, 0.25, 1.95, 0.55, 0.1, 0.05); D.poly(gg, [[0.85, 0.25], [1.02, 0.3], [0.72, 1.55], [0.55, 1.5]]); }, { w: 2.8, h: 2.2, name: 'scooter' }),
    (P) => { P.fill(col); P.layer((gg) => { D.ell(gg, -0.95, 0.32, 0.32, 0.32); D.ell(gg, 0.95, 0.32, 0.32, 0.32); }, '#2b2420', { depth: 0.6 }); P.layer((gg) => { D.ell(gg, -0.95, 0.32, 0.12, 0.12); D.ell(gg, 0.95, 0.32, 0.12, 0.12); }, '#9aa0a6', { depth: 0.3 }); P.layer((gg) => D.rect(gg, -1.15, 0.9, 0.95, 0.22, 0.1), '#2b2420', { depth: 0.5 }); P.layer((gg) => D.ell(gg, 0.62, 1.52, 0.12, 0.09), '#ffe3a0', { depth: 0.3 }); P.glow((gg) => D.ell(gg, 0.62, 1.52, 0.12, 0.09)); P.innerShade(P2.shade(col, -0.6), { alpha: 0.3 }); }]; },
  stool: () => { const col = pick(['#c8402e', '#3f6d96', '#e5b24a']); return [P2.fromDrawing((gg) => { D.rect(gg, -0.42, 0.85, 0.84, 0.14, 0.05); D.poly(gg, [[-0.38, 0.85], [-0.22, 0.85], [-0.3, 0], [-0.42, 0]]); D.poly(gg, [[0.22, 0.85], [0.38, 0.85], [0.42, 0], [0.3, 0]]); }, { w: 1.0, h: 1.0, name: 'stool' }), plain(col, 0.12)]; },
  table: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.9, 1.2, 1.8, 0.14, 0.06); D.rect(gg, -0.8, 0, 0.12, 1.2); D.rect(gg, 0.68, 0, 0.12, 1.2); }, { w: 2.0, h: 1.4, name: 'table' }), (P) => { plain('#d9d2c2', 0.08)(P); P.layer((gg) => { D.ell(gg, -0.4, 1.4, 0.18, 0.06); D.ell(gg, 0.3, 1.4, 0.2, 0.06); }, C.red, { depth: 0.3 }); }],
  bin: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.4, 0, 0.8, 1.2, 0.1); D.rect(gg, -0.46, 1.15, 0.92, 0.12, 0.05); }, { w: 1.0, h: 1.3, name: 'bin' }), (P) => { const { box } = P; plain('#4f7a5a', 0.1)(P); P.layer((gg) => gg.fillRect(box.x0, box.y0 + box.h * 0.5, box.w, box.h * 0.12), '#e5b24a', { depth: 0.3 }); }],
  crates: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.8, 0, 0.9, 0.7); D.rect(gg, 0.1, 0, 0.75, 0.6); D.rect(gg, -0.55, 0.7, 0.8, 0.6); }, { w: 1.8, h: 1.4, name: 'crates' }), (P) => { plain('#4f86a8', 0.1)(P); P.marks('panel', { color: '#2f5670', alpha: 0.6, size: 0.12 }); }],
  balloons: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.05, 0, 0.1, 2.4); for (const [bx, by, br] of [[-0.45, 2.6, 0.38], [0.4, 2.75, 0.4], [0, 3.2, 0.42], [-0.2, 2.25, 0.3]]) D.ell(gg, bx, by, br, br * 1.15); }, { w: 1.8, h: 3.8, name: 'balloons' }),
    (P) => { P.fill('#f1e4c8'); P.layer((gg) => { gg.fillStyle = '#c8402e'; D.ell(gg, -0.45, 2.6, 0.38, 0.44); gg.fillStyle = '#e5b24a'; D.ell(gg, 0.4, 2.75, 0.4, 0.46); gg.fillStyle = '#3f6d96'; D.ell(gg, 0, 3.2, 0.42, 0.48); gg.fillStyle = '#e6a5a0'; D.ell(gg, -0.2, 2.25, 0.3, 0.35); }, '#c8402e', { depth: 0.5 }); }],
  cat: () => { const coat = pick(['#d98a3e', '#8f8172', '#efe4cf']); return [P2.fromDrawing((gg) => { D.ell(gg, 0, 0.42, 0.55, 0.3); D.ell(gg, 0.5, 0.72, 0.24, 0.22); D.poly(gg, [[0.36, 0.86], [0.42, 1.08], [0.5, 0.9]]); D.poly(gg, [[0.56, 0.9], [0.66, 1.08], [0.7, 0.86]]); D.rect(gg, -0.4, 0, 0.12, 0.3); D.rect(gg, 0.25, 0, 0.12, 0.3); D.rect(gg, -0.8, 0.4, 0.4, 0.08, 0.04); D.rect(gg, -0.8, 0.4, 0.08, 0.5, 0.04); }, { w: 1.7, h: 1.2, name: 'cat' }),
    (P) => { plain(coat, 0.1)(P); P.marks('stripe', { color: P2.shade(coat, -0.3), alpha: 0.45, size: 0.08 }); P.draw((gg) => { gg.fillStyle = '#2a1608'; D.ell(gg, 0.56, 0.76, 0.035, 0.04); }); }]; },
  dog: () => [P2.fromDrawing((gg) => { D.ell(gg, 0, 0.62, 0.62, 0.32); D.ell(gg, 0.62, 0.95, 0.28, 0.25); D.rect(gg, 0.75, 0.82, 0.3, 0.16, 0.06); D.rect(gg, -0.45, 0, 0.14, 0.5); D.rect(gg, 0.3, 0, 0.14, 0.5); D.rect(gg, -0.75, 0.7, 0.2, 0.1, 0.04); D.poly(gg, [[0.48, 1.12], [0.5, 1.4], [0.64, 1.15]]); }, { w: 2.3, h: 1.5, name: 'dog' }),
    (P) => { plain('#c99a5a', 0.1)(P); P.layer((gg) => D.ell(gg, 0.1, 0.55, 0.35, 0.18), '#efe2c6', { depth: 0.4 }); P.draw((gg) => { gg.fillStyle = '#2a1608'; D.ell(gg, 0.7, 1.0, 0.04, 0.045); D.ell(gg, 1.04, 0.9, 0.05, 0.05); }); }],
  streetlamp: () => [P2.fromDrawing((gg) => { D.rect(gg, -0.1, 0, 0.2, 4.6); D.rect(gg, -0.3, 0, 0.6, 0.3, 0.06); D.rect(gg, -0.1, 4.4, 1.0, 0.14); D.poly(gg, [[0.55, 4.45], [1.15, 4.45], [1.0, 4.15], [0.7, 4.15]]); }, { w: 2.6, h: 4.7, name: 'streetlamp' }),
    (P) => { P.gradient('#5a6068', '#3a3f46', 0.3); P.layer((gg) => D.poly(gg, [[0.62, 4.2], [1.08, 4.2], [1.0, 4.15], [0.7, 4.15]]), '#ffe3a0', { depth: 0.2 }); P.glow((gg) => D.poly(gg, [[0.6, 4.4], [1.1, 4.4], [1.0, 4.15], [0.7, 4.15]])); }],
};
const treePaint = (leaf) => (P) => {
  const { box } = P;
  P.fill('#5a3a26');
  P.layer((gg) => { D.ell(gg, 0, box.y0 + box.h * 0.62, box.w * 0.46, box.h * 0.32); }, P2.shade(leaf, -0.12), { depth: 0.8, rim: 0.4 });
  P.layer((gg) => { for (let i = 0; i < 20; i++) { const a = P.r() * 6.28, rr = Math.sqrt(P.r()) * 0.85; P2.fillLeaf(gg, Math.cos(a) * box.w * 0.38 * rr, box.y0 + box.h * 0.62 + Math.sin(a) * box.h * 0.26 * rr, box.w * 0.15, P.r() * 6.28, 0.45); } }, P2.shade(leaf, 0.14), { depth: 0.5 });
  P.layer((gg) => { for (let i = 0; i < 8; i++) { const a = P.r() * 6.28, rr = Math.sqrt(P.r()) * 0.7; D.ell(gg, Math.cos(a) * box.w * 0.34 * rr, box.y0 + box.h * 0.62 + Math.sin(a) * box.h * 0.24 * rr, box.w * 0.035, box.w * 0.035); } }, C.gold, { depth: 0.3 });   // 樹上纏的小燈泡
  P.glow((gg) => { gg.globalAlpha = 0.6; for (let i = 0; i < 8; i++) { const a = P.r() * 6.28, rr = Math.sqrt(P.r()) * 0.7; D.ell(gg, Math.cos(a) * box.w * 0.34 * rr, box.y0 + box.h * 0.62 + Math.sin(a) * box.h * 0.24 * rr, box.w * 0.03, box.w * 0.03); } });
};
const treePts = (h) => P2.shape.fromDrawing((gg) => { D.rect(gg, -0.22, 0, 0.44, h * 0.45); D.ell(gg, 0, h * 0.62, h * 0.34, h * 0.32); D.ell(gg, -h * 0.2, h * 0.55, h * 0.18, h * 0.16); D.ell(gg, h * 0.2, h * 0.58, h * 0.18, h * 0.16); }, { w: h * 0.8, h: h * 0.98, name: 'tree' });

// 群組放置用
const keep = [], mark = (x, z, r) => keep.push([x, z, r]);
const laneDist = (x, z) => { let d = 1e9; for (let s = -4; s <= 4; s += 0.25) d = Math.min(d, Math.hypot(x - laneX(z + s), s)); return d; };
const free = (x, z, r = 0) => keep.every(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) > kr + r);

// ---- 主角：一位來逛夜市的旅人（3D 紙模型：正面卡 + 側面卡，四肢會擺動；手拿珍奶、背小背包）---------------------
const heroDoll = () => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const flat = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const jacket = '#e8b23a', jacketSide = '#d29e2e', collar = '#f3e8d0', cap = '#2f6f86', trousers = '#2f4a6a', skin = '#f1d9b8', hair = '#2a1a12';
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(collar); D.poly(gg, [[-0.26, 1.28], [0.26, 1.28], [0.1, 1.08], [-0.1, 1.08]]);
    gg.fillStyle = ink('#c8402e', 'print'); D.rect(gg, -0.38, 0.62, 0.76, 0.08);
    gg.fillStyle = ink('#f3e8d0', 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.0);
    gg.fillStyle = ink('#c49020', 'print'); D.rect(gg, -0.3, 0.16, 0.2, 0.2, 0.04); D.rect(gg, 0.1, 0.16, 0.2, 0.2, 0.04);
  }, { w: 0.85, h: 1.3, name: 'jacket' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: flat(P2.shade(jacket, -0.06)), name: 'jacket' });
  const jacketSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(jacketSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18); gg.fillStyle = ink('#b0821e', 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.1); }, { w: 0.55, h: 1.3, name: 'jacket side' });
  const TORSO = 0.32, jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 302, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'jacket side', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#f3e8d0'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(trousers, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#f3e8d0'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.3, 0.5, 0.6, 0.12, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05);
    gg.fillStyle = ink('#e08a7a', 'print'); for (const fx of [-0.2, 0.2]) D.ell(gg, fx, 0.25, 0.05, 0.03);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.17, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: flat(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045);
  }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;
  card(headSide, 305, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side', cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY) });
  const capPiece = (c) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.34, 0, 0.68, 0.3, 0.14);
    gg.fillStyle = ink(P2.shade(c, -0.2)); D.rect(gg, -0.36, 0, 0.72, 0.08, 0.04);
    gg.fillStyle = ink('#f3e8d0', 'print'); D.ell(gg, 0, 0.17, 0.07, 0.07);
  }, { w: 0.75, h: 0.4, name: 'cap' });
  card(capPiece(cap), 306, { y: hatY, z: Z.hat, name: 'cap' });
  const capSide = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(cap, -0.06)); D.rect(gg, -0.34, 0, 0.68, 0.3, 0.14); gg.fillStyle = ink(P2.shade(cap, -0.25)); D.rect(gg, 0.1, 0, 0.42, 0.07, 0.03); }, { w: 1.15, h: 0.4, name: 'cap side' });
  card(capSide, 307, { y: hatY, z: behind(capSide, Z.face), ry: PROFILE, name: 'cap side' });
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(collar); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(jacket, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh);
    const side = armArt(jacketSide, `arm ${i} side`);
    card(armArt(jacket, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const tea = P2.drawnPiece((gg, ink) => {   // 珍奶（側面）：杯、吸管、封膜
    gg.fillStyle = ink('#efe4cf'); D.poly(gg, [[-0.13, 0], [0.13, 0], [0.17, 0.5], [-0.17, 0.5]]);
    gg.fillStyle = ink('#b08055'); D.poly(gg, [[-0.13, 0], [0.13, 0], [0.155, 0.32], [-0.155, 0.32]]);
    gg.fillStyle = ink('#2b1d14', 'print'); for (const [bx, by] of [[-0.06, 0.06], [0.05, 0.08], [0, 0.14], [-0.08, 0.16], [0.08, 0.17]]) D.ell(gg, bx, by, 0.03, 0.03);
    gg.fillStyle = ink('#c8402e'); D.rect(gg, 0.02, 0.45, 0.05, 0.32);
  }, { w: 0.45, h: 0.8, name: 'bubble tea' });
  card(tea, 350, { y: -0.8 - GAP - ext(tea).y1, ry: PROFILE, parent: arms[1], name: 'bubble tea' });
  const pack = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(side ? '#a8463a' : '#c0503f'); D.rect(gg, side ? -0.2 : -0.3, 0, side ? 0.4 : 0.6, 0.8, 0.14);
    gg.fillStyle = ink('#8a3428', 'print'); D.rect(gg, side ? -0.2 : -0.22, 0.18, side ? 0.4 : 0.44, 0.26, 0.06);
  }, { w: 0.7, h: 0.85, name: 'backpack' });
  const packSide = pack(true), bs = ext(packSide), packY = 1.0, DEPTH = 0.22;
  const packSideZ = jacketBack - GAP - bs.x1, packZ = packSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(packSide, 361, { x: T + SIDE, y: packY, z: packSideZ, ry: PROFILE, name: 'backpack side', cut: band(packSide[0], bs.x1 - DEPTH, 9, 0) });
  card(pack(false), 360, { y: packY, z: Math.min(packZ, headBack - T / 2 - GAP), name: 'backpack' });
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3;
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
};

// ---- ?test：材質驗證 -----------------------------------------------------------------------------------------------
if (flags.TEST) {
  const doll = heroDoll(); H.setHero(H.popup(null, null, { node: doll, height: 3.1, x: 2, z: -4, sway: 0.2, scale: 1.25 }), { stride: doll.userData.stride });
  stall(-3, -7, STALLS[0], 0.3);
  H.popup(...person(3.2, { hold: 'tea' }), { x: 5, z: -3 });
  lanternArch(1, -10, 9);
} else buildWorld();

// ---- 世界 ----------------------------------------------------------------------------------------------------------
function buildWorld() {
  // 101 與廣場
  taipei101(TOWER[0], TOWER[1]);
  mark(TOWER[0], TOWER[1], 6);
  for (const [dx, dz] of [[-6.5, 2.5], [5.5, 3], [-4, 5], [4, 5.4]]) { const x = TOWER[0] + dx, z = TOWER[1] + dz; H.popup(treePts(between(4.4, 5.2)), treePaint(rnd() < 0.5 ? C.tree : C.treeB), { x, z, cross: true, sway: 0.4 }); mark(x, z, 1.6); }

  // 後排天際線（101 兩側與後方）
  rnd = P2.rng(404);
  const walls = [C.wallA, C.wallB, C.wallC, C.wallD];
  let si = 0;
  for (const [row, z0, hMin, hMax] of [[0, -24, 3.6, 5.4], [1, -30, 4.2, 6.2]]) {
    for (let x = -46; x <= 46; x += 0) {
      const w = between(4.2, 6.4), d = between(3.2, 4.2), h = between(hMin, hMax), cx = x + w / 2, cz = z0 + between(-1, 1);
      x += w + between(0.4, 1.4);
      if (Math.abs(cx - TOWER[0]) < 7 + row * -2 && row === 0) continue;
      if (!H.inReach(cx, cz, 0.05, h)) continue;
      building(cx, cz, { w, d, h, wall: pick(walls), sign: rnd() < 0.7 ? SIGNS[si++ % SIGNS.length] : null, yaw: between(-0.12, 0.12) });
      mark(cx, cz, Math.max(w, d) * 0.6);
    }
  }

  // 攤位：街道兩側
  rnd = P2.rng(505);
  let k = 0;
  for (let z = 8; z >= -12; z -= 4.4) {
    for (const sd of [-1, 1]) {
      const zz = z + (sd > 0 ? 2.1 : 0), x = laneX(zz) + sd * 5.6;
      if (!free(x, zz, 2)) continue;
      const yaw = (sd < 0 ? 0.55 : -0.55) + between(-0.1, 0.1);
      stall(x, zz, STALLS[k++ % STALLS.length], yaw);
      mark(x, zz, 2.6);
      H.lamp(x - sd * 1.2, 3.0, zz + 1.2, 0.8, 8);
    }
  }
  // 燈籠拱門
  for (const z of [4.5, -5]) { lanternArch(laneX(z), z, 10); mark(laneX(z), z, 0.8); }

  // 主角
  const doll = heroDoll(), hero = H.popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 });
  H.setHero(hero, { stride: doll.userData.stride, surface: () => 'wood' });
  mark(HERO_AT[0], HERO_AT[1], 2.5);

  // 人群：沿街兩側與攤位前，偶爾站在街中央
  rnd = P2.rng(606);
  const HOLD = [null, null, 'tea', 'skewer', null, 'balloon', 'tea', null];
  for (let z = 11; z >= -13; z -= 0.95) {
    for (let n = 0; n < 3; n++) {
      const sd = rnd() < 0.5 ? -1 : 1, off = rnd() < 0.1 ? between(-1.2, 1.2) : sd * between(2.2, 3.4);
      const x = laneX(z) + off + between(-0.3, 0.3), zz = z + between(-0.5, 0.5);
      if (!free(x, zz, 0.55) || !H.inReach(x, zz, 0.05, 3)) continue;
      const kid = rnd() < 0.15, hgt = kid ? between(2.0, 2.4) : between(2.9, 3.5);
      const h = H.popup(...person(hgt, { kid, hold: pick(HOLD) }), { x, z: zz, res: 0.85, solid: Math.abs(off) < 2 ? 0 : 0.3, sway: 0.15 });
      mark(x, zz, 0.75);
    }
  }
  // 101 廣場上散步的人
  for (const [dx, dz] of [[-2.5, 6.5], [3, 7.5], [0.5, 8.5], [-5, 7.8]]) { const x = TOWER[0] + dx, z = TOWER[1] + dz; if (free(x, z, 0.5)) { H.popup(...person(between(2.9, 3.4), { hold: pick(HOLD) }), { x, z, res: 0.8 }); mark(x, z, 0.8); } }

  // 道具群組：攤位之間、街邊（每組 3-5 種不同）
  rnd = P2.rng(707);
  const SETS = [['table', 'stool', 'stool', 'bin'], ['scooter', 'scooter', 'crates'], ['table', 'stool', 'cat'], ['scooter', 'bin', 'balloons'], ['crates', 'stool', 'dog'], ['scooter', 'table', 'stool']];
  let si2 = 0;
  for (let z = 11; z >= -14; z -= 2.6) for (const sd of [-1, 1]) {
    const x = laneX(z) + sd * between(8.4, 10.5), zz = z + between(-1, 1);
    if (!free(x, zz, 1.2) || !H.inReach(x, zz, 0.05, 2)) continue;
    const set = SETS[si2++ % SETS.length];
    set.forEach((kind, i) => {
      const px = x + (i - (set.length - 1) / 2) * 1.5 + between(-0.2, 0.2), pz = zz + (i % 2) * 0.7;
      const [pts, paint] = PROPS[kind]();
      const h = H.popup(pts, paint, { x: px, z: pz, yaw: kind === 'scooter' ? between(-0.6, 0.6) : null, solid: 0.35 });
      if (kind === 'cat') LIFE.creatures.push([h, 'pet']);
      if (kind === 'dog') LIFE.creatures.push([h, 'shy']);
    });
    mark(x, zz, 3.4);
  }
  // 行道樹與路燈：外圍
  for (let z = 12; z >= -24; z -= 5.5) for (const sd of [-1, 1]) {
    const x = laneX(z) + sd * between(13, 16), zz = z + between(-1.5, 1.5);
    if (!free(x, zz, 1.5) || !H.inReach(x, zz, 0.05, 5)) continue;
    if (rnd() < 0.7) H.popup(treePts(between(4.6, 5.8)), treePaint(rnd() < 0.5 ? C.tree : C.treeB), { x, z: zz, cross: true, sway: 0.5, res: 0.8 });
    else { H.popup(...PROPS.streetlamp(), { x, z: zz }); }
    mark(x, zz, 2.2);
  }
  // 外圈補滿：更多樓房與攤車，讓走動時看不到空白
  rnd = P2.rng(808);
  for (let gz = -22; gz <= 16; gz += 5) for (let gx = -40; gx <= 40; gx += 5.5) {
    const x = gx + between(-1.5, 1.5), z = gz + between(-1.5, 1.5);
    if (laneDist(x, z) < 14 || !free(x, z, 2.5) || !H.inReach(x, z, 0.05, 5)) continue;
    if (rnd() < 0.55) building(x, z, { w: between(4, 5.5), d: between(3, 4), h: between(3.6, 5.2), wall: pick(walls), sign: rnd() < 0.5 ? SIGNS[si++ % SIGNS.length] : null, yaw: between(-0.3, 0.3) });
    else H.popup(treePts(between(4.4, 5.4)), treePaint(rnd() < 0.5 ? C.tree : C.treeB), { x, z, cross: true, sway: 0.5, res: 0.75 });
    mark(x, z, 3.2);
  }
  // 畫面底部：靠鏡頭的大塊模糊前景（人與攤位）
  rnd = P2.rng(909);
  for (const [sx, dz, kind] of [[-0.95, 5, 'person'], [-0.35, 7, 'scooter'], [0.95, 6, 'person'], [0.5, 8, 'stool']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    const x = p.x, z = p.z + dz;
    if (kind === 'person') H.popup(...person(between(3.2, 3.6), { hold: 'tea' }), { x, z, scale: 1.6, res: 0.6 });
    else { const [pts, paint] = PROPS[kind](); H.popup(pts, paint, { x, z, scale: 1.7, res: 0.6 }); }
  }
  H.spots.tower = [TOWER[0], TOWER[1]];
}

// ---- 活的世界：攤位蒸氣、燈籠火星、燈下飛蛾、貓與狗 ---------------------------------------------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.6, -0.3] });
  life.puffs({ at: LIFE.steam, perEmitter: 3, life: 3.5, rise: 0.35, size: [0.1, 0.22], colors: ['#f3ece0', '#e8e0d2'], night: 1 });
  life.motes({ count: 40, colors: ['#ffcf7a', '#ffb060', '#ffe2a0'], size: [0.04, 0.07], speed: [0.15, 0.35], height: [1.0, 4.5], rise: 0.15, glow: 1.2, night: 1 });
  life.flyers({ count: 6, colors: ['#efe2c8', '#d8c8a8'], size: 0.16, roam: 1.0, height: [1.2, 1.6], anchors: LIFE.lamps.slice(0, 6).map(([x, , z]) => [x, z]), night: 1 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.0 });
  life.setNight(1);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();
