// 手勢動作：每隻手的路徑用手腕位置一格一格指定，所以每個動作走自己的路線。
import { clamp, ease, span } from './clips.js';
import { armPath, bump, chain, curve, reach, windup } from './moves.js';

const TAU = Math.PI * 2;
/** 漫畫符號：彈出來、停住、縮回去。x、y 是離下巴的距離 */
const pop = (t, a, b, x, y, r = 0) => {
  const k = reach(t, a, b, 0.3, 0.2, 2.2);
  return { x, y, r: r + 0.06 * Math.sin((t - a) * 5), k: Math.max(0.01, k), a: k > 0.02 ? 1 : 0 };
};
/** 飄起來的 Z：越飄越大，頭尾淡出 */
const drift = (p, on) => ({ x: 205 + 80 * p + 10 * Math.sin(p * TAU), y: -165 - 185 * p, r: 0.14 * Math.sin(p * TAU), k: 0.55 + 0.75 * p, a: on * clamp(p / 0.15) * clamp((1 - p) / 0.25) });
/** 手臂沿關鍵格移動，from 到 to 之間換上 palm 這張手掌，頭尾由小變大接上垂手的拳頭 */
const arm = (limb, t, keys, palm, [from, to], options) => ({
  ...armPath(limb, t, keys, options), palm: t >= from && t < to ? palm : null, size: 0.74 + 0.26 * Math.min(ease(from, from + 0.12, t), 1 - ease(to - 0.12, to, t)),
});
/** 兩次離地：height 0～1、low 是起跳前與落地後的下蹲 */
const twoHops = (t, hops) => ({
  h: hops.reduce((n, [a, b]) => { const p = clamp((t - a) / (b - a)); return n + 4 * p * (1 - p); }, 0),
  low: Math.max(...hops.map(([a, b]) => Math.max(bump(t, a - 0.3, a + 0.06), bump(t, b - 0.05, b + 0.3)))),
});

export const gestures = {
  bow(t, dur, talk, limb) {
    // 先轉向側前方，上半身從腰往前倒，頭跟著低下去；屁股往後留住重心
    const face = curve([[0.1, 0], [0.5, 1], [2.45, 1], [2.9, 0]], t), down = (s) => curve([[0.4, 0], [1.0, 1], [1.8, 1], [2.45, 0]], s), d = down(t), head = down(t - 0.06);
    const keys = [[0.3], [0.8, 11, 48, 285, 6], [2.0, 11, 48, 285, 6], [2.5]], L = arm(limb, t, keys, null, [9, 9]);
    const R = arm(limb, t, keys.map(([at, up, ...rest]) => (up === undefined ? [at] : [at, 2, -8, ...rest.slice(1)])), null, [9, 9]);
    return [{ bow: d, turn: 0.42 * face, yaw: 0.47 * face, lean: 1.0 * d, pitch: 0.37 * head, headR: 0.22 * head, headX: -14 * head, headY: 8 * head, hipX: -58 * d, hipY: 6 * d, limbs: { L, R } },
      { smile: span(t, 0.6, 2.1, 0.16), grin: 0.3 + 0.6 * span(t, 2.1, 2.9, 0.2), blush: 0.6 }];
  },
  beckon(t, dur, talk, limb) {
    const CALLS = [0.8, 1.32, 1.84], pull = (s) => CALLS.reduce((n, a) => n + curve([[a, 0], [a + 0.2, 1], [a + 0.27, 1], [a + 0.5, 0]], s), 0), c = pull(t), on = span(t, 0.55, 2.5, 0.2), k = curve([[0.25, 0], [0.7, 1], [2.4, 1], [2.85, 0]], t);
    const keys = [[0.25], [0.46, 20, -34, 168, -90], [0.7, 32, 62, 22, -176], [2.4, 32, 62, 22, -176], [2.62, 20, -34, 168, -90], [2.85]];
    const R = arm(limb, t, keys, 'cover', [0.42, 2.66]);
    return [{ limbs: { R: { ...R, hand: R.hand + 0.04 * c, up: R.up - 0.05 * c } }, flap: 0.62 * pull(t - 0.02), hook: pull(t) > 0.8, lean: 0.05 * k + 0.02 * c, headR: 0.09 * k, headY: 6 * c, pitch: 0.07 * c, hipX: -8 * k, hipY: 4 * c, yaw: 0.10 * k, armL: 0.06 * k },
      { smile: span(t, 1.75, 2.55, 0.16), mouth: 0.75 * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.3 * on }];
  },
  ask(t, dur, talk, limb) {
    const tilt = (s) => reach(s, 0.35, 3.1, 0.45, 0.5, 1.0), k = tilt(t), w = windup(t, 0.35), late = tilt(t - 0.08), hum = span(t, 0.9, 2.8, 0.25), rub = Math.sin((t - 1.0) * TAU * 3) * (span(t, 1.0, 1.7, 0.12) + span(t, 2.05, 2.6, 0.12));
    const keys = [[0.3], [0.46, 14, 122, 196, 60], [0.68, 34, 158, 0, 158], [0.94, 116, 62, -188, 222], [2.75, 116, 62, -188, 222], [2.98, 34, 158, 0, 158], [3.2, 14, 122, 196, 60], [3.4]];
    const R = arm(limb, t, keys, 'cover', [0.5, 3.18], { outward: true });
    return [{ limbs: { R: { ...R, hand: R.hand + 0.16 * rub, bend: R.bend + 0.03 * rub } }, headR: -0.33 * k + 0.05 * w, headX: -20 * k, yaw: -0.05 * k, hipX: 12 * late, twist: -0.03 * late, lean: -0.02 * late, armL: 0.06 * late, signs: { ask: pop(t, 0.8, 2.95, -262, -285, -0.2) } },
      { brow: 0.8 * k, look: [0.7 * hum, -1.6 * hum], grin: -0.1, wow: 0.22 * hum, mouth: 0.22 * hum }];
  },
  gasp(t, dur, talk, limb) {
    const back = (s) => reach(s, 0.3, 2.6, 0.16, 0.5, 2.0), k = back(t), late = back(t - 0.05), hop = bump(t, 0.3, 0.58), shake = Math.sin(t * TAU * 5) * span(t, 0.6, 1.5, 0.25);
    const keys = [[0.28], [0.35, 16, -34, 178, -100], [0.45, 30, -20, 70, -172], [0.6, 26, -8, 84, -168], [2.15, 26, -8, 84, -168], [2.4, 16, -34, 178, -100], [2.62]], hands = arm(limb, t, keys, 'think', [0.33, 2.44]);
    const curled = { ...hands, slide: [-6 * k, -20 * k] };
    return [{ limbs: { L: curled, R: curled }, away: 0.09 * k, rootY: -46 * hop, air: 0.4 * hop, squash: -0.04 * hop + 0.02 * late, crouch: 0.35 * late, hipY: 14 * late, hipX: -20 * k + 2 * shake, lean: -0.10 * k, headX: -12 * late + 1.5 * shake, headY: 10 * late, pitch: -0.12 * k, headR: -0.05 * late, signs: { gasp: pop(t, 0.36, 2.4, 236, -270, 0.12) } },
      { wow: span(t, 0.28, 2.5, 0.08), mouth: 0.6 * span(t, 0.28, 2.45, 0.08), brow: span(t, 0.28, 2.5, 0.08), grin: 0.2, stare: span(t, 0.2, 2.5, 0.08) }];
  },
  cheer(t, dur, talk, limb) {
    // 蹲下時右拳收到胸前，跳起來時往上揮；左拳收在肩旁
    const HOPS = [[0.62, 1.1], [1.42, 1.9]], { h, low } = twoHops(t, HOPS), on = span(t, 0.45, 2.7, 0.16);
    const keys = [[0.2], [0.36, 16, 122, 200, 70], [0.54, 30, 118, 4, 168], [0.78, 156, 104, -264, 172], [1.08, 152, 112, -260, 168], [1.34, 34, 122, 4, 184], [1.58, 156, 104, -264, 180], [2.3, 153, 110, -262, 169], [2.5, 34, 160, 10, 150], [2.62, 22, 176, 120, 104], [2.74, 14, 122, 196, 60], [2.92]];
    const R = arm(limb, t, keys, 'pump', [0.36, 2.74], { outward: true });
    const L = arm(limb, t, [[0.2], [0.36, 14, 116, 200, 70], [0.54, 22, 106, 16, 170], [2.3, 22, 106, 16, 170], [2.6, 14, 116, 200, 70], [2.85]], 'pump', [0.36, 2.68], { outward: true });
    return [{ limbs: { L: { ...L, up: L.up + 0.12 * h }, R }, rootY: -140 * h, air: h, crouch: low, hipY: 34 * low, squash: 0.06 * low - 0.045 * h, spread: 0.22 * h, headY: 8 * low, pitch: 0.10 * low - 0.10 * h, lean: -0.03 * h, headR: 0.05 * on, hipX: -6 * on },
      { smile: on, mouth: 0.95 * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.4 * on }];
  },
  thumbs(t, dur, talk, limb) {
    const k = reach(t, 0.34, 2.75, 0.36, 0.42, 1.6), w = windup(t, 0.34), beat = bump(t, 1.3, 1.65) + bump(t, 1.7, 2.05);
    const keys = [[0.3], [0.46, 12, 122, 196, 60], [0.68, 22, 160, 40, 138], [0.84, 20, 154, 54, 134], [2.35, 20, 154, 54, 134], [2.58, 12, 122, 196, 60], [2.78]], hands = arm(limb, t, keys, 'thumb', [0.46, 2.58], { outward: true });
    const out = { ...hands, up: hands.up + 0.07 * beat };
    return [{ limbs: { L: out, R: out }, hipY: 9 * w + 6 * beat, squash: 0.024 * w + 0.01 * beat, headY: 5 * beat, headR: 0.05 * Math.sin((t - 0.4) * TAU / 2.4) * k, pitch: -0.03 * k },
      { smile: span(t, 0.7, 2.5, 0.14), grin: 0.2 + 0.8 * span(t, 0.5, 2.6, 0.18), mouth: 0.75 * span(t, 0.55, 2.55, 0.16), brow: 0.6 * k, blush: 0.55 + 0.4 * k }];
  },
  ok(t, dur, talk, limb) {
    const k = reach(t, 0.34, 2.8, 0.36, 0.42, 1.2), w = windup(t, 0.34), beat = bump(t, 1.2, 1.6);
    const keys = [[0.3], [0.46, 18, 132, 190, 60], [0.7, 52, 168, -14, 164], [0.86, 48, 160, -2, 166], [2.3, 48, 160, -2, 166], [2.56, 18, 132, 190, 60], [2.78]], R = arm(limb, t, keys, 'ok', [0.46, 2.58], { outward: true });
    return [{ limbs: { R: { ...R, up: R.up + 0.05 * beat } }, hipX: 12 * k - 8 * w, lean: 0.035 * k - 0.025 * w, hipY: 8 * w, squash: 0.018 * w, headR: 0.075 * k - 0.03 * w, headX: 3 * k, headY: 4 * beat, yaw: 0.10 * k, armL: 0.10 * k, foreL: 0.12 * k },
      { wink: span(t, 1.05, 1.95, 0.1), grin: 0.2 + 0.8 * span(t, 0.5, 2.6, 0.18), mouth: 0.6 * span(t, 0.55, 2.55, 0.16), brow: 0.6 * k, blush: 0.55 + 0.3 * k, look: [0.25 * k, 0] }];
  },
  shy(t, dur, talk, limb) {
    // 兩手從身側往內收，貼著胸口往上到臉
    const keys = [[0.35], [0.53, 12, -40, 188, -78], [0.74, 26, -30, 66, -142], [0.98, 58, -4, -62, -156], [3.05, 58, -4, -62, -156], [3.28, 26, -30, 66, -142], [3.5, 12, -40, 188, -78], [3.7]], hands = arm(limb, t, keys, 'cover', [0.52, 3.52]);
    const k = curve([[0.35, 0], [0.98, 1], [3.05, 1], [3.7, 0]], t), sway = Math.sin((t - 0.9) * TAU * 0.95) * span(t, 0.95, 3.1, 0.4);
    return [{ limbs: { L: hands, R: hands }, headR: 0.05 * k + 0.06 * sway, headX: 5 * sway, pitch: 0.14 * k, headY: 9 * k, hipX: 12 * sway, twist: 0.04 * sway, hipY: 7 * k, squash: 0.014 * k + 0.004 * sway },
      { smile: span(t, 0.72, 3.3, 0.2), mouth: 0, grin: 0.6 * k + 0.2, blush: 0.55 + 0.6 * span(t, 0.2, 3.8, 0.3), brow: -0.3 * k }];
  },
  stretch(t, dur, talk, limb) {
    // 手先收到肩膀旁，掌心翻上去往上推直；放下時整個人鬆掉
    const keys = [[0.3], [0.52, 14, 122, 196, 60], [0.7, 26, 186, 100, 112], [0.9, 48, 146, -30, 160], [1.45, 152, 138, -252, 92], [2.85, 154, 130, -256, 88], [3.1, 56, 156, -40, 160], [3.28, 26, 186, 100, 112], [3.44, 14, 122, 196, 60], [3.64]], hands = arm(limb, t, keys, 'clap', [0.6, 3.36], { outward: true });
    const pull = curve([[0.9, 0], [1.6, 1], [2.8, 1], [3.15, 0]], t), sway = Math.sin((t - 1.4) * TAU / 1.5) * span(t, 1.4, 2.85, 0.3), sigh = bump(t, 3.05, 4.1), w = bump(t, 0.2, 0.9);
    return [{ limbs: { L: hands, R: hands }, toe: pull, squash: -0.05 * pull + 0.012 * w + 0.03 * sigh, hipX: 8 * sway, twist: 0.04 * sway, headR: 0.05 * sway, pitch: -0.16 * pull + 0.09 * sigh, headY: 2 * pull + 9 * sigh, hipY: 8 * w + 12 * sigh },
      { doze: span(t, 0.8, 3.3, 0.2), wow: 0.7 * pull, mouth: 0.95 * pull, wide: 1 + 1.9 * pull, brow: 0.5 * pull, grin: 0.2 + 0.7 * span(t, 3.2, 4, 0.2) }];
  },
  up(t) {
    const out = chain((s) => reach(s, 0.38, 3.2, 0.38, 0.45), t), w = windup(t, 0.38), k = out[1], jab = (s) => bump(s, 1.0, 1.4) + bump(s, 1.5, 1.9), j = jab(t);
    return [{ poses: { R: [['above', out]] }, wagR: { up: 0.07 * j, bend: -0.05 * j, hand: 0.03 * jab(t - 0.03) }, hipX: -10 * k + 7 * w, hipY: 7 * w - 4 * j, lean: -0.03 * k, headR: 0.06 * k, pitch: -0.10 * k, yaw: 0.16 * k, squash: 0.014 * w - 0.012 * j, armL: 0.10 * k, foreL: 0.12 * k },
      { look: [0.9 * span(t, 0.3, 2.0, 0.14), -2.2 * span(t, 0.3, 2.0, 0.14)], mouth: 0.6 * span(t, 0.6, 3.0, 0.18), grin: 0.3 + 0.6 * k, brow: 0.7 * k, blush: 0.55 + 0.2 * k }];
  },
  down(t) {
    const out = chain((s) => reach(s, 0.38, 3.2, 0.38, 0.45), t), w = windup(t, 0.38), k = out[1], jab = (s) => bump(s, 1.0, 1.4) + bump(s, 1.5, 1.9), j = jab(t);
    return [{ poses: { R: [['below', out]] }, wagR: { up: -0.10 * j, bend: 0.06 * j, hand: 0.03 * jab(t - 0.03) }, hipX: 10 * k - 7 * w, hipY: 5 * w + 6 * j, lean: 0.04 * k, headR: 0.06 * k, pitch: 0.12 * k + 0.04 * j, headY: 6 * k + 3 * j, yaw: 0.14 * k, armL: 0.08 * k, foreL: 0.10 * k },
      { look: [0.7 * span(t, 0.3, 2.0, 0.14), 1.6 * span(t, 0.3, 2.0, 0.14)], mouth: 0.6 * span(t, 0.6, 3.0, 0.18), grin: 0.3 + 0.6 * k, brow: 0.4 * k, blush: 0.55 + 0.2 * k }];
  },
  doze(t) {
    // 頭慢慢往下掉，掉到底驚一下抬回來
    const CYCLE = 1.8, on = span(t, 0.1, 3.75, 0.25), nap = (s) => { const p = clamp((s - 0.15) / CYCLE, 0, 2) % 1; return ease(0, 0.72, p) * (1 - ease(0.76, 0.94, p)); }, d = nap(t), late = nap(t - 0.1);
    const float = (i) => drift(((t - 0.4) / 1.6 + i / 3 + 1) % 1, span(t, 0.4, 3.75, 0.3));
    return [{ pitch: 0.24 * d, headY: 15 * d, headR: 0.11 * d + 0.03 * on, headX: 5 * d, hipX: 6 * late, hipY: 6 * late, lean: 0.018 * late, squash: 0.012 * late, armL: 0.02 * late, armR: -0.02 * late, signs: { zzz: float(0), zzz2: float(1), zzz3: float(2) } },
      { doze: on, wow: 0.18 * d, mouth: 0.16 * on, grin: 0.1, blush: 0.6 }];
  },
};
