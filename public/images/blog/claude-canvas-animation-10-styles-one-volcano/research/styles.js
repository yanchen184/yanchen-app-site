// 所有會動的值都只由 t 決定，而且週期能整除 LOOP，所以 t=0 與 t=LOOP 是同一格。
const W = 270, H = 480, TAU = Math.PI * 2, LOOP = 6;
const prng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// 6 秒走 k 圈的鋸齒波（0→1）與正弦波；k 必須是整數
const saw = (t, k, a = 0) => (((t / LOOP) * k + a) % 1 + 1) % 1;
const wave = (t, k, a = 0) => Math.sin(TAU * (saw(t, k) + a));

function cone(c, x0, x1, top, yb, cw = 22) {
  c.beginPath(); c.moveTo(x0, yb); c.lineTo(W / 2 - cw, top);
  c.lineTo(W / 2 + cw, top); c.lineTo(x1, yb); c.closePath();
}
// 粒子：a 起始相位、k 每輪噴幾次、dx 水平方向、s 個別差異
function parts(n, seed, spread = 2) {
  const r = prng(seed);
  return Array.from({ length: n }, () => ({ a: r(), k: 1 + Math.floor(r() * 3), dx: (r() - .5) * spread, s: r() }));
}
function ember(p, t, top) {
  const ph = saw(t, p.k, p.a);
  return { ph, x: W / 2 + p.dx * ph * 90, y: top - ph * 260 + ph * ph * 260 };
}

const STYLES = [
{ id: 'ink', name: '水墨', en: 'Ink-wash',
  init() { this.p = parts(40, 11); this.sm = parts(18, 12, 1); },
  draw(c, t) {
    c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(60,60,60,.15)'; c.beginPath(); c.moveTo(0, 330);
    for (let x = 0; x <= W; x += 10) c.lineTo(x, 300 + Math.sin(x * .03) * 18);
    c.lineTo(W, H); c.lineTo(0, H); c.fill();
    const g = c.createLinearGradient(0, 250, 0, 420);
    g.addColorStop(0, '#111'); g.addColorStop(1, 'rgba(20,20,20,.25)');
    c.fillStyle = g; cone(c, -20, W + 20, 262, 430, 20); c.fill();
    this.sm.forEach(p => {
      const ph = saw(t, 1, p.a);
      const x = W / 2 + p.dx * 60 * ph + Math.sin(ph * 6 + p.s * 9) * 10, y = 255 - ph * 230, r = 10 + ph * 40;
      const b = c.createRadialGradient(x, y, 0, x, y, r), a = .3 * (1 - ph) * Math.min(1, ph * 8);
      b.addColorStop(0, `rgba(30,30,30,${a})`); b.addColorStop(.7, `rgba(30,30,30,${a * .6})`); b.addColorStop(1, 'rgba(30,30,30,0)');
      c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    });
    this.p.forEach(p => {
      const e = ember(p, t, 258);
      c.fillStyle = `rgba(0,0,0,${1 - e.ph})`; c.beginPath(); c.arc(e.x, e.y, 2.2 * (1 - e.ph) + .6, 0, TAU); c.fill();
    });
    c.fillStyle = '#b3261e'; c.fillRect(W - 40, H - 54, 22, 26);
    c.fillStyle = '#efe6d2'; c.font = 'bold 14px serif'; c.fillText('火', W - 36, H - 36);
  } },
{ id: 'pixel', name: '像素', en: 'Pixel art',
  init() { this.o = document.createElement('canvas'); this.o.width = 90; this.o.height = 160; this.p = parts(30, 21); },
  draw(c, t) {
    const o = this.o.getContext('2d'), w = 90;
    const sky = ['#1b1036', '#2d1b4e', '#4a2462', '#7a2f6a', '#b1456b'];
    sky.forEach((col, i) => {
      o.fillStyle = col; o.fillRect(0, i * 24, w, 24);
      // 棋盤抖色：兩色交界 4 列，密度逐列遞減
      if (i) { o.fillStyle = sky[i - 1]; for (let y = 0; y < 4; y++) for (let x = (y & 1); x < w; x += y < 2 ? 2 : 4) o.fillRect(x, i * 24 + y, 1, 1); }
    });
    o.fillStyle = '#fff';
    for (let i = 0; i < 20; i++) if ((i * 7 + Math.floor(saw(t, 1) * 10)) % 5) o.fillRect((i * 37) % w, (i * 23) % 60, 1, 1);
    o.fillStyle = '#f6e7a1'; o.fillRect(14, 14, 9, 9); o.fillRect(13, 16, 11, 5);
    o.fillStyle = '#3b2440'; for (let y = 70; y < 120; y++) { const h = 4 + (y - 70) * .9 | 0; o.fillRect(45 - h, y, h * 2, 1); }
    o.fillStyle = '#5c3349'; for (let y = 70; y < 120; y++) { const h = (y - 70) * .35 | 0; o.fillRect(45 - h, y, h, 1); }
    const top = Math.round(20 + wave(t, 3) * 4);
    o.fillStyle = '#ff9c2a'; o.fillRect(43, 70 - top, 4, top); o.fillStyle = '#ffe14d'; o.fillRect(44, 70 - top, 2, top);
    this.p.forEach(p => {
      const ph = saw(t, p.k, p.a);
      o.fillStyle = ph < .5 ? '#ffe14d' : '#ff5a2a'; o.fillRect(45 + p.dx * ph * 28 | 0, 66 - ph * 60 + ph * ph * 70 | 0, 1, 1);
    });
    o.fillStyle = '#1d3b6b'; o.fillRect(0, 120, w, 40);
    o.fillStyle = '#2f5c99'; for (let i = 0; i < 12; i++) o.fillRect((i * 13 + saw(t, 1) * w | 0) % w, 124 + i * 3, 6, 1);
    o.fillStyle = '#ff9c2a'; for (let i = 0; i < 6; i++) o.fillRect(43 + Math.round(wave(t, 3, i / 6)), 122 + i * 3, 4, 1);
    c.imageSmoothingEnabled = false; c.drawImage(this.o, 0, 0, W, H);
  } },
{ id: 'blueprint', name: '藍圖', en: 'Blueprint',
  init() { this.p = parts(14, 31); },
  draw(c, t) {
    c.fillStyle = '#0e3a6e'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < W; i += 15) { c.moveTo(i, 0); c.lineTo(i, H); }
    for (let i = 0; i < H; i += 15) { c.moveTo(0, i); c.lineTo(W, i); }
    c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 1.2; cone(c, 10, W - 10, 260, 400, 20); c.stroke();
    c.setLineDash([4, 3]); c.beginPath();
    c.moveTo(W / 2 - 6, 262); c.lineTo(W / 2 - 10, 400); c.moveTo(W / 2 + 6, 262); c.lineTo(W / 2 + 10, 400); c.stroke();
    c.beginPath(); c.ellipse(W / 2, 422, 50, 18, 0, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)';
    this.p.forEach(p => { c.beginPath(); for (let k = 0; k <= 20; k++) { const f = k / 20; c.lineTo(W / 2 + p.dx * f * 90, 258 - f * 260 + f * f * 260); } c.stroke(); });
    c.setLineDash([]); c.strokeStyle = '#fff';
    this.p.forEach(p => { const e = ember(p, t, 258); c.beginPath(); c.arc(e.x, e.y, 3, 0, TAU); c.stroke(); });
    for (let i = 0; i < 3; i++) { const lv = saw(t, 1, i / 3); c.fillStyle = `rgba(255,255,255,${.7 * Math.sin(lv * Math.PI)})`; c.fillRect(W / 2 - 7, 400 - lv * 140, 14, 6); }
    c.fillStyle = '#fff'; c.font = '9px monospace';
    c.fillText('MAGMA CHAMBER', W / 2 - 34, 454); c.fillText('VENT Ø 40m', W / 2 + 50, 274);
    c.fillText('EJECTA TRAJ.', 8, 40); c.fillText('SHEET 03/10  SCALE 1:5000', 8, H - 10);
  } },
{ id: 'synth', name: '霓虹', en: 'Synthwave',
  init() { this.p = parts(40, 41); },
  draw(c, t) {
    const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#0a0016'); g.addColorStop(1, '#5a0b5e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const s = c.createLinearGradient(0, 110, 0, 230); s.addColorStop(0, '#ffd23f'); s.addColorStop(1, '#ff2fa0');
    c.save(); c.beginPath(); c.arc(W / 2, 190, 80, 0, TAU); c.clip(); c.fillStyle = s; c.fillRect(0, 100, W, 200);
    c.fillStyle = '#2a0634'; for (let i = 0; i < 8; i++) c.fillRect(0, 150 + i * 13, W, 1.5 + i * .8); c.restore();
    c.fillStyle = '#08000f'; c.fillRect(0, 300, W, H);
    c.strokeStyle = c.shadowColor = '#ff2fa0'; c.shadowBlur = 8; c.lineWidth = 1; c.beginPath();
    for (let i = -10; i <= 10; i++) { c.moveTo(W / 2 + i * 8, 300); c.lineTo(W / 2 + i * 60, H); }
    for (let i = 0; i < 10; i++) { const z = (i + saw(t, 9)) / 10, y = 300 + z * z * 180; c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
    c.strokeStyle = c.shadowColor = '#2ff6ff'; c.fillStyle = '#08000f'; cone(c, 40, W - 40, 230, 300, 16); c.fill(); c.stroke();
    c.beginPath(); for (let k = 1; k < 4; k++) { const h = 16 + k * 18 * 79 / 70; c.moveTo(W / 2 - h, 230 + k * 18); c.lineTo(W / 2 + h, 230 + k * 18); } c.stroke();
    this.p.forEach(p => { const e = ember(p, t, 228); c.fillStyle = c.shadowColor = e.ph < .4 ? '#2ff6ff' : '#ff2fa0'; c.globalAlpha = Math.min(1, (1 - e.ph) * 3); c.fillRect(e.x - 1.5, e.y - 1.5, 3, 3); });
    c.globalAlpha = 1; c.shadowBlur = 0;
  } },
{ id: 'paper', name: '剪紙', en: 'Paper-cut',
  init() { this.p = parts(12, 51); this.p.forEach((p, i) => p.a = i / 12); },
  draw(c, t) {
    c.fillStyle = '#fbe3c0'; c.fillRect(0, 0, W, H);
    const sw = wave(t, 1), S = (b, y, a) => { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = b; c.shadowOffsetY = y; };
    const layer = (col, yb, amp, off) => {
      S(8, 4, .25); c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) c.lineTo(x, yb + Math.sin(x * .04 + off) * amp + sw * off);
      c.lineTo(W, H); c.fill();
    };
    layer('#f7c59f', 220, 14, 1);
    S(10, 5, .3); c.fillStyle = '#8c4a3b'; cone(c, 0, W, 250 + sw, 420, 24); c.fill();
    this.p.forEach((p, i) => {
      const ph = saw(t, 1, p.a); S(6, 0, .2); c.fillStyle = i % 2 ? '#fff7ea' : '#e9d8c4';
      c.beginPath(); c.arc(W / 2 + Math.sin(ph * 5 + i) * 30, 240 - ph * 280, 36 * Math.min(1, ph * 3), 0, TAU); c.fill();
    });
    S(6, 3, .3); c.fillStyle = '#e8553e'; c.beginPath();
    const rib = y => W / 2 - 14 + Math.sin(y * .08 - TAU * saw(t, 2)) * 8 + (y - 252) * .25;
    for (let y = 252; y <= 380; y += 8) c.lineTo(rib(y), y);
    for (let y = 380; y >= 252; y -= 8) c.lineTo(rib(y) + 14, y);
    c.fill();
    layer('#5a7d5a', 400, 10, 2); layer('#3e5c45', 440, 8, 3);
  } },
{ id: 'poly', name: '低多邊形', en: 'Low-poly',
  init() {
    const r = prng(61), rows = [];
    for (let i = 0; i < 6; i++) rows.push(Array.from({ length: i + 2 }, (_, k) => [W / 2 + (k - (i + 1) / 2) * (30 + i * 4) + (r() - .5) * 8, 255 + i * 30]));
    this.tri = [];
    for (let i = 0; i < 5; i++) rows[i].forEach((p, k) => {
      this.tri.push([p, rows[i + 1][k], rows[i + 1][k + 1]]);
      if (rows[i][k + 1]) this.tri.push([p, rows[i][k + 1], rows[i + 1][k + 1]]);
    });
    this.p = parts(18, 62);
  },
  draw(c, t) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1f4e5f'); g.addColorStop(1, '#f3a76b');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    this.tri.forEach((q, i) => {
      const cx = (q[0][0] + q[1][0] + q[2][0]) / 3, l = 34 + (W / 2 - cx) * .14 + (i * 37) % 17;
      c.fillStyle = c.strokeStyle = `hsl(18,25%,${l}%)`; c.beginPath(); q.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke();
    });
    c.fillStyle = '#2c3e3a'; c.fillRect(0, 400, W, H);
    const pu = 1 + wave(t, 4) * .15;
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU, b = (i + 1) / 7 * TAU;
      c.fillStyle = `hsl(${20 + i * 4},100%,${62 - Math.abs(i - 4) * 5}%)`; c.beginPath(); c.moveTo(W / 2 - 3, 236);
      c.lineTo(W / 2 + Math.cos(a) * 20 * pu, 242 + Math.sin(a) * 15 * pu); c.lineTo(W / 2 + Math.cos(b) * 20 * pu, 242 + Math.sin(b) * 15 * pu); c.fill();
    }
    this.p.forEach(p => {
      const e = ember(p, t, 245); c.save(); c.translate(e.x, e.y); c.rotate(TAU * saw(t, p.k * 2));
      c.fillStyle = e.ph < .5 ? '#ffb347' : '#d9481c'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 4); c.lineTo(-4, 4); c.fill(); c.restore();
    });
  } },
{ id: 'ascii', name: 'ASCII 字元', en: 'ASCII',
  init() { this.p = parts(30, 71); },
  draw(c, t) {
    c.fillStyle = '#050805'; c.fillRect(0, 0, W, H); c.font = '11px monospace';
    const cw = 7, ch = 12;
    for (let r = 22; r < 36; r++) {
      const h = Math.floor(2 + (r - 22) * 1.2);
      for (let k = -h; k <= h; k++) { c.fillStyle = '#5d8a5d'; c.fillText(k === -h ? '/' : k === h ? '\\' : '#%@&'[(r * 7 + k * k + r * k) & 3], W / 2 + k * cw, r * ch); }
    }
    this.p.slice(0, 14).forEach(p => { const ph = saw(t, 1, p.a); c.fillStyle = `rgba(120,150,120,${1 - ph})`; c.fillText('~o°'[p.s * 3 | 0], W / 2 + Math.round(p.dx * ph * 12) * cw, Math.round((250 - ph * 200) / ch) * ch); });
    const n = 6 + Math.round(wave(t, 3) * 2);
    c.fillStyle = '#ffb000'; for (let i = 0; i < n; i++) c.fillText(i % 2 ? '|' : '^', W / 2, (21 - i) * ch);
    c.fillStyle = '#ffcf5a'; this.p.forEach(p => { const e = ember(p, t, 252); c.fillText(e.ph < .5 ? '*' : '.', W / 2 + Math.round((e.x - W / 2) / cw) * cw, Math.round(e.y / ch) * ch); });
    c.fillStyle = '#3f6'; c.fillText('$ ./erupt --style ascii', 6, 16); c.fillText('> magma pressure: ' + (80 + Math.round(wave(t, 1) * 15)) + '%', 6, 30);
    c.fillStyle = 'rgba(0,255,80,.06)'; c.fillRect(0, saw(t, 2) * (H + 18) - 18, W, 18);
  } },
{ id: 'ukiyo', name: '浮世繪', en: 'Ukiyo-e',
  init() { this.p = parts(7, 81); this.p.forEach((p, i) => p.a = i / 7); },
  draw(c, t) {
    c.fillStyle = '#f1e3c3'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(150,120,80,.12)'; for (let i = 0; i < 300; i++) c.fillRect((i * 53) % W, (i * 97) % H, 2, 1);
    c.fillStyle = '#d1453b'; c.beginPath(); c.arc(62, 92, 28, 0, TAU); c.fill();
    c.strokeStyle = '#1a1a1a'; c.lineJoin = 'round'; c.lineWidth = 2.5; c.fillStyle = '#2b3a67'; cone(c, 10, W - 10, 250, 400, 24); c.fill(); c.stroke();
    c.fillStyle = '#f1e3c3'; c.beginPath();
    [[-24, 250], [24, 250], [43, 275], [14, 270], [0, 290], [-14, 270], [-43, 275]].forEach(q => c.lineTo(W / 2 + q[0], q[1])); c.closePath(); c.fill(); c.stroke();
    // 雲由遠（大）到近（小）畫；半徑在頭尾縮到 0，換輪時看不到跳動
    [...this.p].map((p, i) => ({ ph: saw(t, 1, p.a), i })).sort((a, b) => b.ph - a.ph).forEach(({ ph, i }) => {
      const x = W / 2 + Math.sin(ph * 4 + i) * 42 + ph * 30, y = 232 - ph * 200, r = 24 * Math.min(1, ph * 5, (1 - ph) * 5);
      if (r < .5) return;
      c.lineWidth = 2; c.fillStyle = '#e9d9b6'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 1.5; c.beginPath(); for (let a = 0; a < TAU * 2; a += .2) { const q = r * .85 * a / (TAU * 2); c.lineTo(x + Math.cos(a + i) * q, y + Math.sin(a + i) * q); } c.stroke();
    });
    c.lineWidth = 2; c.fillStyle = '#c8432b'; c.beginPath(); c.moveTo(W / 2 - 9, 250);
    c.quadraticCurveTo(W / 2 - 20 + wave(t, 3) * 6, 200, W / 2, 160 + wave(t, 2) * 10); c.quadraticCurveTo(W / 2 + 20, 200, W / 2 + 9, 250); c.fill(); c.stroke();
    [[400, 1, 2], [425, -1, 3]].forEach(([y0, dir, k]) => {
      const f = x => y0 + Math.sin(x * TAU / 90 - dir * TAU * saw(t, k)) * 9;
      c.fillStyle = y0 < 410 ? '#49619a' : '#2b3a67'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, H + 4);
      for (let x = -4; x <= W + 4; x += 3) c.lineTo(x, f(x)); c.lineTo(W + 4, H + 4); c.fill(); c.stroke();
      c.strokeStyle = '#f1e3c3'; c.lineWidth = 3; c.beginPath(); for (let x = -4; x <= W + 4; x += 3) c.lineTo(x, f(x) + 6); c.stroke();
    });
  } },
{ id: 'swiss', name: '瑞士極簡', en: 'Swiss minimal',
  init() { this.p = parts(8, 91, 2.4); },
  draw(c, t) {
    c.fillStyle = '#f2f0eb'; c.fillRect(0, 0, W, H); c.fillStyle = '#111';
    c.font = 'bold 44px Helvetica,Arial,sans-serif'; c.fillText('VOL', 16, 64); c.fillText('CANO', 16, 106);
    c.font = '9px Helvetica,Arial,sans-serif'; c.fillText('ERUPTION, 09 / 10', 16, 124); c.fillRect(16, 130, W - 32, 1);
    c.beginPath(); c.moveTo(30, 420); c.lineTo(W / 2, 280); c.lineTo(W - 30, 420); c.fill();
    const k = saw(t, 3), up = 1 - Math.pow(1 - Math.min(1, k * 2), 3), dn = k < .5 ? 0 : Math.pow(k * 2 - 1, 3);
    c.fillStyle = '#e2231a'; c.fillRect(W / 2 - 4, 280 - up * 120, 8, (up - dn) * 120);
    this.p.forEach(p => { const e = ember(p, t, 280); c.beginPath(); c.arc(e.x, e.y, 8 * Math.sin(Math.PI * Math.min(1, e.ph * 1.05)), 0, TAU); c.fill(); });
    c.fillStyle = '#111'; c.fillRect(16, 440, W - 32, 1); c.fillText('Canvas 2D, 6 s loop', 16, 456);
  } },
{ id: 'chalk', name: '粉筆', en: 'Chalkboard',
  init() { this.p = parts(20, 101); },
  draw(c, t) {
    c.fillStyle = '#2f4b3a'; c.fillRect(0, 0, W, H);
    // 每秒換 8 次抖動種子，6 秒共 48 組，第 6 秒回到第 0 組
    const r = prng(1000 + Math.floor(saw(t, 1) * LOOP * 8)), j = () => (r() - .5) * 1.6; r();
    c.lineWidth = 2; c.lineCap = 'round';
    const chalk = (col, q) => { c.strokeStyle = col; c.beginPath(); q.forEach(p => c.lineTo(p[0] + j(), p[1] + j())); c.stroke(); };
    chalk('rgba(240,240,230,.85)', [[20, 410], [W / 2 - 22, 260], [W / 2 + 22, 260], [W - 20, 410]]); chalk('rgba(240,240,230,.6)', [[10, 410], [W - 10, 410]]);
    [-1, 1].forEach(s => chalk('rgba(255,170,120,.9)', [[W / 2 + 6 * s, 414], [W / 2 + 4 * s, 330], [W / 2 + 5 * s, 262]]));
    c.strokeStyle = 'rgba(240,240,230,.7)'; c.beginPath(); c.ellipse(W / 2 + j(), 432, 44, 14, 0, 0, TAU); c.stroke();
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(W / 2 + (i - 1.5) * 26 + j(), 165 + wave(t, 1, i / 4) * 8, 22 + i % 2 * 6, 0, TAU); c.strokeStyle = 'rgba(230,230,230,.5)'; c.stroke(); }
    this.p.forEach(p => { const e = ember(p, t, 258); c.fillStyle = `rgba(255,200,140,${.9 * (1 - e.ph)})`; c.fillRect(e.x + j(), e.y + j(), 2.5, 2.5); });
    c.fillStyle = 'rgba(250,250,240,.9)'; c.font = "italic 13px 'Comic Sans MS',cursive";
    c.fillText('ash cloud', 196, 128); c.fillText('lava', 200, 244); c.fillText('magma', 200, 456); c.fillText('Volcano 101', 16, 34);
    chalk('rgba(250,250,240,.8)', [[196, 240], [W / 2 + 14, 252]]); chalk('rgba(250,250,240,.8)', [[196, 452], [W / 2 + 46, 438]]);
  } },
];
