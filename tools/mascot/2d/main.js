import { ACTS } from '/mascot/acts.js';
import { createActor } from '/mascot/actor.js';
import { MOODS } from '/mascot/face.js';
import { createFilm } from './film.js';
import { createRig } from '/mascot/rig.js';

const q = new URLSearchParams(location.search), canvas = document.querySelector('canvas');
const rig = await createRig(canvas, `/mascot/skins/${q.get('skin') || 'yanchen'}/`), actor = createActor(rig);
const film = createFilm(actor, () => rig.draw(actor.st));
window.MASCOT = { ACTS, MOODS, actor, rig, film };

if (q.has('film')) {
  const [w, h] = [Number(q.get('w')) || 1080, Number(q.get('h')) || 1350], out = document.createElement('canvas'), ctx = out.getContext('2d');
  canvas.width = w * 2; canvas.height = h * 2; out.width = w; out.height = h;
  ctx.imageSmoothingQuality = 'high';
  // 兩倍解析度畫完再縮小，邊緣才乾淨
  MASCOT.shot = () => { ctx.clearRect(0, 0, w, h); ctx.drawImage(canvas, 0, 0, w, h); return out.toDataURL('image/png').slice(22); };
} else {
  const fit = () => { const d = Math.min(devicePixelRatio, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; };
  fit(); addEventListener('resize', fit);
  actor.play(q.get('a') || 'idle', { mood: q.get('m') || 'auto' });
  let last = performance.now();
  const loop = (t) => { actor.pose(t / 1000, Math.min(0.05, Math.max(0.004, (t - last) / 1000))); last = t; rig.draw(actor.st); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
document.title = 'ready';
