import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BUILDERS, CATALOG, FURNITURE_NAMES, buildFurniture } from './furniture.ts';
import { NavGrid, NO_COLLIDE, footprint, makeFreeTest, planTour, solidsOf, wallSegments, type FreeTest } from './geometry.ts';
import { buildHouse } from './house.ts';
import { decodeLayout, encodeLayout } from './layout-link.ts';
import { createMaterials, paintTheme } from './materials.ts';
import { drawMinimap } from './minimap.ts';
import { bindGyro, bindKeys, bindStick } from './input.ts';
import type { Furniture, Plan, Point, ThemeName } from './types.ts';
import { markActive, renderUi, type TourOptions } from './ui.ts';

const EYE = 1.55;
const WALK_SPEED = 2.1;
const LOOK_SPEED = 0.0042;
const MAX_PITCH = 1.1;
const TAP_SLOP = 8;
const LOOK_AROUND_SECONDS = 3.2;

type Mode = 'walk' | 'doll';
interface Item { f: Furniture; g: THREE.Group }
interface Leg { points: Point[]; pause: boolean }

const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const clampPitch = (p: number): number => Math.max(-MAX_PITCH, Math.min(MAX_PITCH, p));

export function mountTour(root: HTMLElement, plan: Plan, options: TourOptions = {}) {
  const ui = renderUi(root, plan, options);
  const { canvas, el } = ui;
  const [W, D] = plan.size;
  const center = new THREE.Vector3(W / 2, 0, D / 2);
  const span = Math.max(W, D);

  /* ---------- 場景 ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const coarse = matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.75 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#cfdde8');
  const camera = new THREE.PerspectiveCamera(68, 1, 0.05, 200);
  scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x9a8a76, 0.75));
  const sun = new THREE.DirectionalLight(0xfff0da, 2.0);
  sun.position.set(center.x - span * 0.45, span * 1.1, center.z - span * 0.75);
  sun.target.position.copy(center);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, far: span * 4 });
  scene.add(sun, sun.target);

  const materials = createMaterials(renderer, scene);
  const house = buildHouse(plan, materials);
  scene.add(house.group);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(span * 6, 48), new THREE.MeshStandardMaterial({ color: '#c3cbd0', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(center.x, -0.02, center.z);
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------- 家具 ---------- */
  const segments = wallSegments(plan);
  let items: Item[] = [];
  let free: FreeTest = () => true;
  let grid: NavGrid;
  const refreshObstacles = (): void => {
    free = makeFreeTest(segments, solidsOf(items.map((i) => i.f)));
    grid = new NavGrid(plan.size, free);
    renderer.shadowMap.needsUpdate = true;
  };
  const place = (f: Furniture): Item => {
    const g = buildFurniture(f, materials, plan.wallHeight);
    house.group.add(g);
    return { f, g };
  };
  const loadFurniture = (list: readonly Furniture[]): void => {
    for (const { g } of items) house.group.remove(g);
    items = list.map((f) => place({ ...f }));
    refreshObstacles();
  };

  /* ---------- 狀態 ---------- */
  const state = { mode: 'walk' as Mode, theme: plan.theme ?? ('modern' as ThemeName), x: plan.start.x, z: plan.start.z, yaw: plan.start.yaw, pitch: 0, touring: false };
  let legs: Leg[] = [];
  let pause = 0;
  const stopWalking = (): void => { legs = []; pause = 0; state.touring = false; el('tour').classList.remove('on'); el('tour').textContent = '自動導覽'; };

  const orbit = new OrbitControls(camera, canvas);
  orbit.enableDamping = true;
  orbit.maxPolarAngle = Math.PI * 0.46;
  orbit.minDistance = 3;
  orbit.maxDistance = span * 3;

  function frameDoll(): void {
    const portrait = camera.aspect < 1;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const distance = Math.max((D * 0.9) / 2 / tan, W / 2 / (tan * camera.aspect)) * (portrait ? 1.15 : 1.42) + plan.wallHeight;
    const direction = new THREE.Vector3(portrait ? 0 : -0.14, 2.3, 0.75).normalize();
    orbit.target.copy(center);
    camera.position.copy(center).addScaledVector(direction, distance);
    orbit.update();
  }
  function setMode(mode: Mode): void {
    state.mode = mode;
    const doll = mode === 'doll';
    orbit.enabled = doll;
    camera.fov = doll ? 50 : camera.aspect < 1 ? 78 : 68;
    camera.updateProjectionMatrix();
    house.ceilings.forEach((c) => { c.visible = !doll; });
    el('rooms').hidden = doll;
    el('edit').hidden = !doll;
    el('stick').hidden = doll;
    markActive(el('modes'), 'mode', mode);
    stopWalking();
    if (doll) { gyro.stop(); frameDoll(); ui.hint(coarse ? '單指旋轉、雙指縮放；按住家具可以拖走' : '拖曳旋轉、滾輪縮放；按住家具可以拖走'); } else select(null);
  }
  function setTheme(theme: ThemeName): void {
    state.theme = theme;
    paintTheme(theme, materials, house.floors, house.lights);
    markActive(el('themes'), 'theme', theme);
  }

  /* ---------- 走動 ---------- */
  const step = (dx: number, dz: number): void => {
    if (free(state.x + dx, state.z)) state.x += dx;
    if (free(state.x, state.z + dz)) state.z += dz;
  };
  const here = (): Point => [state.x, state.z];
  function walkTo(target: Point): void {
    stopWalking();
    const points = grid.path(here(), target);
    if (points.length) legs = [{ points, pause: false }];
    else ui.hint('那裡被家具或牆擋住了');
  }
  function walkToRoom(id: string): void {
    const room = plan.rooms.find((r) => r.id === id);
    const spot = room && grid.roomSpot(room, grid.flood(grid.nearest(...here())));
    if (spot) walkTo(spot);
    else ui.hint('這個房間目前走不進去，試著移開門口的家具');
  }
  function toggleTour(): void {
    if (state.touring) { stopWalking(); return; }
    setMode('walk');
    const from: Plan = { ...plan, start: { ...plan.start, x: state.x, z: state.z } };
    legs = planTour(from, grid).map((s) => ({ points: s.path, pause: true }));
    state.touring = legs.length > 0;
    el('tour').classList.toggle('on', state.touring);
    el('tour').textContent = '停止導覽';
  }
  function followRoute(dt: number): void {
    if (pause > 0) { pause -= dt; state.yaw += (dt * Math.PI * 1.1) / LOOK_AROUND_SECONDS; return; }
    const leg = legs[0];
    if (!leg) { if (state.touring) stopWalking(); return; }
    const target = leg.points[0];
    if (!target) { if (leg.pause) pause = LOOK_AROUND_SECONDS; legs = legs.slice(1); return; }
    const [dx, dz] = [target[0] - state.x, target[1] - state.z];
    const distance = Math.hypot(dx, dz);
    const move = Math.min(distance, dt * 1.35);
    if (distance > 0.02) {
      state.x += (dx / distance) * move;
      state.z += (dz / distance) * move;
      if (!gyro.active && distance > 0.15) state.yaw += wrapAngle(Math.atan2(-dx, -dz) - state.yaw) * Math.min(1, dt * 3.2);
      state.pitch *= gyro.active ? 1 : 0.96;
    }
    if (distance - move < 0.02) legs = [{ ...leg, points: leg.points.slice(1) }, ...legs.slice(1)];
  }

  /* ---------- 選取與擺放 ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const outline = new THREE.BoxHelper(new THREE.Object3D(), 0xffb020);
  outline.visible = false;
  scene.add(outline);
  let selected: Item | null = null;

  const aim = (e: PointerEvent): void => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  };
  const floorHit = (): THREE.Vector3 | null => ray.ray.intersectPlane(floorPlane, new THREE.Vector3());
  function pickItem(): Item | null {
    const hit = ray.intersectObjects(house.group.children, true).find((h) => h.object.visible && (h.object as THREE.Mesh).material !== materials.glass);
    if (!hit) return null;
    return items.find(({ g }) => { let o: THREE.Object3D | null = hit.object; while (o && o !== g) o = o.parent; return o === g; }) ?? null;
  }
  function select(item: Item | null): void {
    selected = item;
    outline.visible = item !== null;
    if (item) outline.setFromObject(item.g);
    el('sel').textContent = item ? FURNITURE_NAMES[item.f.type] : '點一件家具';
    el('rotate').disabled = el('remove').disabled = item === null;
  }
  function moveItem(item: Item, x: number, z: number): void {
    const b = footprint(item.f);
    const [hw, hd] = [(b.x1 - b.x0) / 2, (b.z1 - b.z0) / 2];
    item.f = { ...item.f, x: Math.max(hw, Math.min(W - hw, x)), z: Math.max(hd, Math.min(D - hd, z)) };
    item.g.position.set(item.f.x, 0, item.f.z);
    outline.setFromObject(item.g);
  }
  function rotateSelected(): void {
    if (!selected) return;
    selected.f = { ...selected.f, rot: ((selected.f.rot ?? 0) + 90) % 360 };
    selected.g.rotation.y = -THREE.MathUtils.degToRad(selected.f.rot!);
    moveItem(selected, selected.f.x, selected.f.z);
    refreshObstacles();
  }
  function removeSelected(): void {
    if (!selected) return;
    house.group.remove(selected.g);
    items = items.filter((i) => i !== selected);
    select(null);
    refreshObstacles();
  }
  function addItem(type: string): void {
    const item = place({ type, ...CATALOG[type], x: center.x, z: center.z, rot: 0 });
    items = [...items, item];
    refreshObstacles();
    select(item);
  }
  async function shareLayout(): Promise<void> {
    const url = `${location.href.split('#')[0]}${encodeLayout(items.map((i) => i.f))}`;
    history.replaceState(null, '', url);
    try { await navigator.clipboard.writeText(url); ui.hint('已複製。打開這個連結會看到你現在的擺法'); } catch { ui.hint('擺法已存進網址列，複製網址就能分享'); }
  }

  /* ---------- 指標操作 ---------- */
  let look: { x: number; y: number; moved: number } | null = null;
  let grab: { item: Item; dx: number; dz: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus({ preventScroll: true });
    if (state.mode === 'walk') { canvas.setPointerCapture(e.pointerId); look = { x: e.clientX, y: e.clientY, moved: 0 }; return; }
    if (!e.isPrimary) return;
    aim(e);
    const item = pickItem();
    select(item);
    const p = item && floorHit();
    if (!item || !p) return;
    orbit.enabled = false;
    canvas.setPointerCapture(e.pointerId);
    grab = { item, dx: item.f.x - p.x, dz: item.f.z - p.z };
  }, { capture: true });
  canvas.addEventListener('pointermove', (e) => {
    if (grab) { aim(e); const p = floorHit(); if (p) moveItem(grab.item, p.x + grab.dx, p.z + grab.dz); return; }
    if (!look) return;
    const [dx, dy] = [e.clientX - look.x, e.clientY - look.y];
    look = { x: e.clientX, y: e.clientY, moved: look.moved + Math.abs(dx) + Math.abs(dy) };
    if (look.moved > TAP_SLOP && legs.length) stopWalking();
    state.yaw += dx * LOOK_SPEED;
    state.pitch = clampPitch(state.pitch + dy * LOOK_SPEED);
    gyro.rebase();
  });
  const release = (e: PointerEvent): void => {
    if (grab) { grab = null; refreshObstacles(); }
    if (state.mode === 'doll') orbit.enabled = true;
    if (look && look.moved <= TAP_SLOP && e.type === 'pointerup') {
      aim(e);
      const hit = ray.intersectObjects(house.group.children, true)[0];
      if (hit && hit.point.y < 0.05) walkTo([hit.point.x, hit.point.z]);
    }
    look = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const keys = bindKeys(() => { if (legs.length) stopWalking(); });
  const stick = bindStick(el('stick'), () => { if (legs.length) stopWalking(); });
  const gyro = bindGyro(state, clampPitch, (active, message) => {
    el('gyro').classList.toggle('on', active);
    el('gyro').setAttribute('aria-pressed', String(active));
    if (message) ui.hint(message);
  });

  el('modes').addEventListener('click', (e) => { const m = (e.target as HTMLElement).dataset.mode; if (m) setMode(m as Mode); });
  el('themes').addEventListener('click', (e) => { const t = (e.target as HTMLElement).dataset.theme; if (t) setTheme(t as ThemeName); });
  el('rooms').addEventListener('click', (e) => { const r = (e.target as HTMLElement).dataset.room; if (r) walkToRoom(r); });
  el('tour').addEventListener('click', toggleTour);
  el('gyro').addEventListener('click', () => { if (state.mode !== 'walk') setMode('walk'); void gyro.toggle(); });
  el('rotate').addEventListener('click', rotateSelected);
  el('remove').addEventListener('click', removeSelected);
  el('reset').addEventListener('click', () => { select(null); loadFurniture(plan.furniture); });
  el('share').addEventListener('click', () => void shareLayout());
  el<HTMLSelectElement>('catalog').addEventListener('change', (e) => { const s = e.target as HTMLSelectElement; if (s.value) addItem(s.value); s.value = ''; });
  el('swap').addEventListener('click', () => {
    const img = el<HTMLImageElement>('plan');
    img.hidden = !img.hidden;
    el('mini').hidden = !img.hidden;
    el('swap').textContent = img.hidden ? '看原始平面圖' : '看目前位置';
  });

  /* ---------- 迴圈 ---------- */
  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = root;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = state.mode === 'doll' ? 50 : camera.aspect < 1 ? 78 : 68;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);

  let roomId = '';
  let last = performance.now();
  function frame(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (state.mode === 'walk') {
      followRoute(dt);
      const forward = keys.forward() + stick.forward;
      const strafe = keys.strafe() + stick.strafe;
      if (forward || strafe) {
        const scale = (WALK_SPEED * dt) / Math.max(1, Math.hypot(forward, strafe));
        const [sin, cos] = [Math.sin(state.yaw), Math.cos(state.yaw)];
        step((-sin * forward + cos * strafe) * scale, (-cos * forward - sin * strafe) * scale);
      }
      camera.position.set(state.x, EYE, state.z);
      camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
      const room = plan.rooms.find(({ rect: [x0, z0, x1, z1] }) => state.x >= x0 && state.x <= x1 && state.z >= z0 && state.z <= z1);
      if (room && room.id !== roomId) { roomId = room.id; markActive(el('rooms'), 'room', roomId); }
    } else orbit.update();
    if (!el('mini').hidden) drawMinimap(el<HTMLCanvasElement>('mini'), plan, segments, items.map((i) => i.f), state);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  const shared = decodeLayout(location.hash, plan.size, (type) => type in BUILDERS);
  loadFurniture(shared ?? plan.furniture);
  setTheme(state.theme);
  resize();
  setMode('walk');
  if (location.hash.startsWith('#layout=') && !shared) ui.hint('這個擺法連結已損壞，先顯示原始擺法');
  else ui.hint(coarse ? '點地板走過去，滑動畫面轉頭' : '點地板走過去，拖曳畫面轉頭，也可以用 WASD');
  requestAnimationFrame(frame);

  return {
    plan, state, setMode, setTheme, select, addItem, rotateSelected, removeSelected, moveItem, walkToRoom,
    items: () => items, selected: () => selected, free: (x: number, z: number) => free(x, z), isWalking: () => legs.length > 0 || pause > 0,
    collides: (type: string) => !NO_COLLIDE.has(type),
    teleport(x: number, z: number, yaw: number, pitch = 0) { stopWalking(); Object.assign(state, { x, z, yaw, pitch }); },
    screenOf(x: number, y: number, z: number): [number, number] {
      const v = new THREE.Vector3(x, y, z).project(camera);
      const r = canvas.getBoundingClientRect();
      return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height];
    },
  };
}

export type TourHandle = ReturnType<typeof mountTour>;
declare global { interface Window { __tour?: TourHandle } }
