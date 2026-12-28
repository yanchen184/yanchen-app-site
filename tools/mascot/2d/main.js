import { CLIPS } from '../shared/clips.js';
import { createActor } from './actor.js';
import { createRig } from './rig.js';

const q = new URLSearchParams(location.search), canvas = document.querySelector('canvas'), rig = await createRig(canvas, './'), actor = createActor(rig);
const size = (w, h) => { canvas.width = w; canvas.height = h; };
window.MASCOT = { clips: CLIPS, actor, rig, size, play: actor.play, frame(t) { actor.pose(t); rig.draw(actor.st); }, png: () => canvas.toDataURL('image/png') };
if (q.has('film')) size(2160, 2700); else {
  const fit = () => { const d = Math.min(devicePixelRatio, 2); size(canvas.clientWidth * d, canvas.clientHeight * d); }; fit(); addEventListener('resize', fit);
  MASCOT.play(q.get('a') || 'idle'); document.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => MASCOT.play(b.dataset.a); });
  let n = 0, m = performance.now(), last = m; const loop = (t) => { actor.pose(t / 1000, Math.min(0.05, Math.max(0.004, (t - last) / 1000))); last = t; rig.draw(actor.st); n++; if (t - m > 1000) { MASCOT.fps = n * 1000 / (t - m); n = 0; m = t; } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
document.title = 'ready';
