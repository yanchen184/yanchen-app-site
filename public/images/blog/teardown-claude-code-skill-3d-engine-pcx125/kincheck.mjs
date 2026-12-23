// Re-derives stroke and displacement from each run's kin.js geometry by sampling the
// offset slider-crank over one crank revolution (0.001° steps).
// Usage: node kincheck.mjs one-prompt/run1-kin.js one-prompt/run2-kin.js one-prompt/run3-kin.js
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

for (const p of process.argv.slice(2)) {
  const m = await import(pathToFileURL(resolve(p)).href);
  const E = m.E;
  const R = m.R ?? E.r ?? E.stroke / 2;
  const rod = E.rod;
  const off = E.off ?? E.e ?? 0;
  let max = -Infinity, min = Infinity, maxDeg = 0, minDeg = 0;
  for (let i = 0; i < 360000; i++) {
    const a = (i / 1000) * Math.PI / 180;
    const x = R * Math.sin(a), y = R * Math.cos(a);
    const s = y + Math.sqrt(rod * rod - (x - off) ** 2);
    if (s > max) { max = s; maxDeg = i / 1000; }
    if (s < min) { min = s; minDeg = i / 1000; }
  }
  const stroke = max - min;
  console.log(p, {
    crankRadius: +R.toFixed(3), rod, offset: off,
    strokeMm: +stroke.toFixed(3),
    displacementCc: +(Math.PI / 4 * E.bore ** 2 * stroke / 1000).toFixed(3),
    tdcToBdcDeg: +(((minDeg - maxDeg) + 360) % 360).toFixed(2),
  });
}
