/**
 * 把格局 JSON 打包成單一 HTML 檔，three.js 與平面圖都內嵌，不連任何外部網址。
 * 用法：node scripts/3d-tour/build.ts <plan.json> <平面圖圖檔> <輸出.html>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';
import { build } from 'esbuild';
import { validatePlan } from '../../src/lib/tour/geometry.ts';
import type { Plan } from '../../src/lib/tour/types.ts';

const MIME: Readonly<Record<string, string>> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const [planFile, imageFile, outFile] = process.argv.slice(2);
if (!planFile || !imageFile || !outFile) throw new Error('用法：build.ts <plan.json> <平面圖圖檔> <輸出.html>');

const mime = MIME[extname(imageFile).toLowerCase()];
if (!mime) throw new Error(`不支援的圖檔格式：${imageFile}`);
const plan: Plan = JSON.parse(readFileSync(planFile, 'utf8'));
const errors = validatePlan(plan);
if (errors.length) throw new Error(`格局檢查沒過：\n${errors.join('\n')}`);

const bundle = await build({
  stdin: {
    contents: `import { mountTour } from './src/lib/tour/viewer.ts';
      const { plan, options } = JSON.parse(document.getElementById('tour-config').textContent);
      window.__tour = mountTour(document.getElementById('tour'), plan, options);`,
    resolveDir: process.cwd(),
  },
  bundle: true, minify: true, format: 'iife', target: 'es2020', write: false,
});
const config = JSON.stringify({ plan, options: { planImage: `data:${mime};base64,${readFileSync(imageFile).toString('base64')}` } }).replaceAll('<', '\\u003c');
const title = plan.title.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const script = bundle.outputFiles[0].text.replaceAll('</script', '<\\/script');
writeFileSync(outFile, `<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><title>${title}｜3D 看房</title><link rel="icon" href="data:,"><style>html,body{margin:0;height:100%;overflow:hidden}</style></head>
<body><main id="tour"></main><script type="application/json" id="tour-config">${config}</script><script>${script}</script></body></html>`);
process.stdout.write(`${outFile} ${(readFileSync(outFile).length / 1024).toFixed(0)} KB\n`);
