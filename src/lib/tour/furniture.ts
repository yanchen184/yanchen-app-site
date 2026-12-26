/** 家具模型。每件都以自己的中心為原點，背面朝 +z。 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { sizeOf } from './geometry.ts';
import type { Materials } from './materials.ts';
import type { Furniture } from './types.ts';

type Builder = (g: THREE.Group, w: number, d: number, m: Materials, ceiling: number) => void;
const CORNERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;

function add(g: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}
export const box = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number): THREE.Mesh => add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const soft = (g: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, r = 0.05): THREE.Mesh => add(g, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
export const cyl = (g: THREE.Object3D, top: number, bottom: number, h: number, m: THREE.Material, x: number, y: number, z: number): THREE.Mesh => add(g, new THREE.CylinderGeometry(top, bottom, h, 24), m, x, y, z);
const legs = (g: THREE.Object3D, w: number, d: number, h: number, t: number, m: THREE.Material, inset = 0.06): void => { for (const [a, b] of CORNERS) box(g, t, h, t, m, a * (w / 2 - inset), h / 2, b * (d / 2 - inset)); };

function chair(g: THREE.Object3D, m: Materials, x: number, z: number, turn: number): void {
  const c = new THREE.Group();
  soft(c, 0.44, 0.06, 0.44, m.fabric2, 0, 0.46, 0, 0.02);
  soft(c, 0.42, 0.36, 0.04, m.wood, 0, 0.72, 0.2, 0.02);
  legs(c, 0.44, 0.44, 0.44, 0.035, m.dark, 0.04);
  c.position.set(x, 0, z);
  c.rotation.y = turn;
  g.add(c);
}

const seat = (cushions: number): Builder => (g, w, d, m) => {
  const arm = 0.16;
  soft(g, w, 0.26, d, m.fabric, 0, 0.25, 0);
  soft(g, w, 0.46, 0.22, m.fabric, 0, 0.58, d / 2 - 0.11, 0.08);
  for (const s of [-1, 1]) soft(g, arm, 0.36, d, m.fabric, s * (w / 2 - arm / 2), 0.44, 0, 0.06);
  const each = (w - arm * 2) / cushions;
  for (let i = 0; i < cushions; i++) {
    const x = -w / 2 + arm + each * (i + 0.5);
    soft(g, each - 0.02, 0.15, d - 0.26, m.fabric2, x, 0.44, -0.1, 0.06);
    soft(g, each - 0.06, 0.34, 0.14, m.fabric2, x, 0.68, d / 2 - 0.27, 0.06).rotation.x = 0.18;
  }
  if (cushions > 1) soft(g, 0.4, 0.38, 0.12, m.accent, w / 2 - arm - 0.24, 0.68, d / 2 - 0.42, 0.06).rotation.x = 0.3;
  legs(g, w, d, 0.12, 0.05, m.dark);
};

export const BUILDERS: Readonly<Record<string, Builder>> = {
  sofa: (g, w, d, m, h) => seat(w > 2.3 ? 3 : 2)(g, w, d, m, h),
  armchair: seat(1),
  coffeeTable(g, w, d, m) { soft(g, w, 0.05, d, m.wood, 0, 0.4, 0, 0.02); legs(g, w, d, 0.38, 0.04, m.dark); box(g, 0.24, 0.03, 0.18, m.accent, w * 0.18, 0.44, 0); },
  tvUnit(g, w, d, m) {
    box(g, w, 0.36, d, m.wood, 0, 0.24, 0);
    for (const s of [-1, 0, 1]) box(g, w / 3 - 0.02, 0.3, 0.015, m.white, (s * w) / 3, 0.24, -d / 2 - 0.005);
    const tv = Math.min(1.45, w - 0.2);
    soft(g, tv, tv * 0.57, 0.04, m.screen, 0, 1.15, d / 2 - 0.05, 0.01);
  },
  rug(g, w, d, m) { soft(g, w, 0.016, d, m.rug, 0, 0.008, 0, 0.007).castShadow = false; },
  plant(g, _w, _d, m) {
    cyl(g, 0.19, 0.14, 0.36, m.white, 0, 0.18, 0);
    cyl(g, 0.02, 0.025, 0.6, m.wood, 0, 0.6, 0);
    for (let i = 0; i < 16; i++) {
      const leaf = add(g, new THREE.SphereGeometry(0.15, 10, 8), m.leaf, Math.cos(i * 2.4) * 0.2, 0.72 + i * 0.045, Math.sin(i * 2.4) * 0.2);
      leaf.scale.set(1, 0.25, 0.55);
      leaf.rotation.set(0.5, -i * 2.4, 0.5);
    }
  },
  floorLamp(g, _w, _d, m) { cyl(g, 0.15, 0.15, 0.03, m.dark, 0, 0.015, 0); cyl(g, 0.012, 0.012, 1.45, m.dark, 0, 0.74, 0); cyl(g, 0.14, 0.2, 0.28, m.glow, 0, 1.55, 0).castShadow = false; },
  diningTable(g, w, d, m) {
    soft(g, w, 0.05, d, m.wood, 0, 0.74, 0, 0.02);
    legs(g, w, d, 0.72, 0.05, m.dark, 0.08);
    for (const s of [-1, 1]) { chair(g, m, (s * w) / 4, -d / 2 - 0.12, Math.PI); chair(g, m, (s * w) / 4, d / 2 + 0.12, 0); }
    cyl(g, 0.1, 0.05, 0.08, m.accent, 0, 0.8, 0);
  },
  pendant(g, _w, _d, m, h) { cyl(g, 0.006, 0.006, h - 1.85, m.dark, 0, (h + 1.85) / 2, 0); cyl(g, 0.08, 0.26, 0.2, m.accent, 0, 1.78, 0); cyl(g, 0.2, 0.2, 0.01, m.glow, 0, 1.675, 0).castShadow = false; },
  counter(g, w, d, m) {
    box(g, w, 0.86, d - 0.04, m.white, 0, 0.43, 0.02);
    box(g, w + 0.02, 0.04, d + 0.02, m.dark, 0, 0.88, 0);
    const doors = Math.round(w / 0.5);
    for (let i = 1; i < doors; i++) box(g, 0.008, 0.78, 0.01, m.dark, -w / 2 + (i * w) / doors, 0.45, -d / 2 + 0.018);
    box(g, 0.6, 0.012, 0.42, m.screen, -w / 4, 0.906, 0);
    box(g, 0.56, 0.012, 0.4, m.metal, w / 4, 0.906, 0);
    cyl(g, 0.012, 0.012, 0.28, m.metal, w / 4, 1.04, 0.22);
    box(g, w, 0.55, 0.015, m.white, 0, 1.18, d / 2 - 0.01);
  },
  fridge(g, w, d, m) { soft(g, w, 1.8, d, m.metal, 0, 0.9, 0, 0.03); box(g, w, 0.01, 0.01, m.dark, 0, 1.2, -d / 2); for (const y of [0.95, 1.42]) box(g, 0.025, 0.3, 0.03, m.dark, w / 2 - 0.07, y, -d / 2 - 0.02); },
  bed(g, w, d, m) {
    soft(g, w, 0.24, d, m.wood, 0, 0.18, 0, 0.03);
    soft(g, w - 0.04, 0.24, d - 0.1, m.white, 0, 0.42, -0.03, 0.08);
    soft(g, w + 0.02, 0.13, d * 0.64, m.fabric2, 0, 0.52, -d * 0.17, 0.06);
    soft(g, w + 0.03, 0.05, d * 0.24, m.accent, 0, 0.585, -d * 0.3, 0.02);
    soft(g, w, 0.95, 0.09, m.fabric, 0, 0.52, d / 2 - 0.045, 0.04);
    for (const x of w > 1.3 ? [-w / 4, w / 4] : [0]) soft(g, Math.min(0.62, w / 2 - 0.06 + (w > 1.3 ? 0 : 0.2)), 0.14, 0.38, m.white, x, 0.6, d / 2 - 0.32, 0.06).rotation.x = -0.15;
  },
  nightstand(g, w, d, m) { soft(g, w, 0.45, d, m.wood, 0, 0.27, 0, 0.02); box(g, w - 0.06, 0.008, 0.01, m.dark, 0, 0.3, -d / 2); cyl(g, 0.05, 0.05, 0.14, m.dark, 0, 0.56, 0); cyl(g, 0.08, 0.12, 0.17, m.glow, 0, 0.71, 0).castShadow = false; },
  wardrobe(g, w, d, m) {
    box(g, w, 2.35, d, m.wood, 0, 1.175, 0);
    const doors = Math.max(2, Math.round(w / 0.55));
    for (let i = 0; i < doors; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / doors;
      box(g, w / doors - 0.012, 2.27, 0.02, m.white, x, 1.18, -d / 2 - 0.01);
      box(g, 0.012, 0.3, 0.02, m.dark, x + (i % 2 ? -1 : 1) * (w / doors / 2 - 0.05), 1.1, -d / 2 - 0.03);
    }
  },
  desk(g, w, d, m) { soft(g, w, 0.04, d, m.wood, 0, 0.74, 0, 0.015); legs(g, w, d, 0.72, 0.04, m.dark); soft(g, 0.56, 0.33, 0.025, m.screen, 0, 1.03, d / 2 - 0.14, 0.01); box(g, 0.04, 0.14, 0.04, m.metal, 0, 0.83, d / 2 - 0.13); chair(g, m, 0, -d / 2 - 0.1, Math.PI); },
  shelf(g, w, d, m) {
    for (const s of [-1, 1]) box(g, 0.03, 1.8, d, m.wood, s * (w / 2 - 0.015), 0.9, 0);
    for (let i = 0; i < 5; i++) {
      const y = 0.05 + i * 0.435;
      box(g, w, 0.03, d, m.wood, 0, y, 0);
      if (i < 4) for (let k = 0; k < 7; k++) box(g, 0.035, 0.2 + ((k * 7 + i * 3) % 5) * 0.02, d * 0.65, [m.accent, m.fabric2, m.dark, m.white][(k + i) % 4], -w / 2 + 0.09 + k * 0.045, y + 0.14, 0);
    }
  },
  cabinet(g, w, d, m) { box(g, w, 0.95, d, m.wood, 0, 0.5, 0); for (const s of [-1, 1]) box(g, w / 2 - 0.015, 0.87, 0.015, m.white, (s * w) / 4, 0.5, -d / 2 - 0.007); cyl(g, 0.05, 0.08, 0.22, m.accent, w * 0.25, 1.08, 0); },
  art(g, w, _d, m) { box(g, w, w * 0.65, 0.03, m.dark, 0, 1.6, 0); box(g, w - 0.05, w * 0.65 - 0.05, 0.01, m.white, 0, 1.6, -0.02); cyl(g, w * 0.16, w * 0.16, 0.006, m.accent, -w * 0.12, 1.62, -0.027).rotation.x = Math.PI / 2; box(g, w * 0.4, w * 0.14, 0.006, m.wood, w * 0.1, 1.6 - w * 0.12, -0.03); },
  shower(g, w, d, m) { box(g, w, 0.05, d, m.white, 0, 0.025, 0); box(g, w, 1.95, 0.012, m.glass, 0, 1.02, -d / 2).castShadow = false; box(g, 0.012, 1.95, d * 0.4, m.glass, -w / 2, 1.02, d * 0.3).castShadow = false; cyl(g, 0.012, 0.012, 1.1, m.metal, 0, 1.55, d / 2 - 0.06); cyl(g, 0.11, 0.11, 0.02, m.metal, 0, 2.08, d / 2 - 0.2); },
  toilet(g, _w, d, m) { soft(g, 0.36, 0.4, d - 0.2, m.white, 0, 0.2, -0.08, 0.1); soft(g, 0.38, 0.04, d - 0.18, m.white, 0, 0.42, -0.08, 0.018); soft(g, 0.38, 0.36, 0.18, m.white, 0, 0.58, d / 2 - 0.09, 0.03); },
  vanity(g, w, d, m) { box(g, w, 0.5, d, m.wood, 0, 0.55, 0); soft(g, w, 0.06, d, m.white, 0, 0.83, 0, 0.02); soft(g, w * 0.6, 0.1, d * 0.6, m.white, 0, 0.9, 0, 0.04); cyl(g, 0.012, 0.012, 0.2, m.metal, 0, 0.98, d / 2 - 0.06); box(g, w, 0.8, 0.02, m.mirror, 0, 1.55, d / 2 - 0.01); },
};

export const FURNITURE_NAMES: Readonly<Record<string, string>> = { sofa: '沙發', armchair: '單人沙發', coffeeTable: '茶几', tvUnit: '電視櫃', rug: '地毯', plant: '盆栽', floorLamp: '立燈', diningTable: '餐桌椅', pendant: '吊燈', counter: '流理台', fridge: '冰箱', bed: '床', nightstand: '床頭櫃', wardrobe: '衣櫃', desk: '書桌', shelf: '書櫃', cabinet: '矮櫃', art: '掛畫', shower: '淋浴間', toilet: '馬桶', vanity: '洗手台' };

/** 「新增家具」清單：沿用室內常見尺寸（公尺） */
export const CATALOG: Readonly<Record<string, { w?: number; d?: number }>> = { sofa: { w: 2.0, d: 0.9 }, armchair: { w: 0.85, d: 0.85 }, coffeeTable: { w: 1.0, d: 0.55 }, diningTable: { w: 1.4, d: 0.8 }, bed: { w: 1.5, d: 2.0 }, wardrobe: { w: 1.6, d: 0.6 }, desk: { w: 1.2, d: 0.6 }, shelf: { w: 0.9, d: 0.35 }, cabinet: { w: 1.0, d: 0.35 }, plant: {}, floorLamp: {} };

export function buildFurniture(f: Furniture, materials: Materials, ceiling: number): THREE.Group {
  const g = new THREE.Group();
  const [w, d] = sizeOf(f);
  BUILDERS[f.type](g, w, d, materials, ceiling);
  g.position.set(f.x, 0, f.z);
  g.rotation.y = -THREE.MathUtils.degToRad(f.rot ?? 0);
  return g;
}
