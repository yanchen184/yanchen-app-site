// node measure.mjs <out.json> <name=file.html> ...   虛擬時鐘：每格 1/60 秒，比對第 12 秒與第 18 秒
import fs from 'fs'; import {createRequire} from 'module'; import {pathToFileURL} from 'url'; import path from 'path';
import {init} from './vclock.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [out,...items]=process.argv.slice(2);
const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']}); const res={};
await Promise.all([0,1,2].map(async w=>{for(let i=w;i<items.length;i+=3){const [name,file]=items[i].split('=');const p=await b.newPage({viewport:{width:1500,height:1100}});const err=[];p.on('pageerror',e=>err.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))err.push('NET '+r.url())});
 await p.addInitScript(init);await p.goto(pathToFileURL(path.resolve(file)).href);
 const r=await p.evaluate(()=>{const t0=Date.now;__step(720);const a=__snap();__step(1);const n=__diff(a,__snap());__step(179);const m=__diff(a,__snap());__step(180);const z=__diff(a,__snap());return a.map((_,i)=>({next:n[i],half:m[i],loop:z[i]}))});
 res[name]={r,err};await p.close();}}));
await b.close();fs.writeFileSync(out,JSON.stringify(res));
for(const[k,v]of Object.entries(res))console.log(k,v.err.join('|').slice(0,200),v.r.map(x=>`${x.next.px}/${x.next.mean} ${x.half.mean} loop ${x.loop.px}/${x.loop.mean}`).join('\n  '));
