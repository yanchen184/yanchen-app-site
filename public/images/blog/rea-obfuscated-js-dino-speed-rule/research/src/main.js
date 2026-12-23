import { createGame, tick, jump } from './game.js';

let state = createGame();
document.addEventListener('keydown', (e) => { if (e.code === 'Space') state = jump(state); });
function loop() {
  state = tick(state);
  document.getElementById('score').textContent = Math.floor(state.distance / 40);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
