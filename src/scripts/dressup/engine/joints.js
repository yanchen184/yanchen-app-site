// 關節表：每個關節能往哪裡轉、最多幾度。所有動作的角度在 rig.js 變成畫面之前都經過這裡。MIT License.
const RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/**
 * 單位是度。side 是往兩側、flex 是往前彎、extend 是往後仰。
 * 手腕的 side 是正面看到的左右折、flex 是側面看到的手心手背方向；肩膀的 up 是從垂手往側邊舉、across 是越過身體中線；身體轉成側面時改看 forward 往前舉、back 往後擺；手肘與膝蓋的 back 是 0，不能反折；腳踝的 up 是腳尖往上、down 是腳尖往下。
 */
export const JOINTS = {
  neck: { name: '脖子', side: 40, flex: 50, extend: 78 },
  shoulder: { name: '肩膀', up: 165, across: 45, forward: 180, back: 60 },
  elbow: { name: '手肘', bend: 145, back: 0 },
  wrist: { name: '手腕', side: 45, flex: 72 },
  waist: { name: '腰', side: 30, flex: 60, extend: 25 },
  hip: { name: '髖', side: 45, flex: 155, extend: 58 },
  knee: { name: '膝蓋', bend: 150, back: 0 },
  ankle: { name: '腳踝', side: 45, up: 40, down: 60 },
};
/** 手舉起來時鎖骨把肩膀往上帶：從 from 度開始，舉到頂時肩膀升高 rise（骨架單位） */
const COLLAR = { from: 35, rise: 36 };
/** 手臂過肩後，前臂往身體外側折會越來越難：up 到 from 度以前不另外限制（free），舉到頂時只剩 least 度 */
const OUTWARD = { from: 95, free: 215, least: 35 };
const SHARE = 0.4;                      // 手腕、手肘折不過去的角度，由上一節分擔的比例
const EASE = 8;                         // 離極限幾度開始慢下來

/** 接近極限時越來越慢，停在極限上；極限以內的角度不變 */
const soft = (v, lo, hi, ease = EASE * RAD) => {
  const top = hi - ease, low = lo + ease;
  if (v > top) return hi - ease * Math.exp((top - v) / ease);
  return v < low ? lo + ease * Math.exp((v - low) / ease) : v;
};

/** 前臂朝鏡頭伸出時（reach 小於 1），畫面上的折角比實際大。回傳畫面上最多能折幾度 */
const wristRoom = (reach, side) => {
  const s = Math.sin((side ? JOINTS.wrist.flex : JOINTS.wrist.side) * RAD);
  return reach > s ? Math.asin(s / reach) : Math.PI / 2 + (1 - reach / s) * 0.7;
};
/** 同一個方向可以差 360 度，換成離 middle 最近的那個 */
export const nearest = (angle, middle = 0) => angle - Math.PI * 2 * Math.round((angle - middle) / (Math.PI * 2));
/** 上臂的上下限（度）。側面時，臉朝的那一側往外就是往前，另一側往內才是往前 */
const shoulderRange = (s, { side, dir }) => {
  const { up, across, forward, back } = JOINTS.shoulder;
  if (!side) return [-across, up];
  return (s === 'R') === dir > 0 ? [-back, forward] : [-forward, up];
};
/** 手肘實際彎的角度。bend 是畫面上的角度 */
const elbowFlex = (bend, reach) => Math.acos(clamp(reach * Math.cos(bend), -1, 1));
/** 前臂往身體外側折的下限，bend 是負的 */
const elbowLow = (up) => (OUTWARD.free - OUTWARD.least) * RAD * smooth(OUTWARD.from * RAD, JOINTS.shoulder.up * RAD, up) - OUTWARD.free * RAD;

/** 一隻手臂：手腕 → 手肘 → 肩膀 → 鎖骨，遠端到極限時由上一節分擔 */
export function limitArm(arm, s, view) {
  const { elbow } = JOINTS, [back, top] = shoulderRange(s, view).map((v) => v * RAD), aim = nearest(arm.hand), room = wristRoom(arm.reach ?? 1, view.side), hand = soft(aim, -room, room);
  const wanted = arm.bend + clamp(aim - hand, -1, 1) * SHARE, low = elbowLow(arm.up), bend = wanted < low + EASE * RAD ? soft(wanted, low, Infinity) : wanted;
  const up = soft(nearest(arm.up, (back + top) / 2) + (wanted - bend) * SHARE, back, top);
  // 折超過極限時方向不變，前臂改往鏡頭這邊伸
  const flex = elbowFlex(bend, arm.reach ?? 1), most = soft(flex, -Infinity, elbow.bend * RAD), reach = flex > most ? Math.cos(most) / Math.cos(bend) : arm.reach ?? 1;
  const lift = smooth(COLLAR.from * RAD, JOINTS.shoulder.up * RAD, Math.abs(up)), [x, y] = arm.slide || [0, 0];
  return { ...arm, up, bend, hand, reach, slide: [x, y - COLLAR.rise * lift] };
}

/** 每根骨頭在 r 這個方向的上下限（度）。側面時身體朝右，往前彎是正的；dir 是臉朝哪邊 */
const boneRange = (side, dir) => {
  const { neck, waist, hip, knee, ankle } = JOINTS, turned = ({ flex, extend }) => (dir > 0 ? [-extend, flex] : [-flex, extend]), both = (v) => [-v, v];
  return {
    head: side ? turned(neck) : both(neck.side), chest: side ? turned(waist) : both(waist.side),
    thigh_L: both(hip.side), thigh_R: both(hip.side), foot_L: both(ankle.side), foot_R: both(ankle.side),
    ...Object.fromEntries(['N', 'F'].flatMap((s) => [[`sthigh_${s}`, [-hip.flex, hip.extend]], [`sshin_${s}`, [knee.back, knee.bend]], [`sfoot_${s}`, [-ankle.up, ankle.down]]])),
  };
};
/** 骨頭名稱 → 關節 */
const JOINT_OF = { head: 'neck', chest: 'waist', thigh: 'hip', sthigh: 'hip', sshin: 'knee', foot: 'ankle', sfoot: 'ankle' };

/** 前臂在畫面上折 bend 時，最長能畫多長。用手腕位置反算手臂時先收進極限 */
export const foldedReach = (bend) => { const most = Math.cos(JOINTS.elbow.bend * RAD), c = Math.cos(bend); return c < most ? most / c : 1; };

/** 身體與腿的骨頭。膝蓋伸直時停在 0，不用緩衝 */
export function limitBones(pose, { side, dir }) {
  const out = { ...pose };
  // 側面的腳踝由步態算好，鞋底才貼得住地面，這裡只擋住超出的部分
  for (const [name, [lo, hi]] of Object.entries(boneRange(side, dir))) {
    const r = nearest(pose[name]?.r || 0);
    if (r) out[name] = { ...pose[name], r: name.startsWith('sshin') ? Math.max(0, soft(r, -Infinity, hi * RAD)) : name.startsWith('sfoot') ? clamp(r, lo * RAD, hi * RAD) : soft(r, lo * RAD, hi * RAD) };
  }
  return out;
}

/** 動作要求的角度超出極限多少度。回傳 [關節, 哪一根, 要求, 極限][]，檢查腳本用 */
export function overLimit(arms, pose, { side, dir }) {
  const found = [], add = (joint, part, asked, limit) => { if (Math.abs(asked) > Math.abs(limit) + 0.5) found.push([joint, part, asked, limit]); };
  for (const s of ['L', 'R']) {
    const { bend, reach = 1 } = arms[s], { elbow } = JOINTS, [back, top] = shoulderRange(s, { side, dir }), up = nearest(arms[s].up, (back + top) / 2 * RAD), hand = nearest(arms[s].hand);
    add('shoulder', s, up / RAD, up < 0 ? back : top);
    add('elbow', s, elbowFlex(bend, reach) / RAD, elbow.bend + 1);
    if (bend < elbowLow(up)) add('elbow', `${s} 往外`, bend / RAD, elbowLow(up) / RAD);
    add('wrist', s, hand / RAD, Math.sign(hand) * wristRoom(reach, side) / RAD);
  }
  for (const [name, [lo, hi]] of Object.entries(boneRange(side, dir))) {
    if (name[0] === 's' && !side || /^(thigh|foot)/.test(name) && side) continue;
    const r = nearest(pose[name]?.r || 0) / RAD;
    if (r < lo - 0.5) found.push([JOINT_OF[name.split('_')[0]], name, r, lo]);
    if (r > hi + 0.5) found.push([JOINT_OF[name.split('_')[0]], name, r, hi]);
  }
  return found;
}
