/** 把格局 JSON 畫成平面圖 SVG。作品集的平面圖都由這支產生。 */
import { footprint, isHorizontal, sortedOpenings, wallFixed, wallSpan } from './geometry.ts';
import type { Opening, Plan, Wall } from './types.ts';

export interface PlanSvgOptions { furniture?: boolean; dimensions?: boolean; scale?: number; transparent?: boolean; stroke?: string; margin?: number }

const INK = '#1d2126';

function openingSvg(w: Wall, o: Opening, s: number, transparent: boolean): string {
  const f = wallFixed(w) * s;
  const [a, b] = [o.from * s, o.to * s];
  const h = isHorizontal(w);
  const t = 0.16 * s;
  const rect = (fill: string, extra = ''): string => h
    ? `<rect x="${a}" y="${f - t / 2}" width="${b - a}" height="${t}" fill="${fill}" ${extra}/>`
    : `<rect x="${f - t / 2}" y="${a}" width="${t}" height="${b - a}" fill="${fill}" ${extra}/>`;
  if (transparent) return rect(o.type === 'window' ? 'rgba(0,120,255,.55)' : 'rgba(255,90,0,.55)');
  const line = (p: number): string => h
    ? `<line x1="${a}" y1="${p}" x2="${b}" y2="${p}" stroke="${INK}" stroke-width="1.4"/>`
    : `<line x1="${p}" y1="${a}" x2="${p}" y2="${b}" stroke="${INK}" stroke-width="1.4"/>`;
  if (o.type === 'window') return rect('#fff') + line(f - t / 2) + line(f) + line(f + t / 2);
  if (o.type === 'open') return rect('#fff', 'stroke="#fff" stroke-width="2"');
  const r = b - a;
  const inward = f > 1 ? -1 : 1;
  const leaf = h
    ? `<path d="M${a} ${f} V${f + inward * r} A${r} ${r} 0 0 ${inward < 0 ? 1 : 0} ${b} ${f}"`
    : `<path d="M${f} ${a} H${f + inward * r} A${r} ${r} 0 0 ${inward < 0 ? 0 : 1} ${f} ${b}"`;
  return `${rect('#fff', 'stroke="#fff" stroke-width="2"')}${leaf} fill="none" stroke="${INK}" stroke-width="1.6"/>`;
}

function furnitureSvg(plan: Plan, s: number): string {
  return plan.furniture.filter((f) => !['pendant', 'art', 'rug'].includes(f.type)).map((f) => {
    const b = footprint(f);
    const round = ['plant', 'floorLamp', 'toilet'].includes(f.type);
    const [x, y, w, h] = [b.x0 * s, b.z0 * s, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s];
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${round ? Math.min(w, h) / 2 : 4}" fill="none" stroke="#8b929b" stroke-width="1.3"/>`;
  }).join('');
}

function dimensionsSvg(plan: Plan, s: number): string {
  const [W, D] = plan.size;
  const xs = [...new Set(plan.rooms.flatMap((r) => [r.rect[0], r.rect[2]]))].sort((a, b) => a - b);
  const zs = [...new Set(plan.rooms.flatMap((r) => [r.rect[1], r.rect[3]]))].sort((a, b) => a - b);
  const text = (x: number, y: number, v: number, turn = false): string =>
    `<text x="${x}" y="${y}" font-size="15" text-anchor="middle" fill="${INK}" ${turn ? `transform="rotate(-90 ${x} ${y})"` : ''}>${Math.round(v * 100)}</text>`;
  const tick = (x: number, y: number): string => `<path d="M${x - 5} ${y + 5} L${x + 5} ${y - 5}" stroke="${INK}" stroke-width="1.4"/>`;
  const top = -34;
  const left = -34;
  return [
    `<path d="M0 ${top} H${W * s} M${left} 0 V${D * s}" stroke="${INK}" stroke-width="1"/>`,
    ...xs.map((x) => tick(x * s, top)), ...zs.map((z) => tick(left, z * s)),
    ...xs.slice(1).map((x, i) => text(((x + xs[i]) / 2) * s, top - 10, x - xs[i])),
    ...zs.slice(1).map((z, i) => text(left - 10, ((z + zs[i]) / 2) * s, z - zs[i], true)),
  ].join('');
}

export function planToSvg(plan: Plan, { furniture = true, dimensions = true, scale = 80, transparent = false, stroke = INK, margin = 80 }: PlanSvgOptions = {}): string {
  const s = scale;
  const [W, D] = plan.size;
  const walls = plan.walls.map((w) => {
    const [a, b] = wallSpan(w);
    const f = wallFixed(w);
    const t = 0.16;
    return isHorizontal(w)
      ? `<rect x="${(a - t / 2) * s}" y="${(f - t / 2) * s}" width="${(b - a + t) * s}" height="${t * s}" fill="${stroke}"/>`
      : `<rect x="${(f - t / 2) * s}" y="${(a - t / 2) * s}" width="${t * s}" height="${(b - a + t) * s}" fill="${stroke}"/>`;
  }).join('');
  const openings = plan.walls.flatMap((w) => sortedOpenings(w).map((o) => openingSvg(w, o, s, transparent))).join('');
  const labels = plan.rooms.map(({ name, rect: [x0, z0, x1, z1] }) =>
    `<text x="${((x0 + x1) / 2) * s}" y="${((z0 + z1) / 2) * s + 6}" font-size="19" font-weight="600" text-anchor="middle" fill="${transparent ? stroke : INK}" stroke="#fff" stroke-width="${transparent ? 0 : 5}" paint-order="stroke">${name}</text>`).join('');
  const vw = W * s + margin * 2;
  const vh = D * s + margin * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${-margin} ${-margin} ${vw} ${vh}" font-family="Microsoft JhengHei, sans-serif">`
    + (transparent ? '' : `<rect x="${-margin}" y="${-margin}" width="${vw}" height="${vh}" fill="#fff"/>`)
    + (furniture ? furnitureSvg(plan, s) : '') + walls + openings + labels + (dimensions ? dimensionsSvg(plan, s) : '') + '</svg>';
}
