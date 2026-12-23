// 每種畫風 180 格（30fps、6 秒）→ PNG 序列 → MP4(x264 crf23) / GIF(調色盤) ，比檔案大小
import fs from 'fs';import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';import {spawn} from 'child_process';
const {chromium}=createRequire(import.meta.url)('playwright');
fs.mkdirSync('vid',{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']});const u=pathToFileURL(path.resolve('../switcher.html')).href;const res={};
const ff=(a,bufs)=>new Promise((ok,no)=>{const c=spawn('ffmpeg',['-v','error','-y',...a]);let e='';c.stderr.on('data',d=>e+=d);c.on('close',k=>k?no(e):ok());if(bufs){for(const x of bufs)c.stdin.write(x);}c.stdin.end()});
await Promise.all([0,1,2,3].map(async w=>{const p=await b.newPage({reducedMotion:'reduce'});await p.goto(u);for(let i=w;i<10;i+=4){
 const id=await p.evaluate(i=>STYLES[i].id,i);const fr=await p.evaluate(i=>{const v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d',{willReadFrequently:true}),o=[];for(let f=0;f<180;f++){c.save();STYLES[i].draw(c,f/30);c.restore();o.push(v.toDataURL().slice(22))}return o},i);
 const bufs=fr.map(x=>Buffer.from(x,'base64'));const inp=['-f','image2pipe','-c:v','png','-r','30','-i','-'];
 await ff([...inp,'-c:v','libx264','-crf','23','-preset','medium','-pix_fmt','yuv420p','-threads','2',`vid/${id}.mp4`],bufs);
 await ff([...inp,'-vf','fps=15,split[a][b];[a]palettegen[p];[b][p]paletteuse','-threads','2',`vid/${id}.gif`],bufs);
 res[id]={mp4:fs.statSync(`vid/${id}.mp4`).size,gif:fs.statSync(`vid/${id}.gif`).size};}}));
await b.close();fs.writeFileSync('video.json',JSON.stringify(res));const s=k=>Object.values(res).reduce((a,x)=>a+x[k],0);console.log(JSON.stringify(res),s('mp4'),s('gif'));
