// 找出「寫了中文字型名稱、卻沒有用 @font-face 指到專案內字型檔」的地方。
// HyperFrames 0.10.65 會把這些名稱換成 Noto Sans TC（黑體），而且 check 不報錯。
// 用法：node check-cjk-font.mjs index.html [其他合成檔...]
import { readFileSync } from 'node:fs';

const ALIASED = ['標楷體', 'dfkai-sb', '新細明體', 'pmingliu', '細明體', 'mingliu', 'songti tc',
  '微軟正黑體', 'microsoft jhenghei', 'pingfang tc', 'pingfang hk', '苹方-繁', 'heiti tc'];
const clean = (s) => s.trim().replace(/^["']|["']$/g, '').toLowerCase();

const problemsIn = (html) => {
  const faces = html.match(/@font-face\s*\{[^}]*\}/g) ?? [];
  const declared = new Set(faces.filter((f) => /url\(/.test(f)).map((f) => clean(f.match(/font-family\s*:\s*([^;}]+)/)?.[1] ?? '')));
  const rest = faces.reduce((text, face) => text.replace(face, ''), html);
  const lists = [...rest.matchAll(/(?:font-family|--font[\w-]*)\s*:\s*([^;}<]+)/g)].map((m) => m[1].split(',').map(clean));
  // 只看清單裡第一個字型：它決定畫面，後面的是備用。
  return [...new Set(lists.map((l) => l[0]).filter((n) => ALIASED.includes(n) && !declared.has(n)))];
};

const results = process.argv.slice(2).map((file) => ({ file, names: problemsIn(readFileSync(file, 'utf8')) }));
if (!results.length) { console.error('用法：node check-cjk-font.mjs index.html'); process.exit(2); }
for (const { file, names } of results) console.log(names.length ? `✗ ${file}：${names.join('、')} 會被換成黑體` : `✓ ${file}`);
process.exit(results.some((r) => r.names.length) ? 1 : 0);
