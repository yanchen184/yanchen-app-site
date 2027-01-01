// 裙子與長髮：形狀跟著大腿與頭，慢半拍擺動。角色的 rig.json 有 skirt 或 long 骨頭時才用到。
import { clamp, ease } from './clips.js';

const mix = (a, b, k) => a + (b - a) * k;
const LIMIT = 1.35;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// 大腿外側要蓋住的取樣點：離髖關節的距離
const ALONG = [20, 50, 80, 105, 125];
/** 髖關節的 x、y 與大腿半寬 */
const HIPS = {
  front: { x: { L: 592, R: 748 }, y: 880, half: 46 },
  side: { x: { N: 628, F: 702 }, y: 872, half: 62 },
};

/** 裙片上 (c, t) 的位置：c 是 0（左緣）～1（右緣），t 是 0（腰）～1（裙襬），負的塞在上衣裡。每一道裙片的長度固定，只改角度 */
export function skirtPoint({ x0, x1, y, left, right, edge, mid, sway = 0, ripple = 0, phase = 0 }, c, t) {
  const x = mix(x0, x1, c), len = edge + (mid - edge) * (1 - (2 * c - 1) ** 2);
  if (t < 0) return [mix(x, (x0 + x1) / 2, Math.min(0.12, -t)), y + len * t];
  const a = mix(left, right, c) - sway * t + ripple * t * Math.sin(c * 11 + phase);
  return [x + Math.sin(a) * len * t, y + Math.cos(a) * len * t];
}

/** 從腰的一角看出去，裙子邊緣至少要張到這個角度才蓋得住大腿。way 是 1（右緣）或 -1（左緣） */
export function coverAngle(corner, thighs, way, reach) {
  let need = -LIMIT;
  for (const { x, y, half, r, sy = 1 } of thighs) {
    const dx = -Math.sin(r), dy = Math.cos(r), nx = dy * way, ny = -dx * way;
    for (const d of ALONG) {
      const px = x + dx * d * sy + nx * half - corner[0], py = y + dy * d * sy + ny * half - corner[1];
      if (Math.hypot(px, py) < reach && py > -40) need = Math.max(need, Math.atan2(px * way, py));
    }
  }
  return Math.min(LIMIT, need + 0.07);
}

/** 兩邊大腿都往前抬到多少弧度開始算坐下、多少算坐好；坐好時裙子剩幾成長、左右攤開的角度 */
const SEATED = { from: 0.7, to: 1.4, tall: 0.5, left: -0.75, right: 1 };

/** 這一格的裙子。bones 是腿的骨頭角度，side 是側面腿，lying 是趴平的程度，go 是彈簧 */
export function drape(rest, { bones, side, bodyV, hipV, trailing, step, wind, phase, lying = 0, dt }, go, hold) {
  const kind = side ? 'side' : 'front', { x, y, half } = (rest.legs || HIPS)[kind], turned = go('skirtSide', side ? 1 : 0, 900, 60, dt);
  const middle = (rest.x0 + rest.x1) / 2 + 34 * turned, wide = (rest.x1 - rest.x0) / 2 * mix(1, 0.86, turned), x0 = middle - wide, x1 = middle + wide;
  const thighs = Object.entries(x).map(([s, at]) => { const b = bones[`${side ? 'sthigh' : 'thigh'}_${s}`] || { r: 0 }; return { ...b, x: at + (b.x || 0), y, half }; });
  // 往下掉時空氣把裙襬撐開，往上跳時貼回來
  const flare = clamp(bodyV * 0.00035, -0.12, 0.34), open = mix(1, 0.72, turned);
  // 坐著時裙襬攤在地上，趴著時貼著腿
  const sat = side ? ease(SEATED.from, SEATED.to, -Math.max(...thighs.map((b) => b.r))) : 0, close = 1 - 0.6 * lying, tall = mix(1, SEATED.tall, sat);
  const free = { left: mix(rest.left * open * close - flare, SEATED.left, sat), right: mix(rest.right * open * close + flare, SEATED.right, sat) };
  const edge = (name, way, corner) => {
    const need = coverAngle(corner, thighs, way, rest.edge), at = go(name, way * free[way < 0 ? 'left' : 'right'], 150, 13, dt);
    if (at < need) hold(name, need);
    return way * Math.max(at, need);
  };
  return {
    ...rest, edge: rest.edge * tall, mid: rest.mid * tall, x0, x1, left: edge('skirtL', -1, [x0, rest.y]), right: edge('skirtR', 1, [x1, rest.y]),
    sway: clamp(go('skirtSway', clamp(hipV * 0.0012, -0.2, 0.2) + 0.10 * trailing + 0.05 * step + 0.012 * wind, 90, 7, dt), -0.24, 0.24),
    ripple: go('skirtRipple', 0.012 + 0.05 * Math.abs(trailing) + Math.min(0.05, Math.abs(bodyV) * 0.00006), 120, 14, dt), phase,
  };
}

const NODES = 8, TICK = 1 / 120, KINK = 0.3, SWING = [0.5, 1.15], SWEPT = [0.26, 0.4];     // SWING 是髮根與髮尾離開靜止角度的上限
const CARRY = [0.4, 0.68];                                           // 頭移動時整束跟著走的比例（橫、直），剩下的才是慣性
/**
 * 雙馬尾：髮根釘在頭上的繩子，每一節有自己的速度，頭怎麼動就怎麼甩。length 是長度，out 是髮根與髮尾靜止時往外張的角度（度）。
 * step 的 roots 是 { L: [x, y, 頭歪的角度], R: … }，wind 是 { L: { flow, flutter }, R: … }：flow 是往旁邊飄幾成（-1～1，負的往左），flutter 是另外加的小擺動；回傳每一束的根部與各節角度（0 朝下、正的往右）
 */
export function createTails({ length, out }) {
  const seg = length / NODES;
  let ropes = {};
  // 往前跑時兩束都往後：後面那束從髮根就張開，前面那束從頭後面繞過去
  const rest = (way, i, tilt, { flow, flutter }) => {
    const u = (i + 0.5) / NODES;
    const back = Math.sign(flow), hang = way * mix(out[0], out[1], Math.min(1, u * 1.5)), swept = back * (way === back ? mix(44, 56, u) : mix(14, 48, u));
    return mix(hang, swept, Math.min(1, Math.abs(flow))) * Math.PI / 180 - tilt * (1 - 0.65 * u) + flutter * (0.35 + 0.65 * u);
  };
  const swing = (rope, way, [x, y, tilt], wind, dt) => {
    const swept = Math.min(1, Math.abs(wind.flow)), room = [0, 1].map((i) => mix(SWING[i], SWEPT[i], swept)), from = rope.nodes[0], ticks = Math.max(1, Math.round(dt / TICK)), h = dt / ticks;
    for (let n = 1; n <= ticks; n++) {
      const k = n / ticks, jx = (x - from[0]) / ticks * CARRY[0], jy = (y - from[1]) / ticks * CARRY[1], nodes = [[mix(from[0], x, k), mix(from[1], y, k)]], speeds = [[0, 0]], turns = [];
      let gx = nodes[0][0], gy = nodes[0][1];
      for (let i = 0; i < NODES; i++) {
        const a = rest(way, i, tilt, wind), px = rope.nodes[i + 1][0] + jx, py = rope.nodes[i + 1][1] + jy, [vx, vy] = rope.speeds[i + 1], u = i / (NODES - 1), pull = mix(260, 80, u), drag = Math.exp(-mix(10, 5.5, u) * h);
        gx += Math.sin(a) * seg; gy += Math.cos(a) * seg;
        const qx = px + (vx + (gx - px) * pull * h) * drag * h, qy = py + (vy + (gy - py) * pull * h) * drag * h, up = nodes[i];
        // 長度固定，相鄰兩節的夾角有上限，頭髮才不會折斷
        const free = a + clamp(wrap(Math.atan2(qx - up[0], qy - up[1]) - a), -mix(...room, u), mix(...room, u)), turn = i ? turns[i - 1] + clamp(free - turns[i - 1], -KINK, KINK) : free;
        const at = [up[0] + Math.sin(turn) * seg, up[1] + Math.cos(turn) * seg];
        turns.push(turn); nodes.push(at); speeds.push([(at[0] - px) / h, (at[1] - py) / h]);
      }
      rope = { nodes, speeds, turns };
    }
    return rope;
  };
  const still = (way, [x, y, tilt]) => {
    const nodes = [[x, y]];
    for (let i = 0; i < NODES; i++) { const a = rest(way, i, tilt, { flow: 0, flutter: 0 }), [px, py] = nodes[i]; nodes.push([px + Math.sin(a) * seg, py + Math.cos(a) * seg]); }
    return { nodes, speeds: nodes.map(() => [0, 0]), turns: [] };
  };
  return {
    reset: () => { ropes = {}; },
    step: (roots, wind, dt) => {
      ropes = Object.fromEntries(Object.entries(roots).map(([s, root]) => { const way = s === 'L' ? -1 : 1; return [s, swing(ropes[s] || still(way, root), way, root, wind[s], dt)]; }));
      return Object.fromEntries(Object.entries(ropes).map(([s, { nodes, turns }]) => [s, { x: nodes[0][0], y: nodes[0][1], turns, seg }]));
    },
  };
}

/** 馬尾的中心線：各節角度之間平滑內插，回傳 (離髮根的長度, 離中心線的距離) → 座標的函式 */
export function cordFrame({ x, y, turns, seg }) {
  const FINE = 6, step = seg / FINE, spots = [[x, y]], angle = (s) => { const q = clamp(s / seg - 0.5, 0, turns.length - 1), i = Math.min(turns.length - 2, Math.floor(q)); return mix(turns[i], turns[i + 1], q - i); };
  for (let i = 0; i < turns.length * FINE; i++) { const a = angle((i + 0.5) * step), [px, py] = spots[i]; spots.push([px + Math.sin(a) * step, py + Math.cos(a) * step]); }
  return (s, d) => {
    const i = clamp(Math.floor(s / step), 0, spots.length - 1), over = s - i * step, a = angle(s), [px, py] = spots[i];
    return [px + Math.sin(a) * over + Math.cos(a) * d, py + Math.cos(a) * over - Math.sin(a) * d];
  };
}

/**
 * 長髮：上端跟著頭，下面靠重力垂直，被速度往反方向拖。背後那片很寬，用橫向位移 sway（髮尾的距離）彎，胸前兩束用骨頭轉。
 * tilt 是頭在畫面上歪的角度，chest 是上半身的，rush 是前進的方向與快慢（-1～1）
 */
export function hangHair({ chest, tilt, headV, yawV, hipV, chestV, rush, step, wind, dt }, go) {
  const pull = clamp(hipV * 0.0012 - headV * 0.12 - chestV * 0.1, -0.35, 0.35), bones = { long1: { r: -0.9 * chest } };
  for (const [s, o] of [['L', 0.8], ['R', 1.5]]) {
    const hang = -0.95 * tilt + pull + clamp(yawV * 0.02, -0.15, 0.15) + 0.17 * rush + 0.05 * step + 0.025 * wind(o), a = clamp(go(`lock${s}1`, hang, 95, 8, dt), -0.44, 0.44);
    bones[`lock${s}1`] = { r: a };
    bones[`lock${s}2`] = { r: 0.55 * clamp(go(`lock${s}2`, a * 0.7 + 0.03 * wind(o + 1), 95, 7.4, dt), -0.5, 0.5) };
  }
  return { bones, sway: -400 * clamp(pull - clamp(yawV * 0.02, -0.12, 0.12) - 0.2 * tilt + 0.3 * rush + 0.03 * step + 0.02 * wind(0.3), -0.45, 0.45) };
}
