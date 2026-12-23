// 每種畫風畫一格要幾毫秒：每種 180 格，讀回 1 像素強迫畫完，取中位數與第 95 百分位
import fs from 'fs';import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');
const b2=await chromium.launch({channel:'chrome',args:['--disable-gpu']});const q=await b2.newPage();await q.goto('about:blank');await q.addScriptTag({content:fs.readFileSync('styles.js','utf8')+';window.S=STYLES'});
const r=await q.evaluate(()=>S.map(s=>{const v=document.createElement('canvas');v.width=270;v.height=480;const c=v.getContext('2d',{willReadFrequently:true});if(s.init)s.init();const a=[];for(let i=0;i<190;i++){const t0=performance.now();c.save();s.draw(c,i/30%6);c.restore();c.getImageData(0,0,1,1);if(i>9)a.push(performance.now()-t0)}a.sort((x,y)=>x-y);return[s.id,+a[90].toFixed(2),+a[171].toFixed(2)]}));
await b2.close();fs.writeFileSync('cost.json',JSON.stringify(r));console.log(r.map(x=>x.join(' ')).join('\n'));
