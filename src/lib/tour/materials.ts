import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ThemeName } from './types.ts';

interface Theme { wall: string; main: [string, string]; bed: [string, string]; tile: [string, string]; fabric: string; fabric2: string; wood: string; dark: string; metal: string; accent: string; rug: string; curtain: string; light: number }

export const THEMES: Readonly<Record<ThemeName, Theme>> = {
  modern: { wall: '#f6f4ef', main: ['#d9c3a2', '#cdb691'], bed: ['#d2bc9b', '#c4ad89'], tile: ['#ecece9', '#cfcfcb'], fabric: '#8b929c', fabric2: '#e3ded5', wood: '#c9a272', dark: '#2f3742', metal: '#c9ccd1', accent: '#46698c', rug: '#c9c2b6', curtain: '#eceae5', light: 0xfff1dc },
  japandi: { wall: '#f1e9dc', main: ['#c89f6d', '#ba8e5b'], bed: ['#d6c1a0', '#c7b088'], tile: ['#e4ddd1', '#c9c0b0'], fabric: '#cdbfa6', fabric2: '#f1eadf', wood: '#ab7b4d', dark: '#5a4632', metal: '#9a8a74', accent: '#7d8f68', rug: '#ded3bd', curtain: '#f0e6d4', light: 0xffe2b8 },
  industrial: { wall: '#b0a99f', main: ['#75604d', '#665342'], bed: ['#7a5f4a', '#69513f'], tile: ['#9a9a98', '#7b7b79'], fabric: '#7a5236', fabric2: '#4a4643', wood: '#6b4a32', dark: '#222426', metal: '#4a4e52', accent: '#b5562c', rug: '#5d5751', curtain: '#6d6a66', light: 0xffd9a8 },
};

export const THEME_LABELS: Readonly<Record<ThemeName, string>> = { modern: '現代', japandi: '日式', industrial: '工業' };

const THEMED = ['wall', 'fabric', 'fabric2', 'wood', 'dark', 'metal', 'accent', 'rug', 'curtain'] as const;
type ThemedKey = (typeof THEMED)[number];
type FixedKey = 'glass' | 'white' | 'ceiling' | 'leaf' | 'screen' | 'glow' | 'mirror';
export type Materials = Record<ThemedKey | FixedKey, THREE.MeshStandardMaterial>;

const TEX = 256;
const ENV_INTENSITY = 0.4;

function canvasTexture(draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = TEX;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function drawPlanks(g: CanvasRenderingContext2D, c1: string, c2: string): void {
  for (let r = 0; r < 8; r++) {
    const off = (r * 83) % TEX;
    g.fillStyle = r % 3 ? c1 : c2;
    g.fillRect(0, r * 32, TEX, 32);
    for (let k = 0; k < 40; k++) {
      g.fillStyle = `rgba(60,35,10,${Math.random() * 0.06})`;
      g.fillRect(Math.random() * TEX, r * 32 + Math.random() * 32, 30 + Math.random() * 60, 1);
    }
    g.fillStyle = 'rgba(0,0,0,.16)';
    g.fillRect(0, r * 32, TEX, 1.2);
    g.fillRect(off, r * 32, 1.2, 32);
  }
}

function drawTiles(g: CanvasRenderingContext2D, c1: string, c2: string): void {
  g.fillStyle = c1;
  g.fillRect(0, 0, TEX, TEX);
  g.strokeStyle = c2;
  g.lineWidth = 2.5;
  for (let i = 0; i <= TEX; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, TEX); g.moveTo(0, i); g.lineTo(TEX, i); g.stroke();
  }
}

function grainTexture(kind: 'plaster' | 'fabric' | 'wood', repeat: number): THREE.CanvasTexture {
  const value = (x: number, y: number): number => {
    if (kind === 'plaster') return 240 + Math.random() * 12;
    if (kind === 'fabric') return 212 + ((x % 4 < 2) !== (y % 4 < 2) ? 18 : 0) + Math.random() * 18;
    return 214 + Math.sin((x + Math.sin(y * 0.012) * 14) * 0.16 + Math.sin(x * 0.021) * 2.2) * 18 + Math.random() * 10;
  };
  const t = canvasTexture((g) => {
    const img = g.createImageData(TEX, TEX);
    for (let i = 0; i < TEX * TEX; i++) {
      const v = Math.min(255, value(i % TEX, Math.floor(i / TEX)));
      img.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(img, 0, 0);
  });
  t.repeat.set(repeat, repeat);
  return t;
}

export function createMaterials(renderer: THREE.WebGLRenderer, scene: THREE.Scene): Materials {
  const std = (p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ envMapIntensity: ENV_INTENSITY, ...p });
  const grain = (kind: 'plaster' | 'fabric' | 'wood', repeat: number, bumpScale: number, roughness: number): THREE.MeshStandardMaterial => {
    const map = grainTexture(kind, repeat);
    return std({ map, bumpMap: map, bumpScale, roughness });
  };
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();
  return {
    wall: grain('plaster', 1.2, 0.4, 0.92), fabric: grain('fabric', 3, 0.8, 0.95), fabric2: grain('fabric', 3, 0.6, 0.95), wood: grain('wood', 1, 0.3, 0.55),
    rug: grain('fabric', 6, 1.2, 1), curtain: grain('fabric', 2, 0.5, 1), dark: std({ roughness: 0.6 }), metal: std({ roughness: 0.3, metalness: 0.6 }), accent: std({ roughness: 0.85 }),
    glass: std({ color: 0xcfe6f5, transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false }), white: std({ color: 0xf7f7f5, roughness: 0.2 }),
    ceiling: std({ color: 0xfbfaf7, roughness: 1 }), leaf: std({ color: 0x5a8450, roughness: 0.9 }), screen: std({ color: 0x0b0d10, roughness: 0.12, metalness: 0.3 }),
    glow: std({ color: 0xfff1d0, emissive: 0xffe2a8, emissiveIntensity: 1.3 }), mirror: std({ color: 0xdfe8ee, roughness: 0.03, metalness: 1, envMapIntensity: 1 }),
  };
}

export const floorMaterial = (kind: 'main' | 'bed' | 'tile'): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ roughness: kind === 'tile' ? 0.3 : 0.5, envMapIntensity: ENV_INTENSITY });

/** 把風格色票套到共用材質；同一份材質被所有家具引用，換色只在這裡做一次。 */
export function paintTheme(name: ThemeName, materials: Materials, floors: readonly THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>[], lights: readonly THREE.PointLight[]): void {
  const theme = THEMES[name];
  for (const key of THEMED) materials[key].color.set(theme[key]);
  for (const floor of floors) {
    const { kind, size } = floor.userData as { kind: 'main' | 'bed' | 'tile'; size: [number, number] };
    const t = canvasTexture((g) => (kind === 'tile' ? drawTiles : drawPlanks)(g, ...theme[kind]));
    t.repeat.set(size[0] / 2, size[1] / 2);
    floor.material.map?.dispose();
    floor.material.map = t;
    floor.material.needsUpdate = true;
  }
  for (const light of lights) light.color.setHex(theme.light);
}
