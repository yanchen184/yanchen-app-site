// 動作：待機循環、點擊反應、彈簧跟隨。每一格由 update(dt) 算出所有骨頭的角度。MIT License.
import { clamp, smooth, spring, TAU } from './rig.js';

const DEG = Math.PI / 180;
const still = { x: 0, v: 0 };
const HAND_STEPS = ['fist', 'half', 'open'];
const pickHand = (k) => HAND_STEPS[clamp(Math.floor(k * 3), 0, 2)];
const WAVE = 2.9, GIGGLE = 1.9;

export function createMotion(rig, { calm = 1 } = {}) {
  const [bx, by] = rig.data.zones.belly;
  const st = {
    yaw: 0, pitch: 0, eyeOpen: 1, lookX: 0, lookY: 0, jelly: 0, belly: [bx, by], poke: still, pokeAt: [bx, by],
    hand: { L: 'fist', R: 'fist' }, show: { happy: 0, open: 0, raiseL: 0, raiseR: 0 },
  };
  const names = ['yaw', 'pitch', 'lean', 'squash', 'armR', 'armL', 'foreR', 'foreL', 'headR', 'hair', 'ahoge', 'tail', 'tail2', 'front', 'front2', 'jelly', 'lx', 'ly'];
  const sp = Object.fromEntries(names.map((n) => [n, still]));
  const go = (n, target, k, d, dt) => { sp[n] = spring(sp[n], target, k, d, dt); return sp[n].x; };
  const kick = (n, v) => { sp[n] = { ...sp[n], v: sp[n].v + v }; };
  const wind = (t, lag) => (Math.sin(t * 1.7 - lag) * 0.6 + Math.sin(t * 2.9 - lag * 1.4) * 0.4) * calm;

  let now = 0, waveAt = -9, giggleAt = -9, patAt = -9, handOpen = false, handAt = -9, blinkAt = 1.6, nextAct = 3.2, touchedAt = -9, bounce = 1;
  let yawHold = 0, gaze = null, prevHead = 0, prevChest = 0;

  const act = {
    belly(x = bx, y = by) {
      st.pokeAt = [x, y];
      st.poke = { x: 0.75, v: 6 };
      kick('jelly', -15 * bounce);
      kick('squash', -1.5 * bounce);
      kick('lean', (x < bx ? 1 : -1) * 0.8 * bounce);
      kick('pitch', 3);
      giggleAt = now; touchedAt = now;
    },
    pat(x = bx, y = 200) {
      st.pokeAt = [x, y];
      kick('pitch', 5); kick('squash', -1.1); kick('ahoge', x < bx ? 9 : -9);
      patAt = now; touchedAt = now;
    },
    wave() { waveAt = now; touchedAt = now; },
    fist() { handOpen = !handOpen; handAt = now; touchedAt = now; return handOpen; },
  };

  const update = (dt) => {
    now += dt;
    const w = now - waveAt, g = now - giggleAt, p = now - patAt;
    const waving = w < WAVE, giggling = g < GIGGLE, patted = p < 1.6;
    const surprised = g < 0.34;

    // 沒人理他時，自己找事做
    if (now > nextAct) {
      nextAct = now + 6 + Math.random() * 3;
      if (now - touchedAt > 3 && !waving) waveAt = now;
    }

    // 待機：重心左右移，胸口、頭、手依序慢半拍跟上
    const phase = now * TAU / 5.4;
    const sway = Math.sin(phase) * calm, late = Math.sin(phase - 0.7) * calm, later = Math.sin(phase - 1.3) * calm;
    const breath = Math.sin(now * TAU / 3.1) * calm;
    const laugh = giggling && !surprised ? Math.sin(g * 34) * Math.exp(-(g - 0.34) * 1.6) * calm : 0;

    // 視線與側轉
    const looking = gaze && !yawHold;
    const yaw = go('yaw', (yawHold || (looking ? gaze[0] * 15 : later * 6)) * DEG, 70, 14, dt);
    go('pitch', looking ? gaze[1] * 0.5 : 0, 110, 9, dt);
    st.yaw = yaw;
    st.pitch = clamp(sp.pitch.x, -1, 1) * 0.14;
    st.lookX = go('lx', looking ? gaze[0] * 5 : clamp(yaw * 12, -5, 5), 160, 20, dt);
    st.lookY = go('ly', looking ? gaze[1] * 4 : 0, 160, 20, dt);

    // 身體：彈跳與肚子
    const lean = go('lean', waving ? -0.05 : 0, 120, 7, dt);
    const squash = go('squash', laugh * 0.016, 420, 8, dt);
    st.jelly = go('jelly', breath * 0.05 + laugh * 0.1, 300, 4.2, dt);
    st.poke = spring(st.poke, 0, 520, 24, dt);

    // 手臂：揮手先往下蓄力再舉；被戳時縮手護肚子
    const dip = waving && w < 0.14;
    const hug = giggling && g < 1.35 && !waving;
    const up = waving && !dip && w < WAVE - 0.45;
    const beat = up ? Math.sin((w - 0.45) * 9.5) * smooth(0.35, 0.6, w) * (1 - smooth(WAVE - 0.8, WAVE - 0.5, w)) : 0;
    const hang = late * 0.035 + breath * 0.02;
    const armR = go('armR', dip ? 0.14 : up ? -1.72 + beat * 0.07 : hug ? -0.16 : hang - 0.03, up ? 95 : 80, 11, dt);
    const foreR = go('foreR', dip ? 0.1 : up ? -0.92 + beat * 0.36 : hug ? 0.46 : later * 0.05, up ? 130 : 85, 11, dt);
    const armL = go('armL', hug ? 0.16 : waving ? 0.1 : hang + 0.03, 80, 11, dt);
    const foreL = go('foreL', hug ? -0.46 : later * 0.05, 85, 11, dt);
    st.show.raiseR = smooth(0.35, 0.8, -armR);

    // 頭與頭髮、圍巾：吃頭和身體的速度，自然慢半拍
    const headR = go('headR', late * 0.03 + (waving ? 0.075 : 0) + (patted ? Math.sin(p * 9) * 0.05 * Math.exp(-p * 1.2) : 0) - yaw * 0.08 + lean * 0.35 + laugh * 0.02, 110, 11, dt);
    const headV = (headR - prevHead) / Math.max(dt, 1e-3); prevHead = headR;
    const chestR = lean * 0.4 - sway * 0.016;
    const chestV = (chestR - prevChest) / Math.max(dt, 1e-3); prevChest = chestR;
    const hair = go('hair', -headV * 0.16 - sp.yaw.v * 0.05 + wind(now, 0) * 0.028 - squash * 0.9, 95, 4.6, dt);
    const ahoge = go('ahoge', -headV * 0.35 - sp.yaw.v * 0.1 + wind(now, 0.5) * 0.1 - squash * 4, 120, 3.4, dt);
    const tail = go('tail', wind(now, 0.8) * 0.12 - chestV * 0.35 - sp.yaw.v * 0.08 + squash * 3, 48, 3.4, dt);
    const tail2 = go('tail2', tail * 0.7 + wind(now, 1.7) * 0.2, 60, 3, dt);
    const front = go('front', wind(now, 1.2) * 0.05 - chestV * 0.3 - chestR, 60, 3.6, dt);
    const front2 = go('front2', front * 0.8 + wind(now, 2) * 0.09 + st.jelly * 0.12, 70, 3.2, dt);

    // 表情
    if (now > blinkAt) blinkAt = now + (Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3);
    const b = blinkAt - now;
    st.eyeOpen = surprised ? 1.12 : b < 0.15 ? Math.abs(b - 0.075) / 0.075 : 1;
    const happy = (giggling && !surprised) || (patted && p > 0.12) || (up && w > 0.5);
    st.show.happy = happy ? 1 : 0;
    st.show.open = surprised || happy ? 1 : 0;

    const held = handOpen ? smooth(0, 0.2, now - handAt) : 1 - smooth(0, 0.2, now - handAt);
    const k = waving ? smooth(0.12, 0.38, w) * (1 - smooth(WAVE - 0.4, WAVE - 0.15, w)) : surprised ? 1 : held;
    st.hand.R = pickHand(k * 0.999);
    st.hand.L = pickHand((surprised ? 1 : held) * 0.999);

    rig.solve({
      root: { r: 0, sx: 1 - squash * 0.55, sy: 1 + squash },
      hips: { x: sway * 7, y: Math.abs(sway) * 1.5, r: sway * 0.012 },
      chest: { sy: 1 + breath * 0.014, sx: 1 + breath * 0.006, r: chestR },
      head: { r: headR, x: late * 2.5, y: breath * -2.6 },
      hair: { r: hair * 0.6 }, ahoge: { r: ahoge },
      arm_R: { r: armR }, arm_L: { r: armL }, fore_R: { r: foreR }, fore_L: { r: foreL },
      hand_R: { r: beat * 0.2 - foreR * 0.1 }, hand_L: { r: -foreL * 0.1 },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front }, scarf_front2: { r: front2 },
    });
    return { sway, yaw };
  };

  return {
    st, sp, act, update,
    hold: (deg) => { yawHold = deg; },
    look: (v) => { gaze = v; },
    setBounce: (v) => { bounce = v; },
  };
}
