"""20 句中文交給 Kokoro 念,再用 Whisper 轉回文字算錯字率。python tts.py cpu|gpu"""
import json,sys,time,re,io,unicodedata
sys.path.insert(0,'repo/src')
S=[("早安，今天是十二月二十四日，外面有點冷，出門記得帶外套。","純中文"),("今天上午十點要開會，請提早五分鐘到。","純中文"),("昨天的會議紀錄已經整理好了，放在共用資料夾。","純中文"),("台北今天多雲，下午可能會下雨。","純中文"),("第一則新聞，科學家發現新的電池材料。","純中文"),("這項計畫預計明年三月完成，總預算是兩千萬元。","純中文"),("客戶希望週五以前收到報價單。","純中文"),("提醒你，水電費的繳費期限是後天。","純中文"),("今天沒有未讀的重要信件，可以專心工作。","純中文"),("以上就是今天的晨報，祝你有個順利的一天。","純中文"),
("Hacker News 今天最熱門的是一篇講資料庫的文章。","中英夾雜"),("Python 發布了新版本，速度比上一版更快。","中英夾雜"),("GitHub 上有一個專案拿到三千顆星。","中英夾雜"),("請把 PDF 檔寄到新的 email 信箱。","中英夾雜"),("OpenAI 和 Google 都更新了模型。","中英夾雜"),("今天的 API 用量比昨天多兩成。","中英夾雜"),("Java 開發者正在討論新的語法。","中英夾雜"),("他用 Excel 做了一張報表。","中英夾雜"),("Linux 核心修好了一個安全漏洞。","中英夾雜"),("記得更新 Windows 再開始工作。","中英夾雜"),
("駭客新聞今天最熱門的是一篇講資料庫的文章。","英文改中文"),("派森語言發布了新版本，速度比上一版更快。","英文改中文"),("程式碼網站上有一個專案拿到三千顆星。","英文改中文"),("請把文件檔寄到新的電子信箱。","英文改中文"),("兩家人工智慧公司都更新了模型。","英文改中文"),("今天的介面用量比昨天多兩成。","英文改中文"),("程式開發者正在討論新的語法。","英文改中文"),("他用試算表做了一張報表。","英文改中文"),("作業系統核心修好了一個安全漏洞。","英文改中文"),("記得更新作業系統再開始工作。","英文改中文")]
from openjarvis.speech.kokoro_tts import KokoroTTSBackend
import torch,soundfile as sf; from pathlib import Path
dev=sys.argv[1]
if dev=='cpu': torch.cuda.is_available=lambda:False
Path('wav').mkdir(exist_ok=True); b=KokoroTTSBackend(); t=time.time(); b.synthesize("暖機。",voice_id="zf_xiaoxiao"); load=time.time()-t; R=[]
for i,(s,k) in enumerate(S):
    t=time.time(); r=b.synthesize(s,voice_id="zf_xiaoxiao"); d=time.time()-t; p=f'wav/{i:02d}.wav'; Path(p).write_bytes(r.audio); R.append(dict(i=i,kind=k,text=s,sec=round(d,3),dur=round(sf.info(p).duration,2)))
import psutil; m=psutil.Process().memory_info().private/2**30
o=dict(dev=dev,load=round(load,2),ram=round(m,2),vram=round(torch.cuda.max_memory_allocated()/2**30,2) if dev=='gpu' else 0,rtf=round(sum(x['sec'] for x in R)/sum(x['dur'] for x in R),4),rows=R)
json.dump(o,open(f'tts_{dev}.json','w',encoding='utf8'),ensure_ascii=False,indent=1); print({k:v for k,v in o.items() if k!='rows'},sum(x['dur'] for x in R))
