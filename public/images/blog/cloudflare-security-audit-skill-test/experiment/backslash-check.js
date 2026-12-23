// 重現「反斜線路徑穿越」：serve-index 擋在前面時，三種寫法各得到什麼。只在 Windows 有意義。
// npm i express@4.22.3 serve-index@1.9.2 後執行：node backslash-check.js
const express = require('express'), si = require('serve-index'), path = require('path'), fs = require('fs');
fs.mkdirSync('logs', { recursive: true }); fs.writeFileSync('logs/a.log', 'log1'); fs.writeFileSync('outside.txt', 'secret-outside');
const h = (q, r) => q.params.file.includes('/') ? r.status(403).end('slash') : r.sendFile(path.resolve('logs/', q.params.file));
const abs = path.resolve('outside.txt'), app = express();
app.set('env', 'test');
app.use('/support/logs', si('logs', { view: 'details' })); app.use('/support/logs/:file', h);
const cases = { '正常檔名': 'a.log', '相對 ..%5C': '..%5Coutside.txt', '磁碟機絕對路徑 C:%5C…': encodeURIComponent(abs), '根路徑 %5C…': encodeURIComponent(abs.slice(2)) };
const s = app.listen(0, '127.0.0.1', async () => {
  for (const [n, p] of Object.entries(cases)) {
    const r = await fetch(`http://127.0.0.1:${s.address().port}/support/logs/${p}`), t = await r.text();
    console.log(n, '->', r.status, t.includes('secret-outside') ? '讀到 logs 以外的檔案' : t.includes('log1') ? '正常內容' : '擋下');
  }
  s.close();
});
