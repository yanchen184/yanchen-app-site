// 每個突變跑三組：單元測試／守恆模擬／加強不變量。用法: node runmut.mjs [並行數]
import {spawn} from 'node:child_process';import {writeFileSync} from 'node:fs';import {M} from './mutants.mjs'
const sets={unit:['cards','scoring','game','events','kick'],sim:['simulation'],inv:['invariants']}
const jobs=[];for(let i=0;i<=M.length;i++)for(const k in sets)jobs.push([`M${String(i).padStart(2,'0')}`,k])
const res={};const run=([id,k])=>new Promise(r=>{const t=Date.now();const p=spawn('bun.exe',['test','--bail=1',...sets[k].map(f=>`./mut/${id}/${f}.test.ts`)],{});let o='';p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d)
 const T=setTimeout(()=>{p.kill();o+='\nHARNESS_TIMEOUT'},240000)
 p.on('close',c=>{clearTimeout(T);(res[id]??={})[k]={pass:c===0,sec:(Date.now()-t)/1000,msg:c===0?'':(o.match(/error: .*|HARNESS_TIMEOUT/)||[''])[0].slice(0,160),test:(o.match(/\(fail\) (.*)/)||[])[1]?.slice(0,90)};r()})})
let n=0;await Promise.all(Array.from({length:+process.argv[2]||10},async()=>{while(jobs.length){await run(jobs.shift());n++;if(n%15==0)console.log(n)}}))
writeFileSync('mutresult.json',JSON.stringify(res,null,1));console.log('done')
