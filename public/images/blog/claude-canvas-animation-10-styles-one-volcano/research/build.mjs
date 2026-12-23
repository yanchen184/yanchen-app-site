import fs from 'fs'; import zlib from 'zlib'; import {createRequire} from 'module';
const es=createRequire(import.meta.url)('esbuild');
const src=fs.readFileSync('styles.js','utf8'), tpl=fs.readFileSync('viewer.tpl.html','utf8');
const P=JSON.parse(fs.readFileSync('styles.json','utf8')).map(x=>x.prompt);
fs.writeFileSync('../switcher.html',tpl.replace('/*STYLES*/',()=>src).replace('/*PROMPTS*/',()=>JSON.stringify(P)));
const min=async s=>(await es.transform(s,{minify:true,target:'es2022'})).code.trim();
// 只播放、不含介面的最小頁：十格並排
const player=src+`\nSTYLES.forEach(s=>{const v=document.createElement('canvas');v.width=W;v.height=H;document.body.append(v);s.c=v.getContext('2d');s.init()});(function f(n){STYLES.forEach(s=>{s.c.save();s.draw(s.c,n/1e3%LOOP);s.c.restore()});requestAnimationFrame(f)})(0)`;
const m=(await es.transform(`(()=>{${player}})()`,{minify:true,target:'es2022'})).code.trim();
const page='<!doctype html><meta charset=utf-8><title>volcano</title><body>'+`<script>${m}</script>`;
fs.writeFileSync('volcano-min.html',page);
const z=s=>{const b=Buffer.from(s);return{raw:b.length,gz:zlib.gzipSync(b,{level:9}).length,br:zlib.brotliCompressSync(b).length}};
const blocks=src.split(/\n(?=\{ id: ')/); const helpers=blocks.shift();
const per=[]; for(const b of blocks){const id=b.match(/id: '(\w+)'/)[1];const body=b.replace(/\];\s*$/,'').trim().replace(/,$/,'');
 const mm=(await min('x='+body)); per.push({id,src:Buffer.byteLength(body),min:Buffer.byteLength(mm)-3,gz:z(mm).gz});}
const out={source:z(src),minPage:z(page),helpersMin:Buffer.byteLength(await min(helpers.replace(/const STYLES = \[\s*$/,''))),orig:z(fs.readFileSync('v1.html','utf8')),viewer:z(fs.readFileSync('../switcher.html','utf8')),per};
fs.writeFileSync('sizes.json',JSON.stringify(out,null,1)); console.log(JSON.stringify(out));
