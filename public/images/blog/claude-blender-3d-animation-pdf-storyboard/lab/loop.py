"""python loop.py <board> <秒數> <鏡頭起迄:逗號分隔>  Claude 讀分鏡→寫腳本→CPU 預覽→看圖自檢→改，直到 PASS 或 8 輪"""
import subprocess, json, re, sys, os, time
from PIL import Image, ImageDraw
R = os.environ["WORK"]; BL = os.environ["BLENDER"]  # 工作資料夾（內有 blender/）、blender.exe 的完整路徑
b, dur, cuts = sys.argv[1], int(sys.argv[2]), [float(x) for x in sys.argv[3].split(",")]
D = f"{R}/blender/run/{b}"; os.makedirs(D, exist_ok=True)
import shutil; shutil.copy(f"{R}/blender/{b}.pdf", D+"/storyboard.pdf")
env = {k: v for k, v in os.environ.items() if not re.match(r"^CLAUDE_?CODE", k)}
BAD = re.compile(r"\b(subprocess|socket|urllib|requests|shutil|os\.(system|remove|popen)|bpy\.ops\.wm\.save|render\.render)\b")
def ask(p):
    t = time.time()
    r = subprocess.run(["claude", "-p", "--model", "opus", "--safe-mode", "--no-session-persistence", "--output-format", "json", "--tools", "Read", "--allowedTools", "Read"], input=p, capture_output=True, text=True, encoding="utf-8", cwd=D, env=env, timeout=1500, shell=False)
    j = json.loads(r.stdout); return j["result"], j["total_cost_usd"], time.time()-t
RULE = f"""規則：Blender 4.5 LTS 的 Python API，從空場景開始，純 bpy／math／mathutils／random，不讀寫檔案、不呼叫 render、不用外部素材。
24fps，影格 1 到 {dur*24}，設定 scene.frame_start/frame_end/fps 與 scene.camera。算圖引擎是 Cycles（由外部設定，不用管取樣與解析度）。
中文立體字用字型 C:/Windows/Fonts/msjhbd.ttc（bpy.data.fonts.load）。"""
mids = []
for x, y in zip(cuts, cuts[1:]): mids += [round((x+(y-x)*.25)*24)+1, round((x+(y-x)*.85)*24)]
def preview(n):
    o = f"{D}/r{n}"; r = subprocess.run([BL, "-b", "--factory-startup", "-P", f"{R}/blender/render.py", "--python-exit-code", "3", "--", f"{D}/scene_r{n}.py", o, "480", "270", "16", ",".join(map(str, mids)), "10"], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=900)
    if "WRAP_OK" not in r.stdout: return None, (r.stdout+r.stderr)[-1800:]
    cols = 4; rows = -(-len(mids)//cols); S = Image.new("RGB", (cols*480, rows*292), "white"); d = ImageDraw.Draw(S)
    for i, f in enumerate(mids):
        x, y = i % cols*480, i//cols*292; S.paste(Image.open(f"{o}/f{f:04d}.png").convert("RGB"), (x, y+22)); d.text((x+6, y+5), f"S{i//2+1}  t={(f-1)/24:.2f}s  frame {f}", fill="black")
    S.save(f"{D}/sheet_r{n}.png"); return f"sheet_r{n}.png", None
log = []; n = 1
res, c, t = ask(f"讀 storyboard.pdf 這份分鏡，寫一支 Blender Python 腳本把它做成動畫，每一鏡的畫面、動作、鏡頭、秒數都要照分鏡。\n{RULE}\n只輸出一個 ```python 區塊。")
while True:
    m = re.search(r"```python\s*(.*?)```", res, re.S)
    if not m: log.append(dict(round=n, kind="no_code", cost=c, sec=t)); break
    code = m.group(1); open(f"{D}/scene_r{n}.py", "w", encoding="utf-8").write(code)
    bad = BAD.search(code)
    t0 = time.time(); sheet, err = (None, f"禁用呼叫 {bad.group(0)}") if bad else preview(n)
    e = dict(round=n, lines=code.count("\n"), cost=c, claude_sec=round(t, 1), preview_sec=round(time.time()-t0, 1), error=err and err[-400:]); log.append(e)
    json.dump(log, open(f"{D}/log.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1); print(b, n, "ERR" if err else "ok", flush=True)
    if n >= 8: e["review"] = "達到 8 輪上限"; break
    if err: p = f"scene_r{n}.py 執行失敗，錯誤如下：\n{err}\n讀 storyboard.pdf 與 scene_r{n}.py，修好後輸出完整新腳本。\n{RULE}\n先用一行寫原因，再輸出一個 ```python 區塊。"
    else: p = f"讀 storyboard.pdf、scene_r{n}.py 和預覽圖 {sheet}（每鏡兩格，標了秒數）。逐鏡檢查預覽是否符合分鏡的畫面、動作、鏡頭文字，也看穿模、出鏡、浮空、過暗過曝。\n全部符合就只回 PASS。有任何一項不符，先逐條列出問題（每條一行，以「- S鏡號：」開頭），再輸出修好的完整腳本，放在一個 ```python 區塊。\n{RULE}"
    res, c, t = ask(p)
    e["review"] = re.sub(r"```python.*?```", "", res, flags=re.S).strip()[:3000]
    if not re.search(r"```python", res): e["pass"] = "PASS" in res; e["final_review_cost"] = c; e["final_review_sec"] = round(t, 1); break
    n += 1
json.dump(log, open(f"{D}/log.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1); print(b, "END round", n, flush=True)
