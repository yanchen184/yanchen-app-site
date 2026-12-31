// 動作共用的時間曲線，以及用手腕位置擺手臂的工具。
import { clamp, ease } from './clips.js';
import { foldedReach } from './joints.js';

const RAD = Math.PI / 180, TAU = Math.PI * 2;
export const bump = (t, a, b) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) ** 2 : 0);
/** 出去時過頭一點再收回，回來時平順 */
export const reach = (t, a, b, go = 0.42, back = 0.45, over = 0.9) => {
  const p = clamp((t - a) / go), q = p * p * (3 - 2 * p) * 0.35 + p * 0.65, s = q - 1;
  return t < b - back ? (p >= 1 ? 1 : 1 + s * s * ((over + 1) * s + over)) : 1 - ease(b - back, b, t);
};
/** 出手前的反向蓄力 */
export const windup = (t, a) => bump(t, a - 0.22, a + 0.1);
/** 手臂類的動作：上臂、前臂、手掌各慢一點，畫出來的路徑才是弧線 */
export const chain = (f, t, lag = 0.05) => [f(t), f(t - lag), f(t - lag * 2)];

/** 通過每個關鍵格的平滑曲線：數值相同的兩格之間停住，不會超過頭。keys 是 [時間, 數值][] */
export function curve(keys, t) {
  const n = keys.length - 1;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n][0]) return keys[n][1];
  const i = keys.findIndex(([at]) => at > t) - 1;
  const slope = (k) => (keys[k + 1][1] - keys[k][1]) / (keys[k + 1][0] - keys[k][0]);
  const tangent = (k) => { if (k === 0 || k === n) return 0; const a = slope(k - 1), b = slope(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, v = 1 - u;
  return a * (1 + 2 * u) * v * v + b * u * u * (3 - 2 * u) + h * u * v * (tangent(i) * v - tangent(i + 1) * u);
}

/** 手腕離肩膀的位置。角度 0 朝下、正的往外 */
const wristAt = ({ length, elbow, arc }, up, bend, short) => {
  const k = (Math.abs(bend) < 1e-3 ? 1e-3 : bend) / (2 * arc), a = up + 2 * arc * k, head = elbow - arc, tail = (length - elbow - arc) * short;
  return [Math.sin(up) * head + (Math.cos(up) - Math.cos(a)) / k + Math.sin(a) * tail, Math.cos(up) * head + (Math.sin(a) - Math.sin(up)) / k + Math.cos(a) * tail];
};

/**
 * 照關鍵格擺一隻手臂。keys 的每一格是 [時間, 上臂角度, 手腕 x, 手腕 y, 手指朝向]，角度單位是度，
 * 位置從肩膀算起（x 往外、y 往下）；只寫時間的格子是垂手。
 * 手腕比手臂近的時候，前臂朝鏡頭伸，畫面上變短。outward 是手肘往外折，預設往身體內側折；low 直接指定手肘角度的下限（弧度），範圍是往上一整圈。
 */
export function armPath(limb, t, keys, { outward = false, low = outward ? -Math.PI / 3 : -Math.PI * 5 / 3 } = {}) {
  const [restUp, restBend] = limb.rest, home = [restUp, ...wristAt(limb, restUp, restBend, 1), restUp + restBend];
  const full = keys.map(([at, up, x, y, aim]) => [at, ...(up === undefined ? [...home, 0] : [up * RAD, x, y, aim * RAD, 1])]);
  const [up, x, y, aim, on] = [1, 2, 3, 4, 5].map((c) => curve(full.map((k) => [k[0], k[c]]), t));
  const ex = Math.sin(up) * limb.elbow, ey = Math.cos(up) * limb.elbow;
  let tx = x, ty = y, bend = restBend, short = 1;
  for (let i = 0; i < 8; i++) {
    const vx = tx - ex, vy = ty - ey, turn = Math.atan2(vx, vy) - up;
    bend = turn - TAU * Math.floor((turn - low) / TAU);
    short = clamp(Math.hypot(vx, vy) / (limb.length - limb.elbow), 0.38, foldedReach(bend));
    const [gx, gy] = wristAt(limb, up, bend, short);
    tx += (x - gx) * 0.7; ty += (y - gy) * 0.7;
  }
  const w = clamp(on * 5), mix = (a, b) => a + (b - a) * w;
  const pose = { up: mix(restUp, up), bend: mix(restBend, bend), reach: mix(1, short) };
  return { ...pose, hand: mix(0, aim - up - bend) };
}

/**
 * 照關鍵格轉一隻手臂的關節：手肘和手腕各慢一點跟上肩膀。keys 的每一格是 [時間, 上臂, 手肘, 手腕]，單位是度；只寫時間的格子是垂手。
 * 適合整隻手臂揮動的動作；手要停在定點時用 armPath。
 */
export function armSwing(limb, t, keys, lag = 0.04) {
  const rest = [...limb.rest.map((r) => r / RAD), 0], full = keys.map(([at, ...own]) => [at, ...(own.length ? own : rest)]);
  const [up, bend, hand] = [1, 2, 3].map((c, i) => curve(full.map((k) => [k[0], k[c]]), t - lag * i) * RAD);
  return { up, bend, hand, reach: 1 };
}
