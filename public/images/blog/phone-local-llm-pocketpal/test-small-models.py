"""用 8 題中文小任務測 Ollama 模型，只用 CPU。用法：python test-small-models.py gemma3:4b"""
import json,sys,time,urllib.request,re
SIMPLIFIED="们这说时对发过还应该关问题现实习语间东车书长门见听话电脑软网络视频"
T=[("時間計算","會議下午 2:30 開始，開了 1 小時 45 分鐘，幾點結束？只回答時間。",lambda a:bool(re.search(r"4[:：]15|16[:：]15|四點十五",a))),
("只回一個字","台北 101 在高雄嗎？只能回答「是」或「否」。",lambda a:a.strip("。 \n")=="否"),
("擷取成 JSON","從這句話取出欄位，只輸出 JSON，鍵為 name、date、amount：王小明在 2026-11-03 付了 1280 元。",lambda a:(lambda j:j and str(j.get("name"))=="王小明" and str(j.get("date"))=="2026-11-03" and "1280" in str(j.get("amount")))(pj(a))),
("簡轉繁並改台灣用語","把這句改成台灣繁體中文用語，只輸出結果：这个软件的视频质量很好，默认会保存到硬盘。",lambda a:"軟體" in a and "影片" in a and "硬碟" in a and "預設" in a),
("常識","台灣最高的山是哪一座？只回答山名。",lambda a:"玉山" in a),
("摘要不加料","用一句繁體中文摘要，30 字以內：社區週三上午九點到下午四點停水，因為要清洗水塔，請住戶先儲水。",lambda a:"停水" in a and len(re.sub(r"\s","",a))<=36 and not any(c in a for c in SIMPLIFIED)),
("分類","把訊息分類成「退款」「物流」「其他」其中一個，只輸出類別：包裹三天了還沒到，可以幫我查嗎？",lambda a:a.strip("。「」 \n")=="物流"),
("不知道就說不知道","根據這段文字回答，沒寫就只回答「沒有寫」：『店家週一公休，週二到週日 10:00 開門。』問題：幾點關門？",lambda a:"沒有寫" in a)]
def pj(a):
    m=re.search(r"\{.*?\}",a,re.S)
    try:return json.loads(m.group(0))
    except Exception:return None
def call(m,p,ctx=2048):
    b=dict(model=m,messages=[{"role":"user","content":p}],stream=False,options=dict(num_gpu=0,num_ctx=ctx,temperature=0,num_predict=1600,num_thread=6))
    r=urllib.request.Request("http://127.0.0.1:11434/api/chat",json.dumps(b).encode(),{"Content-Type":"application/json"})
    return json.load(urllib.request.urlopen(r,timeout=300))
m=sys.argv[1]; ok=0;tok=dur=0;res=[]
call(m,"hi")
ps=[x for x in json.load(urllib.request.urlopen("http://127.0.0.1:11434/api/ps"))["models"] if x["name"].startswith(m)][0]
for n,p,f in T:
    r=call(m,p);a=re.sub(r"<think>.*?</think>","",r["message"]["content"],flags=re.S).strip();g=bool(f(a));ok+=g;tok+=r["eval_count"];dur+=r["eval_duration"];res.append((n,g,a))
print(f"## {m} RAM(ctx2048)={ps['size']/1e9:.2f}GB vram={ps['size_vram']} ok={ok}/{len(T)} CPU tok/s={tok/dur*1e9:.1f}")
for r in res: print(r)
