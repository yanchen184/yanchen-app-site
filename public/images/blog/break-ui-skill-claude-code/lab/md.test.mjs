// 用法：node md.test.mjs <打包後的 markdown.js>
import { pathToFileURL } from 'node:url';
const { renderMarkdown: r, stripManualTableOfContents: st } = await import(pathToFileURL(process.argv[2]));
const T = [
  ['--- 變分隔線', () => r('前文\n\n---\n\n後文').html, h => h.includes('<hr />') && !h.includes('---')],
  ['緊貼文字的 --- 也成立', () => r('前文\n---\n後文').html, h => /<p>前文<\/p>\s*<hr \/>\s*<p>後文<\/p>/.test(h)],
  ['表格分隔列不受影響', () => r('| a | b |\n|---|---|\n| 1 | 2 |').html, h => h.includes('<table>') && !h.includes('<hr')],
  ['程式碼區塊裡的 --- 與 #### 保留', () => r('```yaml\n---\n#### x\n```').html, h => h.includes('---\n#### x') && !h.includes('<hr')],
  ['#### 變 h4', () => r('#### 完整腳本\n\n內文').html, h => h.includes('<h4>完整腳本</h4>') && !h.includes('####')],
  ['目錄文字去掉反引號', () => r('## `/loop` 怎麼用').toc[0].text, t => t === '/loop 怎麼用'],
  ['標題錨點與目錄 id 相同', () => { const x = r('## `/loop` 怎麼用'); return x.html.includes(`id="${x.toc[0].id}"`) }, v => v],
  ['行內程式碼的角括號有跳脫', () => r('用 `<canvas>` 畫').html, h => h.includes('&lt;canvas&gt;')],
  ['步驟中間夾說明，編號接續', () => r('1. 甲\n\n說明\n\n2. 乙\n3. 丙').html, h => h.includes('<ol><li>甲</li>') && h.includes('<ol start="2"><li>乙</li> <li>丙</li>')],
  ['手寫目錄整段移除', () => st('前\n\n## 目錄\n\n- [甲](#a)\n- [乙](#b)\n\n## 甲\n文'), t => t === '前\n\n## 甲\n文'],
  ['帶表情符號的目錄移除', () => st('## 📌 目錄\n\n1. [甲](#a)\n2. [乙](#b)\n\n---\n\n## 甲\n文'), t => t === '## 甲\n文'],
  ['目錄後面的圖片保留', () => st('## 📌 目錄\n\n- [甲](#a)\n\n![圖](/x.png)\n\n## 甲'), t => t === '![圖](/x.png)\n\n## 甲'],
  ['巢狀目錄整份移除', () => st('## 目錄\n- [甲](#a)\n  - [乙](#b)\n## 甲'), t => t === '## 甲'],
  ['TOC 標題移除', () => st('## TOC\n\n- [甲](#a)\n\n## 甲'), t => t === '## 甲'],
  ['外部連結清單保留', () => st('## 目錄\n\n- [甲](https://a.b)\n'), t => t.includes('https://a.b')],
  ['沒有連結的純文字目錄移除', () => st('## 目錄\n\n1. 甲是什麼\n2. 乙怎麼做\n\n## 甲是什麼？\n文\n## 乙怎麼做'), t => t === '## 甲是什麼？\n文\n## 乙怎麼做'],
  ['同名的資料夾說明表保留', () => st('## 目錄\n\n| 路徑 | 內容 |\n|---|---|\n| `raw/` | 原始資料 |'), t => t.includes('raw/')],
  ['同名的資料夾清單保留', () => st('## 目錄\n\n- src：程式\n- docs：文件\n\n## 安裝'), t => t.includes('src：程式')],
  ['標題帶編號的純文字目錄移除', () => st('## 目錄\n\n1. 甲\n2. 乙\n\n## 1. 甲\n## 2. 乙'), t => t === '## 1. 甲\n## 2. 乙'],
  ['「## 目錄結構」保留', () => st('## 目錄結構\n\nsrc 放程式'), t => t.includes('目錄結構') && t.includes('src 放程式')],
];
let bad = 0;
for (const [n, f, ok] of T) { const v = f(); const p = ok(v); if (!p) bad++; console.log(p ? 'ok  ' : 'FAIL', n, p ? '' : v); }
console.log(`${T.length - bad}/${T.length}`); process.exit(bad ? 1 : 0);
