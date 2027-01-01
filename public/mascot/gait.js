// 走路與跑步的腳步：先算下一步的落點，著地就釘住，膝蓋用兩段骨 IK 解，骨盆跟著支撐腳上下。
import { clamp, ease } from './clips.js';
import { JOINTS } from './joints.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
/** cycle 是走一輪的秒數、stride 是一輪前進的距離、duty 是一隻腳著地的比例；其餘是抬腳高度、骨盆高低、腳跟著地與腳尖離地的角度、空中腳尖朝下的角度 */
export const GAITS = {
  walk: { cycle: 1, stride: 440, duty: 0.58, lift: 24, sink: 4, bob: -4, heel: -0.24, push: 0.36, tuck: 0.12 },
  run: { cycle: 0.6, stride: 1020, duty: 0.34, lift: 52, sink: 12, bob: 26, heel: -0.08, push: 0.55, tuck: 0.95 },
};
export const GROUND = 1242;
const HIP = 872, THIGH = 116, SHIN = 130, LEG = THIGH + SHIN, SOLE = 124;
const BOOT = { heel: -58, toe: 124, tip: 168 };         // 鞋底的三個支點離踝多遠：腳跟、平底的前緣、往上翹的鞋尖
const TIP_UP = 12;                                      // 鞋尖比平底高多少
const CENTER = 665;
export const SPREAD = { N: 628, F: 702, turn: 0 };        // 側面腿的兩個髖關節，以朝右為準；turn 是骨盆跟著跨步轉、同側髖關節往前移的最大距離
const STAND = 78;                                       // 正面站著時腳離中線的距離
const STEP = 18;                                        // 走起來之後左右腳離中線的距離
const SQUAT = 90;                                       // 骨盆最多往下沉多少，急轉彎時才不會整個蹲下去
const HEEL_UP = 1.2;                                    // 踩住時腳跟最多抬到的角度
const SETTLED = 26;                                     // 腳離站姿多近就算站好了
const HOLD = 2.8;                                       // 停下來時把腳步收完的步頻
const SHIFTS = [['N', 0], ['F', 0.5]];                  // 兩隻腳差半輪
const mix = (a, b, k) => a + (b - a) * k;

/** 膝蓋彎到底時，髖到踝的距離 */
const FOLDED = Math.sqrt(THIGH * THIGH + SHIN * SHIN + 2 * THIGH * SHIN * Math.cos(JOINTS.knee.bend * RAD));
/** 腳掌相對於小腿的角度，收進腳踝能轉的範圍 */
export const ankleAt = (pitch, shin) => clamp(pitch - shin, -JOINTS.ankle.up * RAD, JOINTS.ankle.down * RAD);
/** 餘弦定理：已知髖到踝的方向與距離，算大腿角度與膝蓋彎曲。距離夾在腿長以內，膝蓋只往前彎 */
export function solveLeg(dx, dy) {
  const d = clamp(Math.hypot(dx, dy), FOLDED, LEG - 0.01), base = Math.atan2(-dx, dy);
  const hip = Math.acos(clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1));
  const knee = Math.PI - Math.acos(clamp((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN), -1, 1));
  return { thigh: base - hip, knee };
}

/** 一雙鞋踩地的算法，sole 是鞋底的三個支點 */
const soleOf = ({ heel, toe, tip }) => {
  const HEEL = { x: heel, y: SOLE, on: heel }, TOE = { x: toe, y: SOLE, on: toe }, TIP = { x: tip, y: SOLE - TIP_UP, on: toe + Math.hypot(tip - toe, TIP_UP) };
  const from = Math.atan2(TIP_UP, tip - toe);           // 腳跟抬到這個角度，支點就從平底前緣換到鞋尖
  /** 鞋底貼著地面滾動時，踝相對於平放位置的位移。角度為負繞腳跟，為正先繞平底前緣、再繞鞋尖；支點不滑動 */
  const roll = (a) => {
    const p = a < 0 ? HEEL : a < from ? TOE : TIP;
    return [p.on - p.x * Math.cos(a) + p.y * Math.sin(a), -p.x * Math.sin(a) - p.y * Math.cos(a)];
  };

  /** 腳掌轉到角度 a 時，鞋底最低的地方在踝下面多遠 */
  const depth = (a) => Math.max(...[HEEL, TOE, TIP].map((p) => p.x * Math.sin(a) + p.y * Math.cos(a)));
  /** 腳踝轉不到 pitch 時鞋底會變低，把踝抬高同樣的距離 */
  const plant = (dx, dy, pitch) => {
    let leg = solveLeg(dx, dy);
    for (let i = 0, lift = 0; i < 3; i++) {
      const shin = leg.thigh + leg.knee;
      lift = Math.max(lift, depth(shin + ankleAt(pitch, shin)) - depth(pitch));
      if (lift <= 0) break;
      leg = solveLeg(dx, dy - lift);
    }
    return leg;
  };

  /** 踩住的腳落在身體後面太遠時，腳踝勾到極限也貼不平，改成腳跟離地，支點留在原地。x、y 是鞋底轉到 pitch 時，踝相對於髖的位置；回傳腳跟抬高後的角度與踝的位置 */
  const heelUp = (x, y, pitch) => {
    const [rx, ry] = roll(pitch), at = (p) => { const [ax, ay] = roll(p); return { pitch: p, x: x + ax - rx, y: y + ay - ry }; };
    const flat = (f) => { const { thigh, knee } = solveLeg(f.x, f.y); return f.pitch - thigh - knee >= -JOINTS.ankle.up * RAD; };
    if (flat(at(pitch))) return at(pitch);
    let lo = pitch, hi = HEEL_UP;
    for (let i = 0; i < 12; i++) { const p = (lo + hi) / 2; if (flat(at(p))) hi = p; else lo = p; }
    return at(hi);
  };
  return { roll, plant, heelUp };
};

/** 空中的腳擺到幾成 */
const swing = (f) => clamp((f.q - f.from.q) / (1 - f.from.q));

export function createSteps(shoe = BOOT, HIPS = SPREAD) {
  const { roll, plant, heelUp } = soleOf(shoe);
  let feet, body, phase, dir, gait, pace;

  const home = (s) => (s === 'N' ? -1 : 1) * mix(STAND, STEP, pace);
  /** at 是起始相位，給了就從標準速度的那一格開始；省略時從站著起步，後面那隻腳先抬 */
  const reset = (name = 'walk', facing = 1, at) => {
    gait = GAITS[name]; dir = facing; body = [0, 0]; pace = at === undefined ? 0 : 1; phase = at === undefined ? gait.duty - 0.04 : (at + 1) % 1;
    feet = Object.fromEntries(SHIFTS.map(([s, shift]) => {
      const q = (phase + shift) % 1, x = dir * (home(s) + (pace ? (gait.duty / 2 - Math.min(q, gait.duty)) * gait.stride : 0));
      return [s, { at: [x, 0], pitch: 0, air: q >= gait.duty, q, from: { x, y: -SOLE, pitch: 0, q: gait.duty }, ankle: [x, -SOLE], raised: { x: 0, y: 0, pitch: 0 } }];
    }));
  };

  /** 身體在這一格移動了 dx、dy，腳跟著踩 */
  const step = (name, dx, dy, dt, facing) => {
    if (gait !== GAITS[name]) {
      // 換步態時對齊到同一段著地或騰空，腳不會突然換邊
      const q = phase % 1, was = gait.duty; gait = GAITS[name];
      phase = q < was ? q / was * gait.duty : gait.duty + (q - was) / (1 - was) * (1 - gait.duty);
      for (const [s, shift] of SHIFTS) {
        const f = feet[s], u = Math.min(0.98, swing(f)); f.q = (phase + shift) % 1;
        if (f.air) f.from.q = (f.q - u) / (1 - u);        // 空中的腳接著擺，擺到幾成就從幾成繼續
      }
    }
    dir = facing;
    body = [body[0] + dx, body[1] + dy];
    const speed = Math.hypot(dx, dy) / dt, ratio = speed * gait.cycle / gait.stride, stride = gait.stride * Math.min(1.12, Math.sqrt(ratio));
    pace = Math.min(1, stride / gait.stride);
    const [ux, uy] = speed > 1 ? [dx / dt / speed, dy / dt / speed] : [dir, 0], half = gait.duty * stride / 2;
    const behind = Math.max(0, ...Object.values(feet).filter((f) => !f.air).map((f) => (body[0] - f.at[0]) * ux + (body[1] - f.at[1]) * uy - half - 60));
    const rate = Math.max(speed / Math.max(stride, 1), settled() ? 0 : HOLD * (1 - pace)) * (1 + Math.min(1.5, behind / 80));
    phase = (phase + rate * dt) % 1;

    for (const [s, shift] of SHIFTS) {
      const f = feet[s], q = (phase + shift) % 1;
      const again = q < f.q, lost = !f.air && q > 0.02 && !reaches(s);   // lost：骨盆沉到底也踩不到了，提早跨下一步
      const air = q >= gait.duty || lost || (f.air && !again);     // 離地後要等下一輪開始才落地
      f.q = q;
      const land = (ahead) => [body[0] + dir * home(s) + ux * (half + ahead * stride), body[1] + uy * (half + ahead * stride)];
      if (air && !f.air) f.from = { x: f.ankle[0] + f.raised.x, y: f.ankle[1] + f.raised.y, pitch: f.raised.pitch, q: Math.min(q, gait.duty) };
      if (!air && f.air) f.at = land(-q);
      f.air = air;
      if (air) {
        const u = swing(f), k = mix(u, ease(0, 1, u), 0.7), to = land(1 - q), [rx, ry] = roll(gait.heel * pace);
        f.pitch = mix(f.from.pitch, gait.heel * pace, ease(0, 1, u)) + gait.tuck * pace * Math.sin(Math.PI * u) ** 2;
        const rise = gait.lift * Math.max(0.35, pace) * Math.sin(Math.PI * u ** 0.85), low = mix(f.at[1], to[1], k) + roll(f.pitch)[1];
        f.ankle = [mix(f.from.x, to[0] + dir * rx, k), Math.min(mix(f.from.y, to[1] + ry, k) - rise, low - rise * 0.3)];     // 腳尖朝下時也不低於地面
      } else {
        const p = q / gait.duty;
        f.pitch = pace * (gait.heel * (1 - ease(0, 0.2, p)) + gait.push * ease(0.62, 1, p));
        const [rx, ry] = roll(f.pitch);
        f.ankle = [f.at[0] + dir * rx, f.at[1] + ry];
      }
    }
  };

  const hipAt = (s) => HIPS[s] + (s === 'N' ? 1 : -1) * HIPS.turn * clamp(dir * (feet.N.ankle[0] - feet.F.ankle[0]) / 120, -1, 1);
  /** 踩住的這隻腳，骨盆往下沉到底時還伸不伸得到 */
  const reaches = (s) => {
    const f = feet[s], x = CENTER + dir * (f.ankle[0] - body[0]) - hipAt(s), y = GROUND + f.ankle[1] - body[1] - HIP - SQUAT;
    return Math.hypot(x, y) < LEG - 1;
  };
  /** 兩隻腳都站好了 */
  const settled = () => ['N', 'F'].every((s) => !feet[s].air && Math.hypot(body[0] + dir * home(s) - feet[s].at[0], body[1] - feet[s].at[1]) < SETTLED);

  /** 側面腿的骨頭角度與骨盆高度。左右朝向由 rig 鏡射，這裡一律以朝右計算 */
  const legs = () => {
    const seen = ['N', 'F'].map((s) => ({ s, f: feet[s], x: CENTER + dir * (feet[s].ankle[0] - body[0]) - hipAt(s), y: GROUND + feet[s].ankle[1] - body[1] - HIP }));
    const bounce = pace * (gait.sink + gait.bob * Math.cos((phase - gait.duty / 2) * 2 * TAU));
    // 支撐腳伸不到地時，骨盆往下沉到伸得到為止
    const need = Math.max(...seen.filter(({ f }) => !f.air).map(({ x, y }) => y - Math.sqrt(Math.max(0, (LEG - 0.5) ** 2 - x * x))));
    const hy = Math.max(bounce, Math.min(SQUAT, need));
    const bones = {};
    for (const { s, f, x, y } of seen) {
      const sole = f.air ? { x, y: y - hy, pitch: f.pitch } : heelUp(x, y - hy, f.pitch), { thigh, knee } = plant(sole.x, sole.y, sole.pitch);
      f.raised = { x: dir * (sole.x - x), y: sole.y - y + hy, pitch: sole.pitch };
      bones[`sthigh_${s}`] = { r: thigh, ...(HIPS.turn ? { x: hipAt(s) - HIPS[s] } : {}) }; bones[`sshin_${s}`] = { r: knee }; bones[`sfoot_${s}`] = { r: ankleAt(sole.pitch, thigh + knee) };
    }
    return { bones, hy };
  };

  reset();
  return { reset, step, legs, settled, get phase() { return phase; }, get pace() { return pace; }, get feet() { return feet; } };
}
