// 3D 吉祥物：現成動作（待機、走路）當底，手臂、頭、跳躍由程式疊上去，圍巾與呆毛用彈簧。
import { AnimationMixer, DataTexture, MeshBasicMaterial, MeshToonMaterial, NearestFilter, Quaternion, RedFormat, Vector3, Mesh, CapsuleGeometry, DoubleSide } from 'three';
import { CLIPS, WALK_CYCLE, breathAt, ease, faceAt, hopAt, pointAt, span, waveAt } from '../shared/clips.js';
import { createFace } from './face.js';

const v3 = (x, y, z) => new Vector3(x, y, z), UP = v3(0, 1, 0), RIGHT = v3(1, 0, 0), FWD = v3(0, 0, 1);
const SPRINGS = { scarf_a: { k: 95, d: 6, g: 0.5, max: 0.7 }, scarf_b: { k: 95, d: 6.5, g: 0.45, max: 0.5 }, ahoge: { k: 230, d: 7, g: 0.35, max: 0.5 } };

export function createActor(gltf) {
  const root = gltf.scene, bone = {}, mixer = new AnimationMixer(root), face = createFace();
  const ramp = new DataTexture(new Uint8Array([196, 255]), 2, 1, RedFormat); ramp.minFilter = ramp.magFilter = NearestFilter; ramp.needsUpdate = true;
  const skin = new MeshToonMaterial({ color: 0xfbe6d6, gradientMap: ramp });
  root.traverse((o) => {
    if (o.isBone || o.type === 'Object3D') bone[o.name] = o;
    if (!o.isMesh) return;
    o.frustumCulled = false;
    if (o.material.name === 'face') { o.material = new MeshBasicMaterial({ map: face.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); o.material.userData.outlineParameters = { visible: false }; o.renderOrder = 2; }
    else { o.material.map.anisotropy = 8; o.material = new MeshToonMaterial({ map: o.material.map, gradientMap: ramp }); }
  });
  // 指東西時才出現的食指
  const finger = new Mesh(new CapsuleGeometry(0.0125, 0.045, 4, 10), skin); finger.material.side = DoubleSide; finger.frustumCulled = false; bone.hand_l.add(finger);

  const clips = Object.fromEntries(gltf.animations.map((a) => [a.name, mixer.clipAction(a)]));
  Object.values(clips).forEach((a) => { a.play(); a.weight = 0; });
  const q = new Quaternion(), qp = new Quaternion(), qw = new Quaternion(), a = v3(), b = v3();
  const pos = (n, out = v3()) => bone[n].getWorldPosition(out);
  /** 以角色自己的座標系繞軸轉一根骨頭 */
  const turn = (n, axis, rad) => { const o = bone[n]; if (!rad) return; o.parent.getWorldQuaternion(qp); root.getWorldQuaternion(qw); const ax = axis.clone().applyQuaternion(qw).applyQuaternion(qp.invert()); o.quaternion.premultiply(q.setFromAxisAngle(ax, rad)); o.updateMatrixWorld(true); };
  /** 讓骨頭指向某個方向，w 是混合比例 */
  const aim = (n, child, dir, w) => {
    if (w <= 0) return; const o = bone[n]; pos(n, a); pos(child, b); b.sub(a).normalize(); root.getWorldQuaternion(qw); const to = dir.clone().normalize().applyQuaternion(qw);
    const r = new Quaternion().setFromUnitVectors(b, to); o.getWorldQuaternion(q); r.multiply(q); o.parent.getWorldQuaternion(qp); r.premultiply(qp.invert()); o.quaternion.slerp(r, w); o.updateMatrixWorld(true);
  };
  /** 沿著前臂的軸轉手腕 */
  const twist = (rad) => { pos('lowerarm_l', a); pos('hand_l', b); b.sub(a).normalize(); root.getWorldQuaternion(qw); turn('hand_l', b.applyQuaternion(qw.invert()).clone(), rad); };

  const spr = Object.fromEntries(Object.keys(SPRINGS).map((n) => [n, { p: null, v: v3(), rx: 0, rz: 0, vx: 0, vz: 0 }]));
  const rest = Object.fromEntries(Object.keys(SPRINGS).map((n) => [n, bone[n].quaternion.clone()]));
  const springs = (dt) => {
    for (const n of Object.keys(SPRINGS)) {
      const s = spr[n], c = SPRINGS[n], o = bone[n], f = dt * 30; o.quaternion.copy(rest[n]); o.updateMatrixWorld(true); const p = pos(n);
      if (!s.p) s.p = p.clone(); const vel = p.clone().sub(s.p).divideScalar(dt), acc = vel.clone().sub(s.v); s.p.copy(p); s.v.copy(vel); root.getWorldQuaternion(qw); acc.applyQuaternion(qw.invert());
      const dir = n === 'ahoge' ? 1 : -1;
      s.vx += (-c.k * s.rx) * dt + f * (dir * -acc.z * c.g * 14 + Math.abs(acc.y) * 0.5 * c.g); s.vz += (-c.k * s.rz) * dt + f * (dir * acc.x * c.g * 14 + acc.y * c.g * 1.2);
      const e = Math.exp(-c.d * dt); s.vx *= e; s.vz *= e; s.rx = Math.max(-c.max, Math.min(c.max, s.rx + s.vx * dt)); s.rz = Math.max(-c.max, Math.min(c.max, s.rz + s.vz * dt));
      // 圍巾垂著時往前抬一點，才不會跟身體穿在一起
      turn(n, RIGHT, s.rx - (n === 'ahoge' ? 0 : 0.10)); turn(n, FWD, s.rz);
    }
  };

  const base = new Map(Object.values(bone).map((o) => [o, o.quaternion.clone()]));
  let clip = 'idle';
  const set = (n, w, t) => { const c = clips[n]; c.weight = w; c.time = ((t % c.getClip().duration) + c.getClip().duration) % c.getClip().duration; };
  /** 擺出某個動作在 t 秒的姿勢 */
  const pose = (t, dt = 1 / 30) => {
    const dur = CLIPS[clip], tt = ((t % dur) + dur) % dur, idle = clips['idle-subtle'].getClip().duration;
    const walking = clip === 'walk';
    set('idle-subtle', walking ? 0 : 1, tt / dur * idle * Math.max(1, Math.round(dur / idle))); set('walk', walking ? 1 : 0, tt / WALK_CYCLE * clips.walk.getClip().duration);
    root.position.set(0, 0, 0); root.scale.set(1, 1, 1); // mixer 只寫入有變的骨頭，所以先還原成它上次的輸出，再疊程式動作
    for (const [o, r] of base) o.quaternion.copy(r); mixer.update(0); for (const [o, r] of base) r.copy(o.quaternion); root.updateMatrixWorld(true);
    const br = breathAt(tt, dur); let nod = 0, tilt = 0, face_ = 0; finger.scale.setScalar(0.001);
    turn('spine_02', RIGHT, -0.018 * br);
    if (!walking) { // 兩手自然垂在身側，稍微離開身體
      const sw = 0.03 * br, w = 1; for (const s of ['l', 'r']) { const k = s === 'l' ? 1 : -1; aim('upperarm_' + s, 'lowerarm_' + s, v3(0.42 * k, -1, 0.06 + sw), w); aim('lowerarm_' + s, 'hand_' + s, v3(0.28 * k, -1, 0.22 + sw), w); }
    } else { // 走路的手往外開，避開圍巾
      turn('upperarm_l', FWD, 0.34); turn('upperarm_r', FWD, -0.5); turn('lowerarm_r', FWD, -0.12); turn('head', RIGHT, -0.24); turn('neck_01', RIGHT, -0.08);
    }
    if (clip === 'idle') { tilt = 0.05 * Math.sin(tt / dur * Math.PI * 2); face_ = 0.22 * span(tt, 1.3, 2.7, 0.4); }
    if (clip === 'wave') {
      const { up, beat } = waveAt(tt); aim('upperarm_l', 'lowerarm_l', v3(1, 0.12 + 0.06 * beat, 0.42), up); aim('lowerarm_l', 'hand_l', v3(0.62 + 0.42 * beat, 1, 0.42), up); turn('hand_l', FWD, -0.32 * beat * up);
      tilt = -0.10 * up + 0.025 * beat; turn('spine_02', FWD, -0.05 * up);
    }
    if (clip === 'point') {
      const { out, nod: n, hand } = pointAt(tt); aim('upperarm_l', 'lowerarm_l', v3(1, 0.02 + 0.05 * n, 0.34), out); aim('lowerarm_l', 'hand_l', v3(1, 0.16 + 0.10 * n, 0.22), out); aim('hand_l', 'middle_01_l', v3(1, 0.12 + 0.1 * n, 0.14), out);
      aim('upperarm_r', 'lowerarm_r', v3(-1.15, -1, 0.3), hand); aim('lowerarm_r', 'hand_r', v3(-0.85, 0.55 + 0.18 * n, 0.75), hand);
      finger.scale.setScalar(Math.max(0.001, ease(0.55, 0.9, out))); face_ = 0.34 * (span(tt, 0.5, 1.7, 0.3) + span(tt, 2.9, 3.5, 0.25)); nod = 0.05 * n; tilt = 0.05 * out; turn('spine_02', UP, 0.10 * out);
    }
    if (clip === 'jump') {
      const h = hopAt(tt); root.position.y = 0.15 * h.height; const sq = 0.085 * h.crouch - 0.03 * h.air; root.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
      for (const s of ['l', 'r']) { const k = s === 'l' ? 1 : -1, up = Math.max(h.air, 0.0), mid = 1 - h.crouch * 0.6; aim('upperarm_' + s, 'lowerarm_' + s, v3(1 * k, -0.35 + 1.0 * up, 0.35), 0.35 + 0.65 * up * mid); aim('lowerarm_' + s, 'hand_' + s, v3(0.65 * k, -0.4 + 1.6 * up, 0.35), 0.35 + 0.65 * up * mid); turn('thigh_' + s, FWD, 0.30 * k * h.air); turn('thigh_' + s, RIGHT, -0.35 * h.air); turn('calf_' + s, RIGHT, 0.85 * h.air); }
      nod = 0.10 * h.crouch - 0.12 * h.air; root.updateMatrixWorld(true);
    }
    turn('head', RIGHT, nod); turn('head', FWD, -tilt); turn('head', UP, face_);
    if (finger.scale.x > 0.01) { // 食指沿著手的方向伸出去
      const h = bone.hand_l, at = pos('middle_01_l'), base = pos('hand_l'), d = at.clone().sub(base).normalize(); const w = base.clone().addScaledVector(d, 0.082); finger.position.copy(h.worldToLocal(w)); h.getWorldQuaternion(qp); finger.quaternion.copy(new Quaternion().setFromUnitVectors(UP, d)).premultiply(qp.invert());
    }
    face.draw(faceAt(clip, tt)); springs(dt); root.updateMatrixWorld(true);
  };
  return { root, bone, pose, face, play: (n) => { clip = n; for (const s of Object.values(spr)) Object.assign(s, { p: null, rx: 0, rz: 0, vx: 0, vz: 0 }), s.v.set(0, 0, 0); }, get clip() { return clip; } };
}
