import { NO_COLLIDE, footprint, type Segment } from './geometry.ts';
import type { Furniture, Plan } from './types.ts';

const PAD = 18;
const FOV = 0.55;

export function drawMinimap(canvas: HTMLCanvasElement, plan: Plan, walls: readonly Segment[], furniture: readonly Furniture[], me: { x: number; z: number; yaw: number }): void {
  const g = canvas.getContext('2d')!;
  const s = Math.min((canvas.width - PAD * 2) / plan.size[0], (canvas.height - PAD * 2) / plan.size[1]);
  const ox = (canvas.width - plan.size[0] * s) / 2;
  const oy = (canvas.height - plan.size[1] * s) / 2;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#e3e6e9';
  for (const f of furniture) {
    if (NO_COLLIDE.has(f.type)) continue;
    const b = footprint(f);
    g.fillRect(ox + b.x0 * s, oy + b.z0 * s, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s);
  }
  g.strokeStyle = '#2a3038';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  for (const w of walls) { g.moveTo(ox + w.ax * s, oy + w.az * s); g.lineTo(ox + w.bx * s, oy + w.bz * s); }
  g.stroke();
  const [x, y, facing] = [ox + me.x * s, oy + me.z * s, -me.yaw - Math.PI / 2];
  g.fillStyle = 'rgba(224,122,0,.28)';
  g.beginPath(); g.moveTo(x, y); g.arc(x, y, 52, facing - FOV, facing + FOV); g.fill();
  g.fillStyle = '#e07a00';
  g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
}
