const { renderMarkdown: r, stripManualTableOfContents: st } = await import(process.argv[2] === 'old' ? './old.ts' : './new.ts');
const H=(s)=>r(s).html;
const T=[
[2,'```c++ 吞掉後文',()=>!/<pre[^>]*><code[^>]*>int a;<\/code>/.test(H('```c++\nint a;\n```\n\n## 後面'))],
[3,'清單裡的程式碼區塊',()=>H('- 甲\n\n  ```bash\n  ls\n  ```').includes('```')],
[4,'巢狀清單',()=>!/<li>甲[\s\S]*<ul><li>乙/.test(H('- 甲\n  - 乙'))],
[5,'編號歸 1',()=>!H('1. 甲\n\n說明\n\n2. 乙').includes('start="2"')],
[6,'未加反引號的 List<String>',()=>H('用 List<String> 存').includes('List<String>')],
[7,'「## 目錄結構」被刪',()=>!st('## 目錄結構\n\nsrc 放程式').includes('目錄結構')],
[8,'手寫目錄殘留',()=>/- \[甲\]/.test(st('## 目錄\n\n- [甲](#a)\n- [乙](#b)\n\n## 甲\n文'))],
[9,'網址含括號',()=>!H('[維基](https://zh.wikipedia.org/wiki/A_(B))').includes('A_(B)"')],
[10,'圖片帶 title',()=>H('![圖](/a.png "說明")').includes('src="/a.png "')],
[11,'glob 變粗體',()=>H('路徑 src/**/*.ts 與 test/**/*.ts').includes('<strong>')],
[12,'表格行尾空格',()=>!H('| a | b | \n|---|---|\n| 1 | 2 |').includes('<table>')],
[13,'YouTube live 網址消失',()=>H('@[youtube](https://www.youtube.com/live/abcdefghijk)')===''],
];
let n=0;for(const[i,t,f]of T){const b=f();n+=b;console.log(b?'重現  ':'沒重現',i,t)}console.log(n+'/'+T.length)
