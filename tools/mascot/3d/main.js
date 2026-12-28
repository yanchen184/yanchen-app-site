import { AmbientLight, DirectionalLight, OrthographicCamera, SRGBColorSpace, Scene, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createActor } from './actor.js';
import { CLIPS } from '../shared/clips.js';

/** 每個動作的站向（弧度）：走路朝畫面右邊，其餘正面略帶角度 */
const YAW = { idle: 0.12, wave: -0.08, walk: 0.85, point: 0.05, jump: 0.1 };
const q = new URLSearchParams(location.search), canvas = document.querySelector('canvas'), film = q.has('film');
const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: film });
gl.setClearColor(0, 0); gl.outputColorSpace = SRGBColorSpace;
const fx = new OutlineEffect(gl, { defaultThickness: 0.0052, defaultColor: [0.0075, 0.006, 0.005] }), scene = new Scene();
// 畫面涵蓋：高 1.31 個身高，跳起來與舉手都裝得下
const cam = new OrthographicCamera(-0.524, 0.524, 1.24, -0.07, -5, 5);
scene.add(new AmbientLight(0xffffff, 2.05)); const sun = new DirectionalLight(0xffffff, 1.25); sun.position.set(-1, 1.7, 2); scene.add(sun);
const actor = createActor(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(q.get('m') || 'mascot.glb')); scene.add(actor.root);
const size = (w, h, d = 1) => { gl.setPixelRatio(d); gl.setSize(w, h, false); };
const show = (yaw) => { actor.root.rotation.y = yaw ?? YAW[actor.clip]; };
window.MASCOT = {
  clips: CLIPS, actor, size,
  play(n) { actor.play(n); show(); for (let i = 0; i < 30; i++) actor.pose((i - 30) / 30); },   // 先跑一秒讓彈簧進入循環狀態
  frame(t, yaw) { show(yaw); actor.pose(t); gl.clear(); fx.render(scene, cam); },
  png: () => canvas.toDataURL('image/png'),
};
if (film) size(2160, 2700); else {
  const fit = () => size(canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, 2)); fit(); addEventListener('resize', fit);
  MASCOT.play(q.get('a') || 'idle'); document.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => MASCOT.play(b.dataset.a); });
  let n = 0, m = performance.now(), last = m; const loop = (t) => { actor.pose(t / 1000, Math.min(0.05, Math.max(0.004, (t - last) / 1000))); last = t; gl.clear(); fx.render(scene, cam); n++; if (t - m > 1000) { MASCOT.fps = n * 1000 / (t - m); n = 0; m = t; } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
document.title = 'ready';
