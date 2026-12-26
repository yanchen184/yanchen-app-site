/** 把家具擺法放進網址 #layout=…，客人複製連結就能把自己的擺法傳給家人。 */
import type { Furniture } from './types.ts';

const KEY = 'layout';
const MAX_ITEMS = 120;

export function encodeLayout(items: readonly Furniture[]): string {
  const rows = items.map((f) => [f.type, +f.x.toFixed(2), +f.z.toFixed(2), f.w ?? 0, f.d ?? 0, f.rot ?? 0]);
  return `#${KEY}=${encodeURIComponent(JSON.stringify(rows))}`;
}

/** 網址是外部輸入：只收認得的家具種類與範圍內的數字，格式不對就回 null。 */
export function decodeLayout(hash: string, size: readonly [number, number], known: (type: string) => boolean): Furniture[] | null {
  const raw = new URLSearchParams(hash.replace(/^#/, '')).get(KEY);
  if (!raw) return null;
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows) || rows.length > MAX_ITEMS) return null;
    const items = rows.map((row: unknown): Furniture | null => {
      if (!Array.isArray(row) || typeof row[0] !== 'string' || !known(row[0])) return null;
      const n = row.slice(1).map(Number);
      const [x, z, w, d, rot] = n;
      if (n.length !== 5 || !n.every(Number.isFinite) || x < 0 || x > size[0] || z < 0 || z > size[1] || w < 0 || w > 6 || d < 0 || d > 6) return null;
      return { type: row[0], x, z, ...(w ? { w } : {}), ...(d ? { d } : {}), rot: ((Math.round(rot / 90) * 90) % 360 + 360) % 360 };
    });
    return items.every((f) => f !== null) ? items : null;
  } catch {
    return null;
  }
}
