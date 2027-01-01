/** 首頁的吉祥物換上訪客的造型時用的身體：把 mind.js 的心情與手勢，換成全身角色的動作。 */
import type { Hit, Motion, Rig } from '../home-mascot';
import { loadOutfit } from './outfit';

interface DollRig extends Rig {
  hit(x: number, y: number, st: unknown): (Hit & { limb?: string; part?: string; name: string }) | null;
}
interface Actor {
  st: Motion['st'];
  play(name: string, options: { soft: boolean; seed: number }): void;
  pose(t: number, dt: number): void;
  press(x: number, y: number): void;
  look(x: number, y: number, on?: boolean, soft?: boolean): void;
}
interface Spring { x: number; v: number }
interface Engine {
  buildRig(canvas: HTMLCanvasElement, outfit: unknown): DollRig;
  spring(s: Spring, to: number, k: number, damp: number, dt: number): Spring;
  createActor(rig: DollRig): Actor;
  ACTS: Record<string, { dur: number }>;
  cue: { angle: number; swing: number };
}
interface DollMotion extends Motion {
  act: Motion['act'] & Record<string, (x?: number, y?: number) => void>;
  feel(now: Partial<Record<Mood, number>>): void;
  readonly held: boolean;
}
type Mood = 'calm' | 'angry' | 'shy' | 'sleep';

/** 心情持續時一直做的動作 */
const RESTING: Record<Mood, string> = { calm: 'idle', angry: 'angry', shy: 'shy', sleep: 'doze' };
const LOOPS = new Set(['idle', 'held', 'doze']);
const REACH = { x: 240, up: 210, down: 40 };      // 拎起來最多離開原位多遠，骨架單位
/** 越拉越重 */
const rubber = (v: number, max: number): number => Math.sign(v) * max * (1 - 1 / (Math.abs(v) / max + 1));
const clamp1 = (v: number): number => Math.min(1, Math.max(-1, v));

const zoneOf = ({ name, limb, part }: { name: string; limb?: string; part?: string }): string => {
  if (limb) return name.startsWith('hand') ? 'hand' : 'arm';
  return part === 'head' || /^(hair_long|lock_|tail_|tie_)/.test(name) ? 'head' : 'belly';
};

/** 穿不上訪客的造型時回傳 null */
export async function createDoll(canvas: HTMLCanvasElement, { base, parts, version }: { base: string; parts: string; version: string }): Promise<{ rig: Rig; motion: DollMotion } | null> {
  const load = (name: string): Promise<Partial<Engine>> => import(/* @vite-ignore */ `${base}${name}.js`);
  const [outfit, ...modules] = await Promise.all([loadOutfit({ parts, version }), load('rig'), load('actor'), load('acts'), load('antics')]);
  if (!outfit) return null;
  const { buildRig, spring, createActor, ACTS, cue } = Object.assign({}, ...modules) as Engine;
  const rig = buildRig(canvas, outfit), actor = createActor(rig);
  let clip = 'idle', clock = 0, mood: Mood = 'calm', held: [number, number] | null = null, dx: Spring = { x: 0, v: 0 }, dy: Spring = { x: 0, v: 0 };

  const play = (name: string, soft = true): void => { clip = name; clock = 0; actor.play(name, { soft, seed: 1 + Math.floor(Math.random() * 1000) }); };
  const follow = (s: Spring, to: number, dt: number): Spring => (held ? spring(s, to, 900, 48, dt) : spring(s, to, 150, 14, dt));
  const react = (x: number | undefined, y: number | undefined, name: string): void => { if (x !== undefined && y !== undefined) actor.press(x, y); play(name); };
  play('idle', false);

  return {
    rig: {
      draw: (st) => rig.draw(st),
      view: () => rig.view(),
      setView: ([x, y, w, h]) => rig.setView([x - dx.x, y - dy.x, w, h]),
      hit: (x, y, st) => { const at = rig.hit(x, y, st); return at && { ...at, zone: zoneOf(at) }; },
    },
    motion: {
      st: actor.st,
      act: {
        press: (x?: number, y?: number) => actor.press(x!, y!),
        belly: (x?: number, y?: number) => react(x, y, 'pokeBelly'),
        pat: (x?: number, y?: number) => react(x, y, 'pokeHead'),
        wave: () => play('wave'),
        yawn: () => play('stretch'),
        startle: () => play('gasp'),
        refuse: () => play('angry'),
        fist: () => play('ok'),
      },
      feel: (now: Partial<Record<Mood, number>>) => {
        const next = (['angry', 'shy', 'sleep'] as const).find((name) => now[name]) ?? 'calm';
        if (next === mood) return;
        mood = next;
        if (!held) play(RESTING[mood]);
      },
      look: (at) => { if (at) actor.look(clamp1(at[0]), clamp1(at[1]), true, true); else actor.look(0, 0, false, true); },
      pull: (x, y) => { if (!held) play('held'); held = [rubber(x, REACH.x), rubber(y, y < 0 ? REACH.up : REACH.down)]; },
      drop: () => { held = null; play(RESTING[mood]); },
      get held() { return held !== null; },
      update: (dt) => {
        dx = follow(dx, held?.[0] ?? 0, dt); dy = follow(dy, held?.[1] ?? 0, dt);
        cue.angle = held ? Math.max(-0.35, Math.min(0.35, dx.v * 0.00028)) : 0;
        clock += dt;
        if (clock >= ACTS[clip].dur && !LOOPS.has(clip)) play(RESTING[mood]);
        actor.pose(clock, dt);
      },
    },
  };
}
