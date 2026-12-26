/** 平面圖的純幾何計算：碰撞、走動路線、格局檢查。瀏覽器與 Node 腳本共用，不依賴 three.js。 */
import type { Furniture, Opening, Plan, Point, Room, Wall } from './types.ts';

export const WALL_THICKNESS = 0.14;
const BODY_RADIUS = 0.22;
const CELL = 0.1;

export interface Segment { ax: number; az: number; bx: number; bz: number }
export interface Box { x0: number; x1: number; z0: number; z1: number }

export const NO_COLLIDE: ReadonlySet<string> = new Set(['rug', 'pendant', 'art']);
const DEFAULT_SIZE: Readonly<Record<string, readonly [number, number]>> = {
  plant: [0.45, 0.45], floorLamp: [0.35, 0.35], nightstand: [0.45, 0.42], toilet: [0.4, 0.7], pendant: [0.5, 0.5], art: [0.9, 0.05],
};
/** 餐桌含椅子時，前後各多佔的深度 */
const CHAIR_DEPTH = 0.4;

export const sizeOf = (f: Furniture): readonly [number, number] => {
  const [w, d] = DEFAULT_SIZE[f.type] ?? [0.5, 0.5];
  return [f.w ?? w, f.d ?? d];
};

export function footprint(f: Furniture): Box {
  const [w, d0] = sizeOf(f);
  const d = f.type === 'diningTable' ? d0 + CHAIR_DEPTH * 2 : d0;
  const straight = Math.round((f.rot ?? 0) / 90) % 2 === 0;
  const hw = (straight ? w : d) / 2;
  const hd = (straight ? d : w) / 2;
  return { x0: f.x - hw, x1: f.x + hw, z0: f.z - hd, z1: f.z + hd };
}

export const isHorizontal = (w: Wall): boolean => w.a[1] === w.b[1];
export const wallSpan = (w: Wall): [number, number] => (isHorizontal(w) ? [w.a[0], w.b[0]] : [w.a[1], w.b[1]]);
export const wallFixed = (w: Wall): number => (isHorizontal(w) ? w.a[1] : w.a[0]);
export const sortedOpenings = (w: Wall): Opening[] => [...(w.openings ?? [])].sort((p, q) => p.from - q.from);
const isPassable = (o: Opening): boolean => o.type === 'door' || o.type === 'open';

export function wallSegments(plan: Plan): Segment[] {
  return plan.walls.flatMap((w) => {
    const fixed = wallFixed(w);
    const [start, end] = wallSpan(w);
    const seg = (s: number, e: number): Segment =>
      isHorizontal(w) ? { ax: s, az: fixed, bx: e, bz: fixed } : { ax: fixed, az: s, bx: fixed, bz: e };
    const gaps = sortedOpenings(w).filter(isPassable);
    const starts = [start, ...gaps.map((o) => o.to)];
    const ends = [...gaps.map((o) => o.from), end];
    return starts.map((s, i) => [s, ends[i]] as const).filter(([s, e]) => e - s > 1e-6).map(([s, e]) => seg(s, e));
  });
}

function segmentDistance(px: number, pz: number, s: Segment): number {
  const dx = s.bx - s.ax;
  const dz = s.bz - s.az;
  const t = Math.max(0, Math.min(1, ((px - s.ax) * dx + (pz - s.az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (s.ax + t * dx), pz - (s.az + t * dz));
}

export type FreeTest = (x: number, z: number) => boolean;

export function makeFreeTest(segments: readonly Segment[], solids: readonly Box[]): FreeTest {
  const reach = BODY_RADIUS + WALL_THICKNESS / 2;
  return (x, z) =>
    segments.every((s) => segmentDistance(x, z, s) > reach) &&
    solids.every((b) => x < b.x0 - BODY_RADIUS || x > b.x1 + BODY_RADIUS || z < b.z0 - BODY_RADIUS || z > b.z1 + BODY_RADIUS);
}

export const solidsOf = (furniture: readonly Furniture[]): Box[] => furniture.filter((f) => !NO_COLLIDE.has(f.type)).map(footprint);

export class NavGrid {
  readonly cols: number;
  readonly rows: number;
  private readonly open: Uint8Array;
  private readonly free: FreeTest;

  constructor(size: readonly [number, number], free: FreeTest) {
    this.free = free;
    this.cols = Math.round(size[0] / CELL) + 1;
    this.rows = Math.round(size[1] / CELL) + 1;
    this.open = new Uint8Array(this.cols * this.rows);
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) this.open[r * this.cols + c] = free(c * CELL, r * CELL) ? 1 : 0;
  }

  private point(i: number): Point { return [(i % this.cols) * CELL, Math.floor(i / this.cols) * CELL]; }

  nearest(x: number, z: number, accept: (p: Point) => boolean = () => true): number {
    let best = -1;
    let bestD = Infinity;
    for (let i = 0; i < this.open.length; i++) {
      if (!this.open[i]) continue;
      const p = this.point(i);
      const d = Math.hypot(p[0] - x, p[1] - z);
      if (d < bestD && accept(p)) { best = i; bestD = d; }
    }
    return best;
  }

  /** 從一格往外走，回傳每格的前一格；-1 代表走不到。 */
  flood(from: number): Int32Array {
    const prev = new Int32Array(this.open.length).fill(-1);
    if (from < 0) return prev;
    prev[from] = from;
    const queue = [from];
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head];
      const c = i % this.cols;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = i + dc + dr * this.cols;
        if (c + dc < 0 || c + dc >= this.cols || j < 0 || j >= this.open.length || !this.open[j] || prev[j] !== -1) continue;
        prev[j] = i;
        queue.push(j);
      }
    }
    return prev;
  }

  private clear(a: Point, b: Point): boolean {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
    for (let k = 1; k < n; k++) if (!this.free(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)) return false;
    return true;
  }

  path(from: Point, to: Point): Point[] {
    const start = this.nearest(...from);
    const goal = this.nearest(...to);
    const prev = this.flood(start);
    if (goal < 0 || prev[goal] === -1) return [];
    const cells: Point[] = [];
    for (let i = goal; i !== start; i = prev[i]) cells.unshift(this.point(i));
    const route: Point[] = [this.point(start)];
    for (let k = 0; k < cells.length; ) {
      let far = k;
      for (let j = cells.length - 1; j > k; j--) if (this.clear(route[route.length - 1], cells[j])) { far = j; break; }
      route.push(cells[far]);
      k = far + 1;
    }
    return route;
  }

  roomSpot(room: Room, reachable?: Int32Array): Point | null {
    const [x0, z0, x1, z1] = room.rect;
    const inside = (p: Point): boolean => p[0] > x0 + 0.1 && p[0] < x1 - 0.1 && p[1] > z0 + 0.1 && p[1] < z1 - 0.1;
    const ok = (p: Point): boolean => inside(p) && (!reachable || reachable[Math.round(p[1] / CELL) * this.cols + Math.round(p[0] / CELL)] !== -1);
    const i = this.nearest((x0 + x1) / 2, (z0 + z1) / 2, ok);
    return i < 0 ? null : this.point(i);
  }
}

export interface TourStop { room: Room; path: Point[] }

/** 從起點出發，每次走到最近的下一間，直到走完所有房間。 */
export function planTour(plan: Plan, grid: NavGrid): TourStop[] {
  const stops: TourStop[] = [];
  let here: Point = [plan.start.x, plan.start.z];
  let left = [...plan.rooms];
  const reachable = grid.flood(grid.nearest(...here));
  while (left.length) {
    const options = left.flatMap((room) => {
      const spot = grid.roomSpot(room, reachable);
      const path = spot ? grid.path(here, spot) : [];
      return path.length ? [{ room, path, length: pathLength(path) }] : [];
    });
    if (!options.length) break;
    const next = options.reduce((a, b) => (b.length < a.length ? b : a));
    stops.push({ room: next.room, path: next.path });
    here = next.path[next.path.length - 1];
    left = left.filter((r) => r !== next.room);
  }
  return stops;
}

const pathLength = (p: readonly Point[]): number => p.slice(1).reduce((sum, q, i) => sum + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const overlap = (a: Box, b: Box): number => Math.min(Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0));
const DOOR_CLEARANCE = 0.3;
const TOUCH_TOLERANCE = 0.03;

function checkWalls(plan: Plan): string[] {
  const [W, D] = plan.size;
  return plan.walls.flatMap((w, i) => {
    const label = `牆 ${i} (${w.a}→${w.b})`;
    if (w.a[0] !== w.b[0] && w.a[1] !== w.b[1]) return [`${label}：不是水平或垂直牆`];
    const [s, e] = wallSpan(w);
    const errors = s < e ? [] : [`${label}：起點要小於終點`];
    if ([w.a, w.b].some(([x, z]) => x < 0 || x > W || z < 0 || z > D)) errors.push(`${label}：超出外框`);
    sortedOpenings(w).forEach((o, k, all) => {
      if (o.from < s || o.to > e || o.from >= o.to) errors.push(`${label}：開口 ${o.from}–${o.to} 不在牆上`);
      if (k && all[k - 1].to > o.from) errors.push(`${label}：開口 ${o.from} 與前一個重疊`);
    });
    return errors;
  });
}

function checkFurniture(plan: Plan): string[] {
  const segments = wallSegments(plan);
  const solid = plan.furniture.filter((f) => !NO_COLLIDE.has(f.type));
  const doors = plan.walls.flatMap((w) => sortedOpenings(w).filter((o) => isPassable(o) || o.type === 'entry').map((o): Box => {
    const f = wallFixed(w);
    return isHorizontal(w)
      ? { x0: o.from, x1: o.to, z0: f - DOOR_CLEARANCE, z1: f + DOOR_CLEARANCE }
      : { x0: f - DOOR_CLEARANCE, x1: f + DOOR_CLEARANCE, z0: o.from, z1: o.to };
  }));
  return solid.flatMap((f, i) => {
    const box = footprint(f);
    const label = `${f.type} (${f.x}, ${f.z})`;
    const errors: string[] = [];
    if (box.x0 < 0 || box.z0 < 0 || box.x1 > plan.size[0] || box.z1 > plan.size[1]) errors.push(`${label}：超出外框`);
    if (segments.some((s) => crosses(box, s))) errors.push(`${label}：卡進牆裡`);
    if (doors.some((d) => overlap(box, d) > TOUCH_TOLERANCE)) errors.push(`${label}：擋到門`);
    for (const other of solid.slice(i + 1)) if (overlap(box, footprint(other)) > TOUCH_TOLERANCE) errors.push(`${label}：與 ${other.type} (${other.x}, ${other.z}) 重疊`);
    return errors;
  });
}

function crosses(b: Box, s: Segment): boolean {
  const m = 0.02;
  return s.az === s.bz
    ? s.az > b.z0 + m && s.az < b.z1 - m && s.bx > b.x0 + m && s.ax < b.x1 - m
    : s.ax > b.x0 + m && s.ax < b.x1 - m && s.bz > b.z0 + m && s.az < b.z1 - m;
}

function checkRooms(plan: Plan): string[] {
  const [W, D] = plan.size;
  const area = plan.rooms.reduce((sum, { rect: [x0, z0, x1, z1] }) => sum + (x1 - x0) * (z1 - z0), 0);
  const errors = Math.abs(area - W * D) > W * D * 0.02 ? [`房間總面積 ${area.toFixed(1)} m² 與外框 ${(W * D).toFixed(1)} m² 差超過 2%`] : [];
  const free = makeFreeTest(wallSegments(plan), solidsOf(plan.furniture));
  if (!free(plan.start.x, plan.start.z)) errors.push('起點站不住：在牆或家具裡');
  const reached = new Set(planTour(plan, new NavGrid(plan.size, free)).map((s) => s.room));
  return [...errors, ...plan.rooms.filter((r) => !reached.has(r)).map((r) => `走不到：${r.name}`)];
}

/** 回傳所有問題；空陣列代表格局可以交付。 */
export function validatePlan(plan: Plan): string[] {
  const wallErrors = checkWalls(plan);
  return wallErrors.length ? wallErrors : [...checkFurniture(plan), ...checkRooms(plan)];
}
