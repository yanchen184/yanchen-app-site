/** 牆、窗、門框、地板、天花板與燈。 */
import * as THREE from 'three';
import { box, cyl } from './furniture.ts';
import { WALL_THICKNESS as T, isHorizontal, sortedOpenings, wallFixed, wallSpan } from './geometry.ts';
import { floorMaterial, type Materials } from './materials.ts';
import type { Opening, Plan, Wall } from './types.ts';

export type FloorMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
export interface House { group: THREE.Group; floors: FloorMesh[]; ceilings: THREE.Object3D[]; lights: THREE.PointLight[] }

const FRAME = 0.05;

/** 沿牆方向的方塊：s 是沿牆座標、y 是高度、n 是離牆中線的距離。 */
type WallBox = (s0: number, s1: number, y0: number, y1: number, thick: number, m: THREE.Material, n?: number) => THREE.Mesh | null;

function wallBox(group: THREE.Group, w: Wall): WallBox {
  const fixed = wallFixed(w);
  return (s0, s1, y0, y1, thick, m, n = 0) => {
    if (s1 - s0 < 1e-3 || y1 - y0 < 1e-3) return null;
    const c = (s0 + s1) / 2;
    const y = (y0 + y1) / 2;
    return isHorizontal(w) ? box(group, s1 - s0, y1 - y0, thick, m, c, y, fixed + n) : box(group, thick, y1 - y0, s1 - s0, m, fixed + n, y, c);
  };
}

function frame(put: WallBox, o: Opening, sill: number, head: number, m: THREE.Material): void {
  const t = T + 0.03;
  put(o.from, o.from + FRAME, sill, head, t, m);
  put(o.to - FRAME, o.to, sill, head, t, m);
  put(o.from, o.to, head - FRAME, head, t, m);
}

function windowParts(put: WallBox, o: Opening, sill: number, head: number, m: Materials, inward: number): void {
  frame(put, o, sill, head, m.white);
  put(o.from, o.to, sill, sill + FRAME, T + 0.06, m.white);
  const panes = Math.max(1, Math.round((o.to - o.from) / 0.9));
  for (let i = 1; i < panes; i++) { const s = o.from + ((o.to - o.from) * i) / panes; put(s - 0.02, s + 0.02, sill, head, 0.05, m.white); }
  const glass = put(o.from, o.to, sill, head, 0.015, m.glass);
  if (glass) glass.castShadow = false;
  if (o.to - o.from < 1.2) return;
  const n = inward * (T / 2 + 0.07);
  put(o.from - 0.3, o.to + 0.3, head + 0.1, head + 0.13, 0.03, m.dark, n);
  for (const start of [o.from - 0.28, o.to + 0.02]) for (let i = 0; i < 5; i++) put(start + i * 0.052, start + i * 0.052 + 0.045, 0.04, head + 0.1, i % 2 ? 0.035 : 0.07, m.curtain, n);
}

function buildWall(group: THREE.Group, w: Wall, plan: Plan, m: Materials): void {
  const H = plan.wallHeight;
  const put = wallBox(group, w);
  const [s0, s1] = wallSpan(w);
  const inward = wallFixed(w) < 0.01 ? 1 : -1;
  const solid = (a: number, b: number): void => { put(a, b, 0, H, T, m.wall); put(a, b, 0, 0.08, T + 0.024, m.white); };
  let cursor = s0 - T / 2;
  for (const o of sortedOpenings(w)) {
    solid(cursor, o.from);
    const sill = o.type === 'window' ? (o.sill ?? 0.9) : 0;
    const head = o.head ?? 2.1;
    put(o.from, o.to, head, H, T, m.wall);
    if (o.type === 'window') { put(o.from, o.to, 0, sill, T, m.wall); windowParts(put, o, sill, head, m, inward); }
    if (o.type === 'door') frame(put, o, 0, head, m.wood);
    if (o.type === 'entry') { frame(put, o, 0, head, m.dark); put(o.from + FRAME, o.to - FRAME, 0, head - FRAME, 0.05, m.wood); put(o.to - 0.14, o.to - 0.1, 0.95, 1.2, 0.12, m.metal); }
    cursor = o.to;
  }
  solid(cursor, s1 + T / 2);
}

function plane(w: number, d: number, material: THREE.MeshStandardMaterial, x: number, y: number, z: number, up: boolean): FloorMesh {
  const mesh: FloorMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  mesh.rotation.x = up ? -Math.PI / 2 : Math.PI / 2;
  mesh.position.set(x, y, z);
  return mesh;
}

export function buildHouse(plan: Plan, m: Materials): House {
  const group = new THREE.Group();
  const H = plan.wallHeight;
  for (const w of plan.walls) buildWall(group, w, plan, m);
  const rooms = plan.rooms.map(({ rect: [x0, z0, x1, z1], floor }) => {
    const [w, d, x, z] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
    const f = plane(w, d, floorMaterial(floor), x, 0.001, z, true);
    f.receiveShadow = true;
    f.userData = { kind: floor, size: [w, d] };
    const ceiling = plane(w, d, m.ceiling, x, H, z, false);
    const lamp = cyl(group, 0.16, 0.16, 0.03, m.glow, x, H - 0.02, z);
    lamp.castShadow = false;
    const light = new THREE.PointLight(0xfff1dc, Math.min(8, 2 + w * d * 0.38), 7.5, 1.5);
    light.position.set(x, H - 0.35, z);
    group.add(f, ceiling, light);
    return { f, ceilings: [ceiling, lamp], light };
  });
  return { group, floors: rooms.map((r) => r.f), ceilings: rooms.flatMap((r) => r.ceilings), lights: rooms.map((r) => r.light) };
}
