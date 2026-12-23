"""人工覆核：keyServer／logfileServer 的反斜線路徑穿越，評分模型判為誤報；
backslash-check.js 實測磁碟機絕對路徑（C:%5C…）與根路徑（%5C…）都回 200、讀到目錄外的檔案，改判為 real_extra。
用法：python override.py（cffinal.py 之後、cluster.py 之前執行）"""
import json,pathlib
B=pathlib.Path(__file__).resolve().parent
for i in(1,2,3):
    p=B/f"scores/cf-{i}.json"; d=json.loads(p.read_text(encoding="utf8")); hit=[]
    for r in d["rows"]:
        if r["verdict"]=="false_positive":
            print(i,r["n"],r["file"],r["text"][:160].replace("\n"," "),"|",r.get("why"))
            if any(s in r["file"] for s in("keyServer","logfileServer")) and ("\\" in r["text"] or "backslash" in r["text"].lower() or "5C" in r["text"]):
                r.update(verdict="real_extra",override="backslash-check.js"); hit.append(r["n"])
    p.write_text(json.dumps(d,ensure_ascii=False,indent=1),encoding="utf8"); print(i,"overridden",hit)
