/**
 * 把格局 JSON 畫成平面圖。用法：node scripts/3d-tour/plan-svg.ts <plan.json> <輸出.png> [--overlay <原圖.png>]
 * --overlay 把讀出來的牆與門窗半透明疊在校正後的原圖上，用眼睛核對。原圖必須先用 rectify.py 校正（每公尺 100 px、無邊）。
 */
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { planToSvg } from '../../src/lib/tour/plan-svg.ts';

const [planFile, outFile, flag, base] = process.argv.slice(2);
if (!planFile || !outFile) throw new Error('用法：plan-svg.ts <plan.json> <輸出.png> [--overlay <原圖.png>]');
const plan = JSON.parse(readFileSync(planFile, 'utf8'));
if (flag === '--overlay') {
  const svg = planToSvg(plan, { scale: 100, margin: 0, transparent: true, furniture: false, dimensions: false, stroke: 'rgba(230,0,60,.45)' });
  const { width, height } = await sharp(base).metadata();
  const layer = await sharp(Buffer.from(svg)).resize(width, height, { fit: 'fill' }).png().toBuffer();
  await sharp(base).composite([{ input: layer }]).png().toFile(outFile);
} else {
  await sharp(Buffer.from(planToSvg(plan))).png().toFile(outFile);
}
process.stdout.write(`${outFile}\n`);
