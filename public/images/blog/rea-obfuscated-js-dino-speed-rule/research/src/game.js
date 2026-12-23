import { RUNNER_CONFIG } from './config.js';
import { nextSpeed, applyGravity } from './physics.js';

export function createGame() {
  return { speed: RUNNER_CONFIG.INITIAL_SPEED, distance: 0, trex: { y: 0, vy: 0 }, frames: 0 };
}

export function tick(state) {
  const speed = nextSpeed(state.speed);
  return { ...state, speed, distance: state.distance + speed, trex: applyGravity(state.trex), frames: state.frames + 1 };
}

export function jump(state) {
  if (state.trex.y !== 0) return state;
  return { ...state, trex: { ...state.trex, vy: RUNNER_CONFIG.JUMP_VELOCITY } };
}
