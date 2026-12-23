import { RUNNER_CONFIG } from './config.js';

export function nextSpeed(speed) {
  if (speed < RUNNER_CONFIG.MAX_SPEED) {
    return Math.min(RUNNER_CONFIG.MAX_SPEED, speed + RUNNER_CONFIG.ACCELERATION);
  }
  return speed;
}

export function applyGravity(trex) {
  const vy = trex.vy + RUNNER_CONFIG.GRAVITY;
  return { ...trex, vy, y: Math.min(0, trex.y + vy) };
}

export function obstacleGap(speed) {
  return Math.round(speed * 60 * RUNNER_CONFIG.GAP_COEFFICIENT);
}
