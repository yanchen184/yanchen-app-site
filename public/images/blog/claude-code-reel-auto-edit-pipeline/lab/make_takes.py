"""做 5 支口播測試片：每一段語音、停頓、贅詞、重講的位置都記在 manifest，當標準答案。"""
import asyncio, json, random, subprocess, sys, csv, glob, os
from pathlib import Path
import numpy as np, edge_tts, soundfile as sf
SR=48000; ROOT=Path(__file__).parent; random.seed(7)
S,F,R='speech','filler','retake'
TAKES={
 't1-pauses':dict(voice='zh-TW-HsiaoChenNeural',noise=0,items=[(S,'今天教你三個步驟，把口播影片剪乾淨。'),(S,'第一步，先把聲音轉成帶時間的逐字稿。'),(S,'第二步，把超過半秒的停頓全部剪掉。'),(S,'第三步，加上字幕，再把音量調到標準。'),(S,'整個過程不用打開剪輯軟體。'),(S,'如果你每週要拍三支影片，這樣可以省下很多時間。'),(S,'想看完整做法，連結放在留言第一則。')]),
 't2-fillers':dict(voice='zh-TW-HsiaoYuNeural',noise=0,items=[(S,'很多人問我，會議記錄要怎麼整理。'),(F,'嗯，'),(S,'我的做法是先錄音，再請 Claude Code 整理成重點。'),(F,'那個，'),(S,'重點只留三種：決定了什麼、誰負責、什麼時候交。'),(F,'嗯嗯，'),(S,'沒有負責人的事項，我會標成紅色。'),(F,'嗯，'),(S,'開完會十分鐘內寄出去，大家才記得內容。'),(F,'就是，'),(S,'這個習慣我已經用了半年。')]),
 't3-retakes':dict(voice='zh-TW-YunJheNeural',noise=0,items=[(S,'今天聊一個報價的技巧。'),(R,'客戶問你多少錢的時候，先不要。'),(S,'客戶問你多少錢的時候，先不要急著回答數字。'),(S,'先問他，這件事如果不做，會損失多少。'),(R,'知道損失之後，你的價格就。'),(R,'知道損失之後，你的價格就有了比。'),(S,'知道損失之後，你的價格就有了比較的對象。'),(S,'接著給三個方案，讓他選，而不是讓他殺價。'),(R,'最後記得，報價單要寫。'),(S,'最後記得，報價單要寫清楚有效期限。')]),
 't4-noisy':dict(voice='zh-TW-YunJheNeural',noise=-42,items=[(S,'在咖啡廳也能錄口播，但是要注意三件事。'),(F,'嗯，'),(S,'第一，麥克風離嘴巴一個拳頭。'),(R,'第二，背後不要對著。'),(S,'第二，背後不要對著吧台，磨豆機的聲音很難去掉。'),(F,'那個，'),(S,'第三，先錄十秒環境音，後製降噪會用到。'),(R,'這三件事做好，手機錄的聲音。'),(S,'這三件事做好，手機錄的聲音也能用。'),(S,'不要等設備買齊才開始。')]),
}
def trim(x):
    e=np.abs(x)>0.01; i=np.flatnonzero(e); p=int(.03*SR); return x[max(0,i[0]-p):i[-1]+p]
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True); return np.frombuffer(r.stdout,np.float32)
def build(name,pieces,noise):
    out=[];man=[];t=0
    def pause(d):
        nonlocal t
        out.append(np.zeros(int(d*SR),np.float32)); t+=int(d*SR)
    pause(random.uniform(.8,1.5))
    for k,text,x in pieces:
        x=trim(x); x=x/np.abs(x).max()*.6
        man.append(dict(kind=k,text=text,start=t/SR,end=(t+len(x))/SR)); out.append(x.astype(np.float32)); t+=len(x)
        pause(random.uniform(.5,.9) if k!=S else random.uniform(.9,2.4))
    a=np.concatenate(out)
    if noise:
        rng=np.random.default_rng(7); w=np.fft.rfft(rng.normal(size=len(a))); f=np.maximum(np.arange(len(w)),200); n=np.fft.irfft(w/np.sqrt(f),len(a)); n=n/np.sqrt((n**2).mean())*10**(noise/20)
        for c in rng.integers(0,len(a)-4800,int(len(a)/SR*1.2)):   # 杯盤聲
            n[c:c+2400]+=rng.normal(size=2400)*np.exp(-np.arange(2400)/400)*.08
        a=a+n
    wav=ROOT/'takes'/f'{name}.wav'; sf.write(wav,a.astype(np.float32),SR)
    d=len(a)/SR
    subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'testsrc2=s=1080x1920:r=30:d={d}','-i',str(wav),'-vf','eq=saturation=.35:brightness=-.25','-c:v','libx264','-preset','ultrafast','-crf','30','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest',str(wav.with_suffix('.mp4'))],check=True)
    wav.with_suffix('.json').write_text(json.dumps(dict(name=name,duration=d,noise_dbfs=noise or None,items=man),ensure_ascii=False,indent=1),encoding='utf8')
    print(name,round(d,2),'s',{k:sum(m['kind']==k for m in man) for k in (S,F,R)},flush=True)
SEM=asyncio.Semaphore(2)
async def tts(name,i,voice,text):
    p=ROOT/'takes'/'tts'/f'{name}-{i}.mp3'; p.parent.mkdir(exist_ok=True)
    async with SEM:
        for k in range(5):
            if p.exists() and p.stat().st_size>500: break
            try: await edge_tts.Communicate(text,voice).save(str(p))
            except edge_tts.exceptions.NoAudioReceived: await asyncio.sleep(1+k)
    return load(p)
async def main():
    for n,c in TAKES.items():
        xs=await asyncio.gather(*[tts(n,i,c['voice'],t) for i,(k,t) in enumerate(c['items'])])
        build(n,[(k,t,x) for (k,t),x in zip(c['items'],xs)],c['noise'])
    rows={r[1]:r for r in csv.reader(open(ROOT/'fleurs/dev.tsv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE)}
    got=[]
    for w in sorted(glob.glob(str(ROOT/'fleurs/**/*.wav'),recursive=True)):
        r=rows.get(os.path.basename(w))
        if r and 4<int(r[5])/16000<9 and not any(ch.isascii() and ch.isalnum() for ch in r[2]): got.append((S,r[2],load(w)))
        if len(got)==7: break
    build('t5-human',got,0)
asyncio.run(main())
