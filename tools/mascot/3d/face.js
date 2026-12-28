// 臉部表情：畫在 512×512 的畫布上，貼到臉的面片。座標對應 build 時的正面投影（x -0.15～0.15、y 0.595～0.845）。
import { CanvasTexture, SRGBColorSpace } from 'three';
const S = 512, X = (x) => (x + 0.15) / 0.3 * S, Y = (y) => (0.845 - y) / 0.25 * S;
const EYE = { x: 0.0665, y: 0.697, rx: 26, ry: 46 }, MOUTH = { x: 0, y: 0.648 }, INK = '#14110e';
const mix = (a, b, k) => a + (b - a) * k;

export function createFace() {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), tex = new CanvasTexture(c); tex.colorSpace = SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  let last = '';
  const curve = (x0, y0, cx, cy, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };

  const eye = (side, f) => {
    const x = X(EYE.x * side), y = Y(EYE.y), closed = Math.max(1 - f.eye, f.smile), open = Math.max(0, 1 - closed) * (1 + f.wow * 0.22);
    g.strokeStyle = g.fillStyle = INK;
    if (open > 0.12) {
      const ry = EYE.ry * open, ex = x + f.look[0] * 7, ey = y + (1 - Math.min(open, 1)) * 14 + f.look[1] * 5;
      g.beginPath(); g.ellipse(ex, ey, EYE.rx * (1 + f.wow * 0.16), ry, 0, 0, 7); g.fill();
      if (open > 0.45) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex - 6, ey - ry * 0.42, 6.5, 9 * open, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(ex + 7, ey + ry * 0.45, 3, 4 * open, 0, 0, 7); g.fill(); }
      // 上眼線
      const ly = ey - ry - 3; curve(x - 34 * side * -1 * -1, ly + 17, x + 2 * side, ly - 13, x + 38 * side, ly + 17, 8);
    } else {
      // 閉眼：眨眼是往下彎的線，笑是往上拱的弧
      const b = mix(13, -30, f.smile), yy = y + mix(16, 8, f.smile); curve(x - 32, yy, x, yy + b, x + 32, yy, 9);
    }
    const bx = x + 4 * side, by = Y(0.752) - f.brow * 13 + f.smile * 3; curve(bx - 24 * side, by + 1 - f.wow * 5, bx, by - 11, bx + 24 * side, by + 5, 6.5);
    // 腮紅與三條小斜線
    const r = g.createRadialGradient(X(0.093 * side), Y(0.655), 2, X(0.093 * side), Y(0.655), 44);
    r.addColorStop(0, `rgba(255,120,95,${0.62 * f.blush})`); r.addColorStop(1, 'rgba(255,120,95,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S);
    g.strokeStyle = `rgba(200,80,60,${0.75 * f.blush})`; for (let i = -1; i < 2; i++) curve(X(0.093 * side) + i * 11 + 3, Y(0.655) - 5, X(0.093 * side) + i * 11, Y(0.655), X(0.093 * side) + i * 11 - 3, Y(0.655) + 5, 2.6);
  };
  const mouth = (f) => {
    const x = X(MOUTH.x), y = Y(MOUTH.y), o = f.mouth, w = mix(mix(15, 25, Math.max(0, f.grin)), 15, f.wow), lift = f.grin * 8 * (1 - f.wow);
    g.strokeStyle = INK;
    if (o < 0.06) { curve(x - w * 0.8, y - lift * 0.5, x, y + lift, x + w * 0.8, y - lift * 0.5, 5.5); return; }
    const h = 7 + (34 + 30 * f.wow) * o, path = () => { g.beginPath(); g.moveTo(x - w, y - lift * 0.6); g.quadraticCurveTo(x, y - lift * 0.6 + mix(3, -h * 0.35, f.wow), x + w, y - lift * 0.6); g.bezierCurveTo(x + w * 0.95, y + h * 0.85, x + w * 0.45, y + h, x, y + h); g.bezierCurveTo(x - w * 0.45, y + h, x - w * 0.95, y + h * 0.85, x - w, y - lift * 0.6); g.closePath(); };
    g.save(); path(); g.fillStyle = '#7b2b22'; g.fill(); g.clip(); g.fillStyle = '#f28b74'; g.beginPath(); g.ellipse(x, y + h * 1.02, w * 0.8, h * 0.45, 0, 0, 7); g.fill(); g.restore(); path(); g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
  };
  return {
    tex,
    draw(f) {
      const key = JSON.stringify(f, (k, v) => (typeof v === 'number' ? Math.round(v * 40) / 40 : v)); if (key === last) return; last = key;
      g.clearRect(0, 0, S, S); g.lineCap = 'round'; eye(-1, f); eye(1, f); mouth(f); tex.needsUpdate = true;
    },
  };
}
