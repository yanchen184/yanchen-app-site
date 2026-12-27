// 動作：待機循環、點擊反應、彈簧跟隨。每一格由 update(dt) 算出所有骨頭的角度。MIT License.
import { clamp, smooth, spring, TAU } from './rig.js';

const DEG = Math.PI / 180;
const still = { x: 0, v: 0 };
const mix = (a, b, k) => a + (b - a) * k;
const SWAP = 0.24;                       // 抬到這裡（垂手圖只轉了 20 度）就換成另畫的舉手部件
const WAVE = 2.9, GIGGLE = 1.9, YAWN = 2.6;
const REACH = { x: 240, up: 210, down: 40 };   // 拎起來最多離開原位多遠（角色圖的像素）
/** 越拉越重：離原位越遠，跟著走的比例越小 */
const rubber = (v, max) => Math.sign(v) * max * (1 - 1 / (Math.abs(v) / max + 1));

export function createMotion(rig, { calm = 1, restless = true } = {}) {
  const [bx, by] = rig.data.zones.belly;
  const st = {
    yaw: 0, pitch: 0, eyeOpen: 1, lookX: 0, lookY: 0, jelly: 0, belly: [bx, by], poke: still, pokeAt: [bx, by],
    hand: { L: 'fist', R: 'fist' }, show: { happy: 0, open: 0, raiseR: 0 }, brow: 0, blush: 0, gape: 0,
  };
  const names = ['yaw', 'pitch', 'lean', 'squash', 'armR', 'armL', 'foreR', 'foreL', 'lift', 'sway', 'wrist', 'headR', 'hair', 'ahoge', 'tail', 'tail2', 'front', 'front2', 'jelly', 'lx', 'ly', 'dx', 'dy', 'swing', 'angry', 'shy', 'sleep', 'brow'];
  const sp = Object.fromEntries(names.map((n) => [n, still]));
  const go = (n, target, k, d, dt) => { sp[n] = spring(sp[n], target, k, d, dt); return sp[n].x; };
  const kick = (n, v) => { sp[n] = { ...sp[n], v: sp[n].v + v }; };
  const wind = (t, lag) => (Math.sin(t * 1.7 - lag) * 0.6 + Math.sin(t * 2.9 - lag * 1.4) * 0.4) * calm;

  let now = 0, waveAt = -9, giggleAt = -9, patAt = -9, handOpen = false, handAt = -9, blinkAt = 1.6, nextAct = 3.2, touchedAt = -9, bounce = 1;
  const mood = { angry: 0, shy: 0, sleep: 0 };
  let yawnAt = -9, startleAt = -9, refuseAt = -9, held = null, away = 1;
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
    /** 手指剛碰到：先凹下去，放開才決定是戳還是拎 */
    press(x, y) { st.pokeAt = [x, y]; st.poke = { x: 0.5, v: 5 }; },
    pat(x = bx, y = 200) {
      st.pokeAt = [x, y];
      kick('pitch', 5); kick('squash', -1.1); kick('ahoge', x < bx ? 9 : -9);
      patAt = now; touchedAt = now;
    },
    wave() { waveAt = now; touchedAt = now; },
    yawn() { yawnAt = now; },
    /** 嚇一跳：眼睛睜大、呆毛彈起來 */
    startle() { giggleAt = -9; startleAt = now; kick('squash', 1.2); kick('ahoge', 8); touchedAt = now; },
    /** 甩頭拒絕 */
    refuse() { refuseAt = now; touchedAt = now; },
    fist() { handOpen = !handOpen; handAt = now; touchedAt = now; return handOpen; },
    isOpen: () => handOpen,
  };

  const update = (dt) => {
    now += dt;
    const w = now - waveAt, g = now - giggleAt, p = now - patAt;
    const waving = w < WAVE, giggling = g < GIGGLE, patted = p < 1.6;
    const surprised = g < 0.34 || now - startleAt < 0.5 || !!held;
    const y = (now - yawnAt) / YAWN, yawn = y < 1 ? smooth(0.05, 0.35, y) * (1 - smooth(0.7, 0.95, y)) : 0;
    const no = now - refuseAt, shake = no < 0.9 ? Math.sin(no * 21) * Math.exp(-no * 2.5) * calm : 0;
    const angry = go('angry', mood.angry, 60, 13, dt), shy = go('shy', mood.shy, 40, 12, dt), sleep = clamp(go('sleep', mood.sleep, mood.sleep ? 5 : 60, mood.sleep ? 4.5 : 14, dt), 0, 1);

    // 被拎起來：身體跟著手走，放開由彈簧拉回原位，下半身慢半拍甩
    const dx = held ? held[0] : 0, dy = held ? held[1] : 0;
    const hx = go('dx', dx, held ? 900 : 150, held ? 48 : 9, dt), hy = go('dy', dy, held ? 900 : 170, held ? 48 : 10, dt);
    const swingR = go('swing', clamp(-sp.dx.v * 0.00028, -0.35, 0.35), 90, 6, dt);

    // 沒人理他時，自己找事做
    if (restless && now > nextAct) {
      nextAct = now + 6 + Math.random() * 3;
      if (now - touchedAt > 3 && !waving && !mood.angry && !mood.sleep) waveAt = now;
    }

    // 待機：重心左右移，胸口、頭、手依序慢半拍跟上
    const phase = now * TAU / 5.4;
    const sway = Math.sin(phase) * calm, late = Math.sin(phase - 0.7) * calm, later = Math.sin(phase - 1.3) * calm;
    const breath = Math.sin(now * TAU / 3.1) * calm * (1 + mood.sleep * 0.6);
    const laugh = giggling && !surprised ? Math.sin(g * 34) * Math.exp(-(g - 0.34) * 1.6) * calm : 0;

    // 視線與側轉
    const looking = gaze && !yawHold && !mood.angry && !mood.sleep && !yawn;
    const yaw = go('yaw', (yawHold || (angry > 0.05 ? away * 24 * angry : looking ? gaze[0] * 15 : later * 6)) * DEG + shake * 0.3, 70, 14, dt);
    go('pitch', looking ? gaze[1] * 0.5 : sleep * 0.75 + shy * 0.4 - yawn * 0.8, 110, 9, dt);
    st.yaw = yaw;
    st.pitch = clamp(sp.pitch.x, -1, 1) * 0.14;
    st.lookX = go('lx', looking ? gaze[0] * 5 : clamp(yaw * 12, -5, 5), 160, 20, dt);
    st.lookY = go('ly', looking ? gaze[1] * 4 : shy * 3, 160, 20, dt);

    // 身體：彈跳與肚子
    const lean = go('lean', waving ? -0.05 : 0, 120, 7, dt);
    const squash = go('squash', laugh * 0.016, 420, 8, dt);
    st.jelly = go('jelly', breath * 0.05 + laugh * 0.1, 300, 4.2, dt);
    st.poke = spring(st.poke, 0, 520, 24, dt);

    // 手臂：骨頭只轉不縮放。抬過 SWAP 換成舉手部件：手肘先彎著，上臂再抬起來，前臂繞手肘左右揮。手臂放低時肩膀跟著沉
    const dip = waving && w < 0.14;
    const hug = giggling && g < 1.35 && !waving;
    const up = waving && !dip && w < WAVE - 0.45;
    const beat = up ? Math.sin((w - 0.45) * 9.5) * smooth(0.35, 0.6, w) * (1 - smooth(WAVE - 0.8, WAVE - 0.5, w)) : 0;
    const hang = late * 0.03 + breath * 0.015, bend = 0.04 + later * 0.03;
    const flail = held ? 0.42 + Math.sin(now * 13) * 0.07 * calm : 0;      // 腳離地時兩手張開
    const armR = go('armR', dip ? 0.08 : hug ? -0.1 : hang - 0.02 - flail, 80, 13, dt);
    const foreR = clamp(go('foreR', hug ? 0.26 : bend, 85, 13, dt), 0, 2.6);
    const armL = go('armL', hug ? 0.1 : hang + 0.02 + flail, 80, 13, dt);
    const foreL = clamp(go('foreL', hug ? 0.26 : bend, 85, 13, dt), 0, 2.6);
    const lift = go('lift', up ? 1 : 0, up ? 110 : 90, up ? 13 : 16, dt);
    const swing = go('sway', beat, 260, 20, dt), wrist = go('wrist', beat, 120, 12, dt);
    const raised = lift > SWAP, t = Math.min((lift - SWAP) / (1 - SWAP), 1.12);
    st.show.raiseR = raised ? 1 : 0;

    // 頭與頭髮、圍巾：吃頭和身體的速度，自然慢半拍
    const headR = go('headR', late * 0.03 + (waving ? 0.075 : 0) + (patted ? Math.sin(p * 9) * 0.05 * Math.exp(-p * 1.2) : 0) - yaw * 0.08 + lean * 0.35 + laugh * 0.02 + shy * 0.09 + sleep * 0.13 - swingR * 0.4, 110, 11, dt);
    const headV = (headR - prevHead) / Math.max(dt, 1e-3); prevHead = headR;
    const chestR = lean * 0.4 - sway * 0.016;
    const chestV = (chestR - prevChest) / Math.max(dt, 1e-3); prevChest = chestR;
    const hair = go('hair', -headV * 0.16 - sp.yaw.v * 0.05 + wind(now, 0) * 0.028 - squash * 0.9, 95, 4.6, dt);
    const ahoge = go('ahoge', -headV * 0.35 - sp.yaw.v * 0.1 + wind(now, 0.5) * 0.1 - squash * 4, 120, 3.4, dt);
    const tail = go('tail', wind(now, 0.8) * 0.12 - chestV * 0.35 - sp.yaw.v * 0.08 + squash * 3 - sp.dx.v * 0.0002, 48, 3.4, dt);
    const tail2 = go('tail2', tail * 0.7 + wind(now, 1.7) * 0.2, 60, 3, dt);
    const front = go('front', wind(now, 1.2) * 0.05 - chestV * 0.3 - chestR, 60, 3.6, dt);
    const front2 = go('front2', front * 0.8 + wind(now, 2) * 0.09 + st.jelly * 0.12, 70, 3.2, dt);

    // 表情
    if (now > blinkAt) blinkAt = now + (Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3);
    const b = blinkAt - now;
    st.eyeOpen = surprised ? 1.12 : b < 0.15 ? Math.abs(b - 0.075) / 0.075 : 1;
    const happy = !surprised && !yawn && !mood.angry && (giggling || (patted && p > 0.12) || (up && w > 0.5));
    st.show.happy = happy ? 1 : 0;
    st.show.open = surprised || happy || yawn > 0.12 ? 1 : 0;
    st.gape = yawn;
    st.eyeOpen = Math.min(st.eyeOpen * (1 - angry * 0.18), 1 - smooth(0.15, 0.6, yawn), 1 - smooth(0.2, 0.75, sleep));
    st.brow = go('brow', angry - yawn * 0.5 - (surprised ? 0.35 : 0), 160, 18, dt);
    st.blush = Math.max(angry * 0.7, shy);

    // 每個手勢只有一張手：握拳或張開。被戳嚇到時張開，笑完才握回去
    const open = handOpen !== (now - handAt < 0.06) || (giggling && g < 1.35) || !!held;
    st.hand.R = st.hand.L = open ? 'open' : 'fist';

    rig.solve({
      root: { x: hx, y: hy, r: swingR, sx: 1 - squash * 0.55, sy: 1 + squash },
      hips: { x: sway * 7, y: Math.abs(sway) * 1.5, r: sway * 0.012 },
      chest: { sy: 1 + breath * 0.014, sx: 1 + breath * 0.006, r: chestR },
      head: { r: headR, x: late * 2.5, y: breath * -2.6 },
      hair: { r: hair * 0.6 }, ahoge: { r: ahoge },
      arm_R: { r: armR - Math.max(lift, 0) / SWAP * 0.35 }, arm_L: { r: armL }, fore_R: { r: foreR }, fore_L: { r: -foreL },
      hand_R: { r: -foreR * 0.2 }, hand_L: { r: foreL * 0.2 },
wup_R: { x: (t - 1) * 14, y: (1 - t) * 30, r: 0.3 + (1 - t) * 1.25 + swing * 0.05 }, wfore_R: { r: mix(0.8, -0.45, smooth(0, 0.6, t)) + swing * 0.3 }, whand_R: { r: (swing - wrist) * 0.3 + swing * 0.06 },
      scarf_tail: { r: tail }, scarf_tail2: { r: tail2 }, scarf_front: { r: front }, scarf_front2: { r: front2 },
    });
    return { sway, yaw };
  };

  return {
    st, sp, act, update,
    hold: (deg) => { yawHold = deg; },
    look: (v) => { gaze = v; },
    /** 心情：angry、shy、sleep，0 到 1。生氣時背向 side 那邊 */
    feel: (next, side = 1) => { if (next.angry && !mood.angry) { away = side; waveAt = -9; } Object.assign(mood, { angry: 0, shy: 0, sleep: 0 }, next); },
    /** 拎起來：從抓的地方算起移動了多少（角色圖的像素） */
    pull: (x, y) => { held = [rubber(x, REACH.x), rubber(y, y < 0 ? REACH.up : REACH.down)]; waveAt = giggleAt = patAt = -9; touchedAt = now; },
    drop: () => { held = null; touchedAt = now; },
    get held() { return !!held; },
    setBounce: (v) => { bounce = v; },
  };
}
