// node repro.mjs <label> <chromium|firefox|webkit> <exe|chrome|msedge|-> <outdir> </abs/path/lab-instrumented.html>
import {createRequire} from 'module';import {createHash} from 'crypto';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);
const pw=require('playwright');
const [label,eng,exe,out,page0]=process.argv.slice(2);
const md=b=>createHash('md5').update(b).digest('hex');
fs.mkdirSync(out,{recursive:true});
const opt={headless:true,args:eng==='chromium'?['--disable-gpu']:[]};
if(exe==='chrome'||exe==='msedge')opt.channel=exe;else if(exe&&exe!=='-')opt.executablePath=exe;
const res={label,eng};
try{
 const b=await pw[eng].launch(opt);res.version=b.version();
 const p=await b.newPage({viewport:{width:1280,height:720}});
 await p.goto('file://'+(page0)+'?render=1&t=26',{waitUntil:'load'});
 const g=await p.evaluate(()=>{const s=[];for(let i=0;i<2000;i++)s.push(Math.sin(i*127.1+20261025*0.0137));
  const v=[];for(let i=0;i<2000;i++)v.push(LAB.hash1(i));
  let pts=[];for(const a of LAB.GEO)for(const q of a)pts.push(q.x,q.y);
  const br=[];for(const e of LAB.el())if(e.obj.kind==='brush')for(const b of e.obj.brs)br.push(...b.on);
  return {sin:s.join(),noise:v.join(),geo:pts.join(),npts:pts.length/2,on:br.join(''),nbr:br.length};});
 for(const k of['sin','noise','geo','on'])res[k]=md(g[k]);res.npts=g.npts;res.nbr=g.nbr;
 const raw=async(name,fn,arg)=>{const s=await p.evaluate(`(()=>{const f=${fn};const c=f();const d=(c.getContext('2d')).getImageData(0,0,1280,720).data;let o='';for(let i=0;i<d.length;i+=32768)o+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(o)})()`);
  const buf=Buffer.from(s,'base64');res[name]=md(buf);fs.writeFileSync(path.join(out,`${label}.${name}.raw`),buf)};
 await raw('paper','()=>LAB.paper()');await raw('grain','()=>LAB.grain()');
 await raw('t26','()=>{renderAt(26);return LAB.cv}');
 await raw('t32','()=>{renderAt(32);return LAB.cv}');
 await raw('t26b','()=>{LAB.reset();renderAt(26);return LAB.cv}');
 await raw('t26rev','()=>{window.REV=1;LAB.reset();renderAt(26);return LAB.cv}');
 await b.close();
}catch(e){res.error=String(e).slice(0,200)}
fs.writeFileSync(path.join(out,label+'.json'),JSON.stringify(res));console.log(label,res.version||'',res.error||'ok',res.t26||'');
