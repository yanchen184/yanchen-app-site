// 每個動作在 t 秒的姿勢與表情。全部頭尾接得起來，可以循環。
// 節奏：先往反方向蓄力 → 出手快、收尾過頭一點再停住；重心先走，肩、肘、手依序慢半拍。
import { WALK_CYCLE, breathAt, clamp, ease, hopAt, span } from './clips.js';

const TAU = Math.PI * 2;
const bump = (t, a, b) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) ** 2 : 0);
/** 出去時過頭一點再收回，回來時平順 */
const reach = (t, a, b, go = 0.42, back = 0.45, over = 0.9) => {
  const p = clamp((t - a) / go), q = p * p * (3 - 2 * p) * 0.35 + p * 0.65, s = q - 1;
  return t < b - back ? (p >= 1 ? 1 : 1 + s * s * ((over + 1) * s + over)) : 1 - ease(b - back, b, t);
};
/** 出手前的反向蓄力 */
const windup = (t, a) => bump(t, a - 0.22, a + 0.1);

export const ACTS = {
  idle: { name: '待機呼吸', dur: 4 },
  wave: { name: '揮手', dur: 3 },
  walk: { name: '走路', dur: 4 },
  point: { name: '指向旁邊', dur: 5, words: [[0.85, 2.3], [2.65, 4.3]] },
  jump: { name: '開心跳', dur: 3 },
  nod: { name: '點頭', dur: 2 },
  shake: { name: '搖頭', dur: 2.4 },
  think: { name: '思考', dur: 5 },
  clap: { name: '拍手', dur: 3 },
  thumb: { name: '比讚', dur: 3 },
  bow: { name: '鞠躬', dur: 3 },
  beckon: { name: '招手叫人', dur: 3 },
  up: { name: '指向上方', dur: 3.5 },
  down: { name: '指向下方', dur: 3.5 },
  ask: { name: '歪頭疑問', dur: 3.5 },
  gasp: { name: '驚訝', dur: 3 },
  cheer: { name: '握拳慶祝', dur: 3 },
  thumbs: { name: '雙手比讚', dur: 3 },
  ok: { name: '比 OK', dur: 3 },
  shy: { name: '害羞捂臉', dur: 4 },
  stretch: { name: '伸懶腰', dur: 4 },
  doze: { name: '打瞌睡', dur: 4 },
};

const REST = { hipX: 0, hipY: 0, rootY: 0, lean: 0, twist: 0, turn: 0, headR: 0, headX: 0, headY: 0, yaw: 0, pitch: 0, squash: 0, air: 0, crouch: 0, spread: 0, armL: 0, armR: 0, foreL: 0, foreR: 0, handL: 0, handR: 0, bow: 0, away: 0, flap: 0, open: { L: 0, R: 0 } };
const FACE = { smile: 0, mouth: 0, grin: 0.2, wow: 0, brow: 0, blush: 0.55, wide: 1, wink: 0, doze: 0, look: [0, 0] };

/** 手臂類的動作：上臂、前臂、手掌各慢一點，畫出來的路徑才是弧線 */
const chain = (f, t, lag = 0.05) => [f(t), f(t - lag), f(t - lag * 2)];

const both = (name, k) => ({ L: [[name, k]], R: [[name, k]] });
/** 漫畫符號：彈出來、停住、縮回去。x、y 是離下巴的距離 */
const pop = (t, a, b, x, y, r = 0) => {
  const k = reach(t, a, b, 0.3, 0.2, 2.2);
  return { x, y, r: r + 0.06 * Math.sin((t - a) * 5), k: Math.max(0.01, k), a: k > 0.02 ? 1 : 0 };
};
/** 飄起來的 Z：越飄越大，頭尾淡出 */
const drift = (p, on) => ({ x: 205 + 80 * p + 10 * Math.sin(p * TAU), y: -165 - 185 * p, r: 0.14 * Math.sin(p * TAU), k: 0.55 + 0.75 * p, a: on * clamp(p / 0.15) * clamp((1 - p) / 0.25) });

const acts = {
  idle(t, dur) {
    // 重心慢慢換到一腳、停一下再換回來；頭往反方向補
    const w = ease(0.3, 1.3, t) * (1 - ease(2.3, 3.5, t)), look = span(t, 1.25, 2.75, 0.22);
    return [{ hipX: 15 * w - 4, twist: 0.022 * w, headR: -0.03 * w + 0.01, headX: -3 * w, yaw: 0.17 * look, armL: 0.02 * w, armR: 0.02 * w },
      { look: [0.8 * span(t, 1.15, 2.7, 0.12), 0], brow: 0.15 * look }];
  },
  wave(t) {
    const up = chain((s) => reach(s, 0.26, 2.82, 0.36, 0.42), t), on = span(t, 0.6, 2.42, 0.2), beat = (s) => Math.sin((s - 0.6) * TAU * 1.65) * span(s, 0.6, 2.45, 0.2), w = windup(t, 0.26);
    return [{ lift: { L: [0, 0, 0], R: up }, beat: chain(beat, t, 0.045), hipX: -13 * up[1] + 7 * w, lean: -0.055 * up[1] + 0.02 * w, twist: 0.02 * up[1], headR: 0.085 * up[1] - 0.03 * w + 0.018 * beat(t - 0.1), hipY: 7 * w, squash: 0.012 * w, armL: 0.09 * up[1], foreL: 0.10 * up[1], yaw: 0.08 * up[1] },
      { smile: span(t, 0.62, 2.4, 0.16), mouth: 0.75 * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.35 * on }];
  },
  point(t, dur, talk) {
    const out = chain((s) => reach(s, 0.42, 4.72, 0.4, 0.45), t), w = windup(t, 0.42), hand = chain((s) => reach(s, 2.35, 4.15, 0.36, 0.42), t, 0.06), hit = talk.stress;
    return [{ point: out, nod: [hit * 0.5, hit, hit], hipX: 12 * out[1] - 8 * w, lean: 0.045 * out[1] - 0.025 * w, twist: -0.02 * out[1], hipY: 6 * w, headR: 0.03 * out[1] - 0.03 * w + 0.03 * hit, pitch: 0.05 * hit, headY: 3 * hit,
      yaw: 0.08 * out[1] + 0.2 * (span(t, 0.36, 1.6, 0.2) + span(t, 2.9, 3.5, 0.2)) - 0.12 * hand[1], armL: 0.36 * hand[0], foreL: 0.55 * hand[1] + 0.12 * hit * hand[1], handL: 0.25 * hand[2], open: { L: hand[1] > 0.3 ? 1 : 0, R: 0 } },
    { mouth: talk.open, wide: talk.wide, grin: 0.45, brow: 0.2 + 0.6 * hit, look: [0.95 * (span(t, 0.28, 1.55, 0.12) + span(t, 2.8, 3.45, 0.12)) - 0.3 * hand[0], 0] }];
  },
  walk(t) {
    const p = t / WALK_CYCLE, c = Math.cos(p * TAU), late = Math.cos((p - 0.09) * TAU), hand = Math.cos((p - 0.17) * TAU);
    // c 為 1 時近側腳在前：近側手往後、遠側手往前，肩膀跟骨盆反方向轉
    return [{ lean: 0.045 + 0.014 * Math.cos(p * 2 * TAU), twist: -0.03 * c, turn: 0.15 * late, yaw: 0.40 + 0.03 * c, headR: -0.02 + 0.026 * Math.cos((p - 0.08) * 2 * TAU), headX: 2 * Math.sin(p * 2 * TAU),
      armL: -0.16 + 0.52 * c, foreL: 0.30 - 0.32 * late, handL: 0.12 * hand, armR: 0.20 - 0.50 * c, foreR: -0.48 - 0.32 * late, handR: -0.12 * hand },
    { grin: 0.5, look: [0.3, 0] }];
  },
  jump(t) {
    const h = hopAt(t), late = hopAt(t - 0.05), hand = hopAt(t - 0.09), wow = span(t, 0.14, 0.74, 0.1), fun = span(t, 0.74, 2.88, 0.14), back = Math.max(h.crouch * 0.7, h.air);
    return [{ rootY: -185 * h.height, air: h.air, crouch: h.crouch, squash: 0.06 * h.crouch - 0.045 * h.air, hipY: 36 * h.crouch, spread: 0.30 * h.air, lift: { L: [h.air, late.air, hand.air], R: [h.air, late.air, hand.air] }, beat: [0.25 * h.air, 0.25 * late.air, 0.5 * hand.air],
      armL: 0.42 * back, armR: -0.42 * back, foreL: -0.15 * h.crouch, foreR: 0.15 * h.crouch, headY: 9 * late.crouch - 1 * h.air, pitch: 0.12 * h.crouch - 0.03 * h.air, headR: 0.02 * Math.sin(t * TAU), open: { L: 1, R: 1 } },
    { wow, smile: fun, mouth: Math.max(0.45 * wow, 0.9 * fun), grin: 0.25 + 0.75 * fun, brow: wow + 0.5 * fun, blush: 0.55 + 0.4 * fun }];
  },
  nod(t) {
    const pre = bump(t, 0.1, 0.42), down = (s) => bump(s, 0.3, 0.82) + 0.72 * bump(s, 0.86, 1.34) + 0.25 * bump(s, 1.36, 1.72), d = down(t);
    return [{ pitch: 0.20 * d - 0.06 * pre, headY: 12 * d - 2 * pre, lean: 0.006 * d, hipY: 5 * down(t - 0.06), squash: 0.012 * down(t - 0.06), twist: 0 }, { grin: 0.2 + 0.6 * span(t, 0.4, 1.8, 0.2), brow: 0.5 * pre - 0.1 * d, smile: 0, look: [0, 0.7 * d] }];
  },
  shake(t) {
    const env = span(t, 0.22, 2.1, 0.3), s = (x) => Math.sin((x - 0.22) * TAU * 1.6) * env * (1 - 0.35 * ease(0.8, 2.1, x)), v = s(t);
    return [{ yaw: 0.50 * v, headR: 0.035 * s(t - 0.05), headX: 5 * v, twist: -0.018 * s(t - 0.08), hipX: -4 * s(t - 0.1), pitch: 0.05 * env, armL: 0.02 * s(t - 0.12), armR: 0.02 * s(t - 0.12) }, { grin: -0.2 + 0.4 * (1 - env), brow: -0.7 * env, look: [0.6 * s(t + 0.06), 0] }];
  },
  think(t) {
    const up = chain((s) => reach(s, 0.35, 4.72, 0.42, 0.45, 0.7), t), w = windup(t, 0.35), idea = span(t, 3.55, 4.7, 0.16), hum = span(t, 0.8, 3.6, 0.35), tap = [1.5, 1.8, 2.75, 3.05].reduce((a, k) => a + bump(t, k, k + 0.24), 0);
    return [{ think: up, hold: up, tap, hipX: 13 * hum - 4 * w, twist: 0.025 * hum, lean: 0.02 * hum, headR: 0.10 * hum - 0.06 * idea, headX: 8 * hum, headY: -3 * bump(t, 3.5, 3.95), pitch: -0.09 * hum, yaw: 0.16 * hum - 0.04 * idea, squash: 0.02 * bump(t, 3.38, 3.62) - 0.02 * bump(t, 3.6, 3.95), armL: 0.05 * hum },
      { look: [-0.9 * span(t, 0.9, 2.15, 0.14) + 0.9 * span(t, 2.2, 3.4, 0.14), -2.4 * hum], brow: -0.35 * hum + 1.0 * idea, wow: 0.35 * bump(t, 3.5, 4), grin: 0.05 + 0.9 * idea, mouth: 0.55 * idea, blush: 0.55 + 0.2 * idea }];
  },
  clap(t) {
    const up = chain((s) => reach(s, 0.24, 2.85, 0.42, 0.45, 0.5), t), on = span(t, 0.62, 2.5, 0.18), RATE = 3.6, hit = (s) => { const q = (((s - 0.62) * RATE) % 1 + 1) % 1; return q < 0.35 ? 1 - ease(0, 0.35, q) : ease(0.55, 1, q); }, shut = 1 - on * (1 - hit(t)), kick = on * hit(t - 0.03);
    return [{ clap: up, shut: [shut, 1 - on * (1 - hit(t - 0.02)), 1 - on * (1 - hit(t - 0.045))], hipY: 5 * kick * on, squash: 0.014 * kick * on, headR: 0.045 * Math.sin((t - 0.6) * TAU * RATE / 4) * on, hipX: 8 * Math.sin((t - 0.6) * TAU * RATE / 4) * on, twist: -0.012 * Math.sin((t - 0.6) * TAU * RATE / 4) * on, headY: 4 * kick * on },
      { smile: span(t, 0.56, 2.55, 0.16), mouth: 0.8 * on, grin: 0.25 + 0.75 * on, brow: 0.5 * on, blush: 0.55 + 0.4 * on }];
  },
  thumb(t) {
    const out = chain((s) => reach(s, 0.36, 2.8, 0.34, 0.42, 1.6), t), w = windup(t, 0.36), k = out[1], punch = bump(t, 0.62, 0.95);
    return [{ thumb: out, hipX: 13 * k - 9 * w, lean: 0.04 * k - 0.03 * w, twist: -0.015 * k, hipY: 8 * w, squash: 0.02 * w - 0.012 * punch, headR: 0.075 * k - 0.04 * w, headX: 3 * k, yaw: 0.10 * k, armL: 0.10 * k, foreL: 0.12 * k },
      { wink: span(t, 0.78, 1.75, 0.1), grin: 0.2 + 0.8 * span(t, 0.5, 2.6, 0.18), mouth: 0.6 * span(t, 0.55, 2.55, 0.16), brow: 0.6 * k, blush: 0.55 + 0.3 * k, look: [0.25 * k, 0] }];
  },
  bow(t) {
    const down = (s) => reach(s, 0.42, 2.0, 0.5, 0.6, 0.25), d = down(t), w = windup(t, 0.42), arm = down(t - 0.07);
    return [{ bow: d, pitch: 0.34 * d - 0.07 * w, headY: 8 * d - 3 * w, hipY: 28 * d, armL: -0.10 * arm, armR: 0.10 * arm, foreL: 0.30 * arm, foreR: 0.30 * arm, squash: 0.01 * d },
      { doze: span(t, 0.55, 2.0, 0.14), grin: 0.3 + 0.6 * span(t, 2.0, 2.8, 0.2), blush: 0.6, look: [0, 0.8 * d] }];
  },
  beckon(t) {
    const up = chain((s) => reach(s, 0.26, 2.78, 0.36, 0.42), t), on = span(t, 0.6, 2.4, 0.2), w = windup(t, 0.26);
    const call = (s) => (0.5 - 0.5 * Math.cos((s - 0.62) * TAU * 1.7)) * (s > 0.62 && s < 2.385 ? 1 : 0), c = call(t);
    return [{ arms: { R: [['beckon', up]] }, wagR: { up: 0.02 * c, bend: 0.26 * c, hand: 0.34 * call(t - 0.04) }, flap: 0.6 * call(t - 0.03), hipX: -10 * up[1] + 6 * w, lean: 0.04 * up[1], headR: 0.07 * up[1] + 0.03 * c, headY: 4 * c, yaw: 0.10 * up[1], hipY: 6 * w, armL: 0.08 * up[1], foreL: 0.10 * up[1] },
      { smile: span(t, 1.5, 2.45, 0.16), mouth: 0.7 * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.3 * on }];
  },
  up(t) {
    const out = chain((s) => reach(s, 0.38, 3.2, 0.38, 0.45), t), w = windup(t, 0.38), k = out[1], jab = (s) => bump(s, 1.0, 1.4) + bump(s, 1.5, 1.9), j = jab(t);
    return [{ arms: { R: [['above', out]] }, wagR: { up: 0.07 * j, bend: -0.05 * j, hand: 0.03 * jab(t - 0.03) }, hipX: -10 * k + 7 * w, hipY: 7 * w - 4 * j, lean: -0.03 * k, headR: 0.06 * k, pitch: -0.10 * k, yaw: 0.16 * k, squash: 0.014 * w - 0.012 * j, armL: 0.10 * k, foreL: 0.12 * k },
      { look: [0.9 * span(t, 0.3, 2.0, 0.14), -2.2 * span(t, 0.3, 2.0, 0.14)], mouth: 0.6 * span(t, 0.6, 3.0, 0.18), grin: 0.3 + 0.6 * k, brow: 0.7 * k, blush: 0.55 + 0.2 * k }];
  },
  down(t) {
    const out = chain((s) => reach(s, 0.38, 3.2, 0.38, 0.45), t), w = windup(t, 0.38), k = out[1], jab = (s) => bump(s, 1.0, 1.4) + bump(s, 1.5, 1.9), j = jab(t);
    return [{ arms: { R: [['below', out]] }, wagR: { up: -0.10 * j, bend: 0.06 * j, hand: 0.03 * jab(t - 0.03) }, hipX: 10 * k - 7 * w, hipY: 5 * w + 6 * j, lean: 0.04 * k, headR: 0.06 * k, pitch: 0.12 * k + 0.04 * j, headY: 6 * k + 3 * j, yaw: 0.14 * k, armL: 0.08 * k, foreL: 0.10 * k },
      { look: [0.7 * span(t, 0.3, 2.0, 0.14), 1.6 * span(t, 0.3, 2.0, 0.14)], mouth: 0.6 * span(t, 0.6, 3.0, 0.18), grin: 0.3 + 0.6 * k, brow: 0.4 * k, blush: 0.55 + 0.2 * k }];
  },
  ask(t) {
    const tilt = (s) => reach(s, 0.35, 3.1, 0.42, 0.45, 1.3), k = tilt(t), w = windup(t, 0.35), late = tilt(t - 0.08), hum = span(t, 0.8, 3.0, 0.3);
    return [{ headR: 0.19 * k - 0.04 * w + 0.015 * Math.sin((t - 0.8) * TAU * 0.9) * hum, headX: 13 * k, yaw: 0.06 * k, hipX: -9 * late, twist: 0.02 * late, lean: -0.012 * late, armL: 0.05 * late, armR: -0.04 * late, signs: { ask: pop(t, 0.62, 3.02, 236, -290, 0.16) } },
      { brow: 0.75 * k, look: [0.5 * hum, -1.2 * hum], grin: -0.1, wow: 0.22 * hum, mouth: 0.22 * hum }];
  },
  gasp(t) {
    const back = (s) => reach(s, 0.3, 2.5, 0.2, 0.5, 2.4), k = chain(back, t, 0.03), hop = bump(t, 0.3, 0.62), w = windup(t, 0.3), shake = Math.sin(t * TAU * 7) * span(t, 0.55, 1.2, 0.2);
    return [{ arms: both('guard', k), away: 0.05 * k[1], rootY: -34 * hop, air: 0.25 * hop, squash: 0.02 * w - 0.03 * hop + 0.022 * k[1], hipY: 8 * w + 7 * k[1], hipX: -14 * k[1] + 1.5 * shake, lean: -0.05 * k[1], headX: -9 * k[1], headY: -5 * hop, pitch: -0.10 * k[1], headR: -0.04 * k[1], signs: { gasp: pop(t, 0.36, 2.3, 236, -262, 0.12) } },
      { wow: span(t, 0.3, 2.45, 0.1), mouth: 0.5 * span(t, 0.3, 2.4, 0.1), brow: span(t, 0.3, 2.5, 0.12), grin: 0.2 }];
  },
  cheer(t) {
    // 舉拳之後跳兩下，每一下都先蹲
    const HOPS = [[0.72, 1.22], [1.42, 1.92]], fly = (s) => HOPS.reduce((n, [a, b]) => { const p = clamp((s - a) / (b - a)); return n + 4 * p * (1 - p); }, 0), h = fly(t);
    const low = bump(t, 0.46, 0.80) + bump(t, 1.16, 1.50) + 0.8 * bump(t, 1.86, 2.2), up = chain((s) => reach(s, 0.3, 2.75, 0.34, 0.45, 1.2), t), on = span(t, 0.5, 2.7, 0.16), pump = fly(t - 0.04) - 0.8 * low;
    return [{ arms: both('pump', up), wagL: { up: 0.14 * pump, bend: -0.10 * pump, hand: 0 }, wagR: { up: 0.14 * pump, bend: -0.10 * pump, hand: 0 }, rootY: -95 * h, air: 0.7 * h, crouch: 0.75 * low, hipY: 26 * low, squash: 0.045 * low - 0.03 * h, spread: 0.10 * h, headY: 6 * low, pitch: 0.06 * low - 0.05 * h, headR: 0.03 * Math.sin((t - 0.72) * TAU / 1.4) * on },
      { smile: on, mouth: 0.9 * on, grin: 0.25 + 0.75 * on, brow: 0.6 * on, blush: 0.55 + 0.4 * on }];
  },
  thumbs(t) {
    const out = chain((s) => reach(s, 0.36, 2.8, 0.34, 0.42, 1.6), t), w = windup(t, 0.36), k = out[1], punch = bump(t, 0.62, 0.95), beat = bump(t, 1.35, 1.75);
    return [{ arms: both('thumb', out), wagL: { up: 0.07 * beat, bend: 0.05 * beat, hand: 0 }, wagR: { up: 0.07 * beat, bend: 0.05 * beat, hand: 0 }, hipY: 9 * w + 5 * beat, squash: 0.024 * w - 0.014 * punch + 0.01 * beat, headY: 4 * beat, headR: 0.05 * Math.sin((t - 0.4) * TAU / 2.4) * k, pitch: -0.03 * k },
      { smile: span(t, 0.7, 2.5, 0.14), grin: 0.2 + 0.8 * span(t, 0.5, 2.6, 0.18), mouth: 0.75 * span(t, 0.55, 2.55, 0.16), brow: 0.6 * k, blush: 0.55 + 0.4 * k }];
  },
  ok(t) {
    const out = chain((s) => reach(s, 0.36, 2.8, 0.34, 0.42, 1.4), t), w = windup(t, 0.36), k = out[1], beat = bump(t, 1.2, 1.6);
    return [{ arms: { R: [['ok', out]] }, wagR: { up: 0.04 * beat, bend: 0.05 * beat, hand: -0.06 * beat }, hipX: 12 * k - 8 * w, lean: 0.035 * k - 0.025 * w, hipY: 8 * w, squash: 0.018 * w, headR: 0.075 * k - 0.03 * w, headX: 3 * k, headY: 4 * beat, yaw: 0.10 * k, armL: 0.10 * k, foreL: 0.12 * k },
      { wink: span(t, 1.05, 1.95, 0.1), grin: 0.2 + 0.8 * span(t, 0.5, 2.6, 0.18), mouth: 0.6 * span(t, 0.55, 2.55, 0.16), brow: 0.6 * k, blush: 0.55 + 0.3 * k, look: [0.25 * k, 0] }];
  },
  shy(t) {
    const up = chain((s) => reach(s, 0.4, 3.55, 0.45, 0.5, 0.4), t), k = up[1], sway = Math.sin((t - 0.8) * TAU * 0.9) * span(t, 0.8, 3.3, 0.4);
    return [{ arms: both('cover', up), headR: 0.05 * k + 0.05 * sway, headX: 4 * sway, pitch: 0.14 * k, headY: 9 * k, hipX: 9 * sway, twist: 0.03 * sway, hipY: 7 * k, squash: 0.014 * k + 0.004 * sway },
      { smile: span(t, 0.62, 3.4, 0.2), mouth: 0, grin: 0.6 * k + 0.2, blush: 0.55 + 0.6 * span(t, 0.2, 3.8, 0.3), brow: -0.3 * k }];
  },
  stretch(t) {
    const up = chain((s) => reach(s, 0.4, 3.0, 0.7, 0.55, 0.3), t, 0.07), k = up[1], pull = span(t, 1.1, 2.9, 0.5), w = windup(t, 0.4), sway = Math.sin((t - 1.1) * TAU / 1.8) * pull, sigh = bump(t, 3.0, 3.7);
    return [{ arms: both('stretch', up), wagL: { up: 0.10 * pull - 0.05 * sway, bend: 0, hand: 0 }, wagR: { up: 0.10 * pull + 0.05 * sway, bend: 0, hand: 0 }, squash: -0.035 * pull + 0.02 * w + 0.022 * sigh, hipX: 7 * sway, twist: 0.035 * sway, headR: 0.04 * sway, pitch: -0.12 * k + 0.05 * sigh, headY: -4 * pull + 5 * sigh, hipY: 7 * w + 6 * sigh },
      { doze: span(t, 0.6, 3.0, 0.2), wow: 0.75 * pull, mouth: 0.8 * pull, brow: 0.5 * pull, grin: 0.2 + 0.7 * span(t, 3.0, 3.8, 0.2), smile: 0 }];
  },
  doze(t) {
    // 頭慢慢往下掉，掉到底驚一下抬回來
    const CYCLE = 1.8, on = span(t, 0.1, 3.75, 0.25), nap = (s) => { const p = clamp((s - 0.15) / CYCLE, 0, 2) % 1; return ease(0, 0.72, p) * (1 - ease(0.76, 0.94, p)); }, d = nap(t), late = nap(t - 0.1);
    const float = (i) => drift(((t - 0.4) / 1.6 + i / 3 + 1) % 1, span(t, 0.4, 3.75, 0.3));
    return [{ pitch: 0.24 * d, headY: 15 * d, headR: 0.11 * d + 0.03 * on, headX: 5 * d, hipX: 6 * late, hipY: 6 * late, lean: 0.018 * late, squash: 0.012 * late, armL: 0.02 * late, armR: -0.02 * late, signs: { zzz: float(0), zzz2: float(1), zzz3: float(2) } },
      { doze: on, wow: 0.18 * d, mouth: 0.16 * on, grin: 0.1, blush: 0.6 }];
  },
};

export function actAt(name, t, talk) {
  const { dur } = ACTS[name], [body, face] = acts[name](t, dur, talk);
  return { body: { ...REST, breath: breathAt(t, dur), ...body }, face: { ...FACE, ...face } };
}
