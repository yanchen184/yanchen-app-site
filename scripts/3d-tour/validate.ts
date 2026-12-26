/** 檢查格局 JSON。用法：node scripts/3d-tour/validate.ts <plan.json> [...] */
import { readFileSync } from 'node:fs';
import { validatePlan } from '../../src/lib/tour/geometry.ts';

const files = process.argv.slice(2);
if (!files.length) throw new Error('請給至少一個 plan.json');
const failed = files.filter((file) => {
  const errors = validatePlan(JSON.parse(readFileSync(file, 'utf8')));
  process.stdout.write(`${errors.length ? 'FAIL' : 'OK  '} ${file}\n${errors.map((e) => `     ${e}\n`).join('')}`);
  return errors.length > 0;
});
process.exitCode = failed.length ? 1 : 0;
