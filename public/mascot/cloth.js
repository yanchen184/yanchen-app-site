// 裙子與長髮：形狀跟著大腿與頭，慢半拍擺動。角色的 rig.json 有 skirt 或 long 骨頭時才用到。
import { clamp } from './clips.js';

const mix = (a, b, k) => a + (b - a) * k;
const LIMIT = 1.35;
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

/** 這一格的裙子。bones 是腿的骨頭角度，side 是側面腿，go 是彈簧 */
export function drape(rest, { bones, side, bodyV, hipV, trailing, step, wind, phase, dt }, go, hold) {
  const kind = side ? 'side' : 'front', { x, y, half } = HIPS[kind], turned = go('skirtSide', side ? 1 : 0, 900, 60, dt);
  const middle = (rest.x0 + rest.x1) / 2 + 34 * turned, wide = (rest.x1 - rest.x0) / 2 * mix(1, 0.86, turned), x0 = middle - wide, x1 = middle + wide;
  const thighs = Object.entries(x).map(([s, at]) => ({ x: at, y, half, ...(bones[`${side ? 'sthigh' : 'thigh'}_${s}`] || { r: 0 }) }));
  // 往下掉時空氣把裙襬撐開，往上跳時貼回來
  const flare = clamp(bodyV * 0.00035, -0.12, 0.34), open = mix(1, 0.72, turned);
  const free = { left: rest.left * open - flare, right: rest.right * open + flare };
  const edge = (name, way, corner) => {
    const need = coverAngle(corner, thighs, way, rest.edge), at = go(name, way * free[way < 0 ? 'left' : 'right'], 150, 13, dt);
    if (at < need) hold(name, need);
    return way * Math.max(at, need);
  };
  return {
    ...rest, x0, x1, left: edge('skirtL', -1, [x0, rest.y]), right: edge('skirtR', 1, [x1, rest.y]),
    sway: clamp(go('skirtSway', clamp(hipV * 0.0012, -0.2, 0.2) + 0.10 * trailing + 0.05 * step + 0.012 * wind, 90, 7, dt), -0.24, 0.24),
    ripple: go('skirtRipple', 0.012 + 0.05 * Math.abs(trailing) + Math.min(0.05, Math.abs(bodyV) * 0.00006), 120, 14, dt), phase,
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
