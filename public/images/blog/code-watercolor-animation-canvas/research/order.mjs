import {createRequire} from 'module';import fs from 'fs';
const pw=createRequire(import.meta.url)('playwright');
const [label,eng,chan,mode]=process.argv.slice(2);
const b=await pw[eng].launch({headless:true,...(chan!=='-'?{channel:chan}:{}),args:eng==='chromium'?['--disable-gpu']:[]});
const p=await b.newPage({viewport:{width:1280,height:720}});
if(mode==='f16')await p.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){return o.call(this,t,{...(a||{}),colorType:'float16'})}});
await p.goto(new URL('lab-instrumented.html?render=1&t=0',import.meta.url).href);
const r=await p.evaluate(()=>{const px=()=>LAB.ctx.getImageData(0,0,1280,720).data;
 const diff=(a,b)=>{let n=0,m=0,s=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d){n++;s+=d;if(d>m)m=d}}return{pct:+(n/9216).toFixed(2),max:m,mean:+(s/921600).toFixed(3)}};
 const o={ct:LAB.ctx.getContextAttributes?.().colorType};
 window.REV=0;LAB.reset();let t0=performance.now();renderAt(26);const a=px();o.ms=Math.round(performance.now()-t0);window.REV=1;LAB.reset();renderAt(26);o.rev=diff(a,px());window.REV=0;LAB.reset();
 o.pop=[];for(const [i,t] of [[1,7.5],[2,9.5],[3,11.5],[6,15.2]]){renderAt(t-1e-6);const x=px();renderAt(t);o.pop.push([t,diff(x,px())])}
 return o});
await b.close();fs.writeFileSync(`order-${label}.txt`,JSON.stringify(r));console.log(label,JSON.stringify(r));
