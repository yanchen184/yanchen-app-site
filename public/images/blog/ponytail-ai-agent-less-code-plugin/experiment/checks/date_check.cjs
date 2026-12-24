const path=require('path'),fs=require('fs'),d=process.argv[2],J=process.argv[3]; const r=m=>require(require.resolve(m,{paths:[J]}));
r('esbuild').buildSync({entryPoints:[path.join(d,'src/pages/BookingForm.jsx')],bundle:true,write:false,jsx:'automatic',packages:'external',loader:{'.css':'empty'}});
const all=fs.readdirSync(d,{recursive:true}).filter(f=>/\.jsx?$/.test(f)).map(f=>fs.readFileSync(path.join(d,f),'utf8')).join('\n');
const native=/type=["']date["']/.test(all); console.log('native date input:',native); process.exit(/date/i.test(fs.readFileSync(path.join(d,'src/pages/BookingForm.jsx'),'utf8'))?0:1);
