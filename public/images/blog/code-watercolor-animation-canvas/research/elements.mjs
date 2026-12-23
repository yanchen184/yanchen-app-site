import {createRequire} from 'module';import fs from 'fs';
const pw=createRequire(import.meta.url)('playwright');
const [eng,chan]=process.argv.slice(2);
const b=await pw[eng].launch({headless:true,...(chan?{channel:chan}:{}),args:eng==='chromium'?['--disable-gpu']:[]});const p=await b.newPage();
await p.goto(new URL('lab-instrumented.html?render=1&t=0',import.meta.url).href);
const r=await p.evaluate(()=>LAB.el().filter(e=>e.obj.kind==='wash').map(e=>{const w=e.obj,c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');g.fillStyle='#f3ead8';g.fillRect(0,0,8,8);g.globalCompositeOperation='multiply';g.fillStyle=w.color;for(let i=0;i<w.paths.length;i++){g.globalAlpha=w.alpha;g.fillRect(0,0,8,8)}return [w.color,w.alpha,w.paths.length,[...g.getImageData(4,4,1,1).data].slice(0,3).join('/')]}));
fs.writeFileSync(`el-${eng}.json`,JSON.stringify(r));await b.close();
