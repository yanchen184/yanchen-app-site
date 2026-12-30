// 每個動作在 t 秒的姿勢與表情。全部頭尾接得起來，可以循環。
// 節奏：先往反方向蓄力 → 出手快、收尾過頭一點再停住；重心先走，肩、肘、手依序慢半拍。
import { WALK_CYCLE, breathAt, ease, hopAt, span } from './clips.js';
import { GAITS } from './gait.js';
import { gestures } from './gestures.js';
import { bump, chain, reach, windup } from './moves.js';
import { pokes } from './pokes.js';

const TAU = Math.PI * 2;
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
  ask: { name: '歪頭抓頭疑問', dur: 3.5 },
  gasp: { name: '驚訝後縮', dur: 3 },
  cheer: { name: '握拳慶祝', dur: 3 },
  thumbs: { name: '雙手比讚', dur: 3 },
  ok: { name: '比 OK', dur: 3 },
  shy: { name: '害羞捂臉', dur: 4 },
  stretch: { name: '伸懶腰', dur: 4.3 },
  doze: { name: '打瞌睡', dur: 4 },
  run: { name: '跑步', dur: 2.4 },
  pokeL: { name: '左手被戳', dur: 1.6, poke: true },
  pokeR: { name: '右手被戳', dur: 1.6, poke: true },
  pokeHead: { name: '頭被戳', dur: 1.5, poke: true },
  pokeBelly: { name: '肚子被戳', dur: 1.9, poke: true },
  stompL: { name: '左腳被戳', dur: 1.3, poke: true },
  stompR: { name: '右腳被戳', dur: 1.3, poke: true },
};

const REST = { hipX: 0, hipY: 0, rootY: 0, lean: 0, twist: 0, turn: 0, headR: 0, headX: 0, headY: 0, yaw: 0, pitch: 0, squash: 0, air: 0, crouch: 0, spread: 0, armL: 0, armR: 0, foreL: 0, foreR: 0, handL: 0, handR: 0, bow: 0, away: 0, flap: 0, toe: 0, knee: { L: 0, R: 0 }, open: { L: 0, R: 0 } };
const FACE = { smile: 0, mouth: 0, grin: 0.2, wow: 0, brow: 0, blush: 0.55, wide: 1, wink: 0, doze: 0, look: [0, 0] };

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
  run(t) {
    const p = t / GAITS.run.cycle, c = Math.cos(p * TAU), late = Math.cos((p - 0.07) * TAU), bob = Math.cos((p - 0.17) * 2 * TAU);
    // 手肘彎著前後擺，跟同側的腳相反；身體往前傾
    return [{ lean: 0.15 + 0.015 * bob, twist: -0.05 * c, turn: 0.18 * late, yaw: 0.42 + 0.03 * c, headR: -0.09 + 0.02 * bob, headY: 4 * bob,
      armL: -0.10 + 0.80 * c, foreL: 1.45 - 0.35 * late, handL: 0.1, armR: 0.12 - 0.80 * c, foreR: -1.45 - 0.35 * late, handR: -0.1 },
    { grin: 0.75, mouth: 0.42, look: [0.35, 0], brow: 0.25, blush: 0.75 }];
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
  ...gestures,
  ...pokes,
};

/** 加進另外載入的動作，格式跟上面兩份相同 */
export const addActs = (list, poses) => { Object.assign(ACTS, list); Object.assign(acts, poses); };

/** limb 是角色的手臂尺寸 */
export function actAt(name, t, talk, limb) {
  const { dur } = ACTS[name], [body, face] = acts[name](t, dur, talk, limb);
  return { body: { ...REST, breath: breathAt(t, dur), ...body }, face: { ...FACE, ...face } };
}
