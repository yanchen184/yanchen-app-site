"""C2PA 保存矩陣：covers/ 裡的 OpenAI 圖各走 12 種處理再驗章。"""
from c2pa_read import *
def ff(s,d,*a): subprocess.run(['ffmpeg','-y','-loglevel','error','-i',s,*a,d],check=True)
def tamper(s,d):
    b=bytearray(open(s,'rb').read()); b[-3000]^=1; open(d,'wb').write(b)
def z(s,d):
    with zipfile.ZipFile(d+'.zip','w') as f: f.write(s,'x.png')
    with zipfile.ZipFile(d+'.zip') as f: open(d,'wb').write(f.read('x.png'))
def pil(fmt,**k): return lambda s,d: Image.open(s).convert('RGB').save(d,fmt,**k)
OPS=[('原檔','png',shutil.copy),('改檔名／複製','png',shutil.copy),('zip 壓縮再解開','png',z),('改 1 個位元','png',tamper),
('Pillow 另存 PNG','png',pil('PNG')),('Pillow 轉 JPEG q95','jpg',pil('JPEG',quality=95)),('Pillow 轉 WebP q90','webp',pil('WEBP',quality=90)),
('縮成 1080 寬 PNG','png',lambda s,d:(lambda i:i.resize((1080,round(i.height*1080/i.width))).save(d))(Image.open(s))),
('裁掉 1 像素 PNG','png',lambda s,d:(lambda i:i.crop((0,0,i.width-1,i.height)).save(d))(Image.open(s))),
('ffmpeg 轉 JPEG','jpg',lambda s,d:ff(s,d,'-frames:v','1','-pix_fmt','yuvj420p','-q:v','2')),('ffmpeg 無損轉 PNG','png',lambda s,d:ff(s,d)),
('做成 2 秒 MP4','mp4',lambda s,d:subprocess.run(['ffmpeg','-y','-loglevel','error','-loop','1','-t','2','-i',s,'-vf','scale=720:-2','-pix_fmt','yuv420p','-c:v','libx264','-threads','2',d],check=True))]
fs=sorted(glob.glob('covers/*.png'))
out={'files':[os.path.basename(f) for f in fs],'rows':[]}; print(len(fs))
for n,ext,fn in OPS:
    r=[]
    for k,f in enumerate(fs):
        d=f'{T}/{k}_{OPS.index((n,ext,fn))}.{ext}'; fn(f,d); r.append(read(d))
    from collections import Counter
    c=Counter(x['state'] for x in r); out['rows'].append(dict(op=n,state=dict(c),bytes_c2pa=sum(x['bytes_c2pa'] for x in r),bytes_iptc=sum(x['bytes_iptc'] for x in r),codes=sorted({q for x in r for q in x.get('codes',[])}))); print(out['rows'][-1])
json.dump(out,open('c2pa-matrix.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
