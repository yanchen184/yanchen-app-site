// 2D 與 3D 共用的動作時間軸：同一個動作在兩邊的長度、節拍、表情完全相同。每支動作頭尾相接可循環。
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 在 a～b 之間為 1，兩端各用 r 秒緩入緩出 */
export const span = (t, a, b, r = 0.25) => ease(a, a + r, t) * (1 - ease(b - r, b, t));
const TAU = Math.PI * 2;

/** 秒數；行走的步頻與跳躍次數由這裡決定 */
export const CLIPS = { idle: 4, wave: 3, walk: 4, point: 5, jump: 3 };
export const LABELS = { idle: '待機呼吸', wave: '揮手', walk: '走路', point: '指向旁邊', jump: '開心跳' };
export const WALK_CYCLE = 1;
export const HOP = 1;

const BLINKS = { idle: [1.1, 2.9, 3.14], wave: [0.12, 2.8], walk: [0.9, 2.7], point: [0.5, 2.1, 4.6], jump: [] };
const blinkAt = (list, t) => list.reduce((m, b) => Math.min(m, clamp(Math.abs(t - b) / 0.085)), 1);

/** 講話嘴型：幾個不同週期相乘，開合大小不重複，0 到 1 */
const talk = (t) => clamp(0.5 + 0.5 * Math.sin(t * 15.7) * (0.75 + 0.25 * Math.sin(t * 5.1)) + 0.18 * Math.sin(t * 24.3)) ;

/**
 * 表情。eye：1 睜開、0 閉上；smile：0 平常、1 瞇眼笑；mouth：嘴巴張開 0～1；grin：嘴角 -1～1；
 * wow：驚訝 0～1；brow：眉毛往上為正；look：視線 [-1～1, -1～1]
 */
export function faceAt(clip, t) {
  const f = { eye: blinkAt(BLINKS[clip], t), smile: 0, mouth: 0, grin: 0.25, wow: 0, brow: 0, blush: 0.55, look: [0, 0] };
  if (clip === 'idle') return { ...f, look: [0.7 * span(t, 1.3, 2.7, 0.3), 0], grin: 0.2 };
  if (clip === 'wave') { const k = span(t, 0.45, 2.6, 0.3); return { ...f, smile: span(t, 0.75, 2.45, 0.2), mouth: 0.75 * k, grin: 0.25 + 0.75 * k, brow: 0.5 * k, blush: 0.55 + 0.35 * k }; }
  if (clip === 'walk') return { ...f, grin: 0.5, look: [0.25, 0] };
  if (clip === 'point') {
    const k = span(t, 0.75, 4.35, 0.2), pause = 1 - span(t, 2.35, 2.75, 0.1);
    return { ...f, mouth: k * pause * (0.12 + 0.7 * talk(t)), grin: 0.45, brow: 0.6 * k, look: [0.9 * (span(t, 0.5, 1.7, 0.2) + span(t, 2.9, 3.5, 0.2)), 0] };
  }
  if (clip === 'jump') { const w = span(t, 0.12, 0.72, 0.12), h = span(t, 0.72, 2.85, 0.18); return { ...f, wow: w, smile: h, mouth: Math.max(0.45 * w, 0.9 * h), grin: 0.25 + 0.75 * h, brow: w + 0.5 * h, blush: 0.55 + 0.4 * h }; }
  return f;
}

/** 揮手：抬起程度與左右擺動 */
export const waveAt = (t) => ({ up: span(t, 0.18, 2.8, 0.42), beat: Math.sin((t - 0.55) * TAU * 1.55) * span(t, 0.5, 2.5, 0.25) });
/** 指向旁邊：伸手程度，加上講話時手的小幅點動 */
export const pointAt = (t) => ({ out: span(t, 0.35, 4.75, 0.45), nod: Math.sin((t - 1) * TAU * 1.1) * span(t, 1, 4.2, 0.3), hand: span(t, 1.9, 4, 0.4) });
/** 走路相位 0～1 */
export const walkPhase = (t) => (t / WALK_CYCLE) % 1;
/** 跳：height 0～1、crouch 0～1、stretch；兩次落地之間約 0.5 秒騰空 */
export function hopAt(t) {
  const p = (t % HOP) / HOP, up = 0.3, down = 0.8, air = clamp((p - up) / (down - up));
  const height = p > up && p < down ? 4 * air * (1 - air) : 0;
  const crouch = span(p, 0.02, 0.32, 0.13) + 0.75 * span(p, 0.78, 1, 0.09);
  return { height, crouch: clamp(crouch), air: p > up && p < down ? Math.sin(air * Math.PI) : 0 };
}
export const breathAt = (t, dur) => Math.sin(t * TAU / (dur / Math.max(1, Math.round(dur / 2.4))));
