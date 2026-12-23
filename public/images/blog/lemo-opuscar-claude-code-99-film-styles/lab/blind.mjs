import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';
const R='./lemo-opuscar/styles/',B='./';
const styles=fs.readdirSync(R).filter(s=>fs.existsSync(R+s+'/style.json')&&!s.startsWith('_'));
const list=styles.map(s=>s+' ('+JSON.parse(fs.readFileSync(R+s+'/style.json','utf8')).en+')').sort().join('\n');
const mine=['countdown','neon-tubes','spreadsheet','pop-art','ink-wash','risograph','backrooms','swiss-motion','watercolor','ascii-crt'];
const rnd=(a,seed)=>{let x=seed;const o=[...a];for(let i=o.length-1;i>0;i--){x=(x*1103515245+12345)&0x7fffffff;const j=x%(i+1);[o[i],o[j]]=[o[j],o[i]]}return o};
const jobs=[];
for(let t=1;t<=3;t++)for(const s of rnd(mine,t*77))jobs.push({kind:'ours',trial:t,items:[s]});
const all=rnd(styles,2026);for(let i=0;i<all.length;i+=9)jobs.push({kind:'official',trial:1,items:all.slice(i,i+9)});
const out=[];let q=[...jobs.entries()];
async function run([k,j]){
  const d=B+'blindrun/'+k;fs.mkdirSync(d,{recursive:true});
  j.items.forEach((s,i)=>fs.copyFileSync(j.kind==='ours'?B+`blind/${s}.jpg`:B+`posters/${s}.jpg`,`${d}/img${i+1}.jpg`));
  const p=`這個資料夾有 ${j.items.length} 張圖：${j.items.map((_,i)=>`img${i+1}.jpg`).join('、')}。${j.kind==='ours'?'圖是一支短片的多個畫面。':'每張圖是一支不同短片的一個畫面。'}\n每張都用 Read 看過，再從下面的風格清單選出最符合的 3 個，依可能性排序。只看視覺風格，不要從劇情猜。\n只輸出 JSON，格式 {"img1":["slug1","slug2","slug3"],...}，不要其他文字。\n\n風格清單：\n${list}`;
  await new Promise(res=>{const c=spawn('claude',['-p','--model','claude-opus-5-6','--output-format','json','--safe-mode','--no-session-persistence','--tools','Read','--allowedTools','Read'],{cwd:d,shell:true,env:{...process.env}});let o='';c.stdout.on('data',x=>o+=x);c.on('close',()=>{let r={...j,k};try{const m=JSON.parse(o);r.cost=m.total_cost_usd;r.tokens=Object.values(m.modelUsage||{}).reduce((a,u)=>a+u.inputTokens+u.outputTokens+u.cacheReadInputTokens+u.cacheCreationInputTokens,0);r.ans=JSON.parse(m.result.match(/\{[\s\S]*\}/)[0])}catch(e){r.err=String(e)+o.slice(0,200)}out.push(r);fs.writeFileSync(B+'blind.json',JSON.stringify(out,null,1));res()});c.stdin.end(p)});
}
await Promise.all([1,2,3,4].map(async()=>{while(q.length)await run(q.shift())}));
let sum=kind=>{let n=0,a=0,b=0,miss=[];for(const r of out.filter(r=>r.kind===kind&&r.ans))r.items.forEach((s,i)=>{const g=r.ans['img'+(i+1)]||[];n++;if(g[0]===s)a++;else miss.push(s+'→'+g.join('/'));if(g.includes(s))b++});return{kind,n,top1:a,top3:b,miss}};
console.log(JSON.stringify([sum('ours'),sum('official')],null,1));console.log('cost',out.reduce((a,r)=>a+(r.cost||0),0),'tok',out.reduce((a,r)=>a+(r.tokens||0),0),'err',out.filter(r=>r.err).length);
