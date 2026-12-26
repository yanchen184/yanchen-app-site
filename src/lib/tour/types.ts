export type OpeningType = 'window' | 'door' | 'open' | 'entry';

export interface Opening {
  from: number;
  to: number;
  type: OpeningType;
  sill?: number;
  head?: number;
}

export interface Wall {
  a: [number, number];
  b: [number, number];
  openings?: Opening[];
}

export interface Room {
  id: string;
  name: string;
  /** [x0, z0, x1, z1]，單位公尺 */
  rect: [number, number, number, number];
  floor: 'main' | 'bed' | 'tile';
}

export interface Furniture {
  type: string;
  x: number;
  z: number;
  w?: number;
  d?: number;
  /** 家具背面朝向：0 南、90 西、180 北、270 東 */
  rot?: number;
}

export interface Plan {
  title: string;
  /** [寬, 深]，單位公尺；原點在外框左上角，x 向右、z 向下 */
  size: [number, number];
  wallHeight: number;
  theme?: ThemeName;
  start: { x: number; z: number; yaw: number };
  walls: Wall[];
  rooms: Room[];
  furniture: Furniture[];
}

export type ThemeName = 'modern' | 'japandi' | 'industrial';
export type Point = readonly [number, number];
