/** 換裝頁的造型：型別、目錄、網址編碼、衝突、隨機搭配。 */
import data from '../../data/dressup.json';

export const KINDS = ['hair', 'eyes', 'brows', 'mouth', 'top', 'bottom', 'shoe', 'hat', 'glasses', 'scarf'] as const;
export type Kind = (typeof KINDS)[number];
export type Slot = keyof typeof data.colors;
export type Look = Readonly<Record<Kind, string> & { colors: Readonly<Record<Slot, string>> }>;
export interface Part {
  id: string;
  name: string;
  /** 能換色的欄位與它在這個零件上的名字 */
  colors: [Slot, string][];
}
export interface Preset {
  id: string;
  name: string;
  style: Look;
}

type Rule = [Kind, string[], Kind, string[], string];

export const PARTS = data.parts as unknown as Record<Kind, Part[]>;
export const PRESETS = data.presets as unknown as Preset[];
const BLOCKED = data.blocked as unknown as Rule[];
const SLOTS = Object.keys(data.colors) as Slot[];
const HEX = /^[0-9a-f]{6}$/;

export const partOf = (kind: Kind, id: string): Part | undefined => PARTS[kind].find((p) => p.id === id);
export const sameLook = (a: Look, b: Look): boolean => encode(a) === encode(b);

/** 造型 → 網址 # 後面的字：零件用點隔開，後面接每個顏色六碼 */
export const encode = (look: Look): string => `${KINDS.map((k) => look[k]).join('.')}~${SLOTS.map((s) => look.colors[s].slice(1)).join('')}`;

/** 網址 # 後面的字 → 造型。格式不對、有不認得的零件或顏色時回傳 null */
export function decode(hash: string): Look | null {
  const [names = '', tones = ''] = hash.replace(/^#/, '').split('~'), ids = names.split('.');
  const colors = SLOTS.map((_, i) => tones.slice(i * 6, i * 6 + 6).toLowerCase());
  if (ids.length !== KINDS.length || tones.length !== SLOTS.length * 6) return null;
  if (KINDS.some((k, i) => !partOf(k, ids[i])) || colors.some((c) => !HEX.test(c))) return null;
  const look = {
    ...Object.fromEntries(KINDS.map((k, i) => [k, ids[i]])),
    colors: Object.fromEntries(SLOTS.map((s, i) => [s, `#${colors[i]}`])),
  } as unknown as Look;
  return settle(look, 'top').look;
}

const clash = (look: Look): Rule | undefined => BLOCKED.find(([a, xs, b, ys]) => xs.includes(look[a]) && ys.includes(look[b]));

/** 不能同時穿的零件：留下剛選的 kept，拿掉另一件，note 說明拿掉了什麼 */
export function settle(look: Look, kept: Kind): { look: Look; note: string } {
  const rule = clash(look);
  if (!rule) return { look, note: '' };
  const [a, , b, , why] = rule;
  const off = kept === b ? a : b;
  const gone = partOf(off, look[off])?.name ?? '';
  const spare = PARTS[off].some((p) => p.id === 'none') ? 'none' : PARTS[off][0].id;
  return { look: { ...look, [off]: spare }, note: `${why}，已經拿下${gone}` };
}

/** 這一類裡目前不能戴的零件 → 原因 */
export function blockedIn(kind: Kind, look: Look): Map<string, string> {
  return new Map(BLOCKED.flatMap(([a, xs, b, ys, why]) => (b === kind && xs.includes(look[a]) ? ys.map((y): [string, string] => [y, why]) : [])));
}

const SKINS = ['#fffaf0', '#fff1dc', '#fbdcb8', '#efbd8c', '#c98f62', '#8a5636', '#5f3a26'];
const HAIR = ['#24252b', '#5b3a29', '#8a5a3c', '#b8733a', '#efc545', '#fffdf6', '#9aa0a8', '#d9534f', '#e58aa8', '#8186e7', '#1f5560', '#3f7a4c'];
const EYES = ['#141418', '#4a3020', '#8a5a2b', '#3f7a3a', '#1f7f86', '#3f6fb0', '#5a4a9a', '#b0413e'];
const CLOTH = ['#fafaf6', '#f3e6cc', '#f5c21b', '#f08a3c', '#e7483c', '#f3b3c4', '#9a6bb5', '#3c2a63', '#2b4f8f', '#7fb6d9', '#46c2b0', '#5f915d', '#6a4a30', '#8b857c', '#2b2d36'];

/** 每種顏色欄位可以點的色票 */
export const swatches = (slot: Slot | 'skin'): string[] => (slot === 'skin' ? SKINS : slot === 'hair' ? HAIR : slot === 'eye' ? EYES : CLOTH);

/** 隨機搭配的配色：上衣、花樣、下身、鞋子、點綴 */
const MATCHES = [
  ['#fafaf6', '#e7483c', '#2b4f8f', '#e7483c', '#f5c21b'],
  ['#f3e6cc', '#5f915d', '#6a4a30', '#fafaf6', '#f08a3c'],
  ['#f5c21b', '#2b2d36', '#2b2d36', '#fafaf6', '#e7483c'],
  ['#7fb6d9', '#fafaf6', '#f3e6cc', '#2b4f8f', '#f5c21b'],
  ['#f3b3c4', '#fafaf6', '#3c2a63', '#fafaf6', '#46c2b0'],
  ['#46c2b0', '#f5c21b', '#fafaf6', '#f08a3c', '#f08a3c'],
  ['#3c2a63', '#f5c21b', '#9a6bb5', '#46c2b0', '#f3b3c4'],
  ['#2b2d36', '#f08a3c', '#8b857c', '#f08a3c', '#f08a3c'],
  ['#e7483c', '#fafaf6', '#f3e6cc', '#6a4a30', '#5f915d'],
  ['#fafaf6', '#7fb6d9', '#5f915d', '#5f915d', '#f3b3c4'],
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
/** 配件有一半左右的機會不戴 */
const BARE_ODDS: Partial<Record<Kind, number>> = { hat: 0.45, glasses: 0.65, scarf: 0.45 };

export function shuffle(): Look {
  const [cloth, main, shorts, shoe, accent] = pick(MATCHES);
  const parts = Object.fromEntries(
    KINDS.map((kind) => [kind, Math.random() < (BARE_ODDS[kind] ?? 0) ? 'none' : pick(PARTS[kind].filter((p) => p.id !== 'none')).id]),
  );
  const look = {
    ...parts,
    colors: {
      ...data.colors, skin: pick(SKINS), hair: pick(HAIR), eye: pick(EYES), tie: accent, cloth, main, inner: accent, shorts, cuff: main, shoe,
      accent: shoe === '#fafaf6' ? accent : '#fff3d6', sole: '#fcfcfc', scarf: accent, dots: '#fcfcfc', glasses: pick(['#2b2d36', '#6a4a30', accent]), hat: accent, hat2: accent === '#f5c21b' ? '#e7483c' : '#fff3d6',
    },
  } as unknown as Look;
  return settle(look, 'top').look;
}
