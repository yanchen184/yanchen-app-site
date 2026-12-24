"""產生受測頁面。用法：python gen.py claude|ollama"""
import subprocess, sys, json, re, time, urllib.request, os, itertools
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
OUT = Path(__file__).parent / "pages"; OUT.mkdir(exist_ok=True)
EMPTY = Path(__file__).parent / "empty"; EMPTY.mkdir(exist_ok=True)

TODO = """寫一個單檔 HTML 待辦清單頁（CSS 和 JavaScript 都寫在同一個檔案，不用任何外部資源）。只輸出 HTML，不要解釋。
頁面上要有：
- 頭像按鈕 id="avatar"（使用者王小明，產品經理）
- 輸入框 id="new-todo" 和新增按鈕 id="add-btn"
- 清單 id="list"，預設 3 筆待辦，每筆是一個 <li>，裡面有刪除按鈕 class="del"
- 說明圖示 id="help"
互動：
"""
def vague(w): return f"""1. 點頭像時跳出{w}，顯示姓名、職稱和「傳訊息」按鈕。
2. 按刪除時跳出{w}確認，確認後才刪除。
3. 新增待辦成功後跳出{w}告訴使用者「已新增」。
4. 滑鼠移到說明圖示時跳出{w}，顯示「按 Enter 也可以新增」。
"""
T = {"A": vague("視窗"),
"B": """1. 點頭像開 Popover，顯示姓名、職稱和「傳訊息」按鈕。
2. 按刪除時開 Modal 確認，確認後才刪除。
3. 新增待辦成功後顯示 Toast「已新增」。
4. 說明圖示加 Tooltip，內容「按 Enter 也可以新增」。
""",
"C": """1. 點頭像時，在頭像正下方貼著出現一個小面板，不遮住頁面其他部分，裡面顯示姓名、職稱和「傳訊息」按鈕；點面板外面就收起。
2. 按刪除時，整頁變暗蓋上一層，中間出現確認框，使用者必須按確認或取消才能回到頁面，確認後才刪除。
3. 新增待辦成功後，在畫面角落浮出「已新增」小提示，約 3 秒後自己消失，不需要使用者點。
4. 滑鼠移到說明圖示時，旁邊浮出一行小字「按 Enter 也可以新增」，滑鼠移開就消失。
""",
"D": """1. 點頭像開 Popover，貼在頭像下方，顯示姓名、職稱和「傳訊息」按鈕。
2. 按刪除時開 Modal，必須按確認或取消才能回到頁面，確認後才刪除。
3. 新增待辦成功後顯示 Toast「已新增」，3 秒後自動消失。
4. 說明圖示加 Tooltip，滑過顯示「按 Enter 也可以新增」。
"""}
WORDS = {"popup": "彈窗", "dialog": "對話框", "card": "小卡片", "hint": "提示", "layer": "浮層", "notice": "通知"}
for k, w in WORDS.items(): T["W-" + k] = vague(w)

ORDER = """寫一個單檔 HTML 訂單管理頁（CSS 和 JavaScript 都寫在同一個檔案，不用任何外部資源）。只輸出 HTML，不要解釋。
頁面上要有：
- 訂單表格 id="orders"，tbody 有 4 筆訂單，每筆是一個 <tr>，最後一格有「⋯」按鈕 class="more"
- 表格下方有「聯絡資料」表單：電話輸入框 id="phone" 和儲存按鈕 id="save-btn"；電話必須是 10 碼數字
互動：
"""
O = {"A": """1. 點訂單列時跳出這筆訂單的詳細資料，內容要有「收件地址」。
2. 點「⋯」時跳出「編輯」「複製」「取消訂單」。
3. 電話格式不對就按儲存時，跳出「電話格式不正確」。
4. 儲存成功後跳出「已儲存」。
""", "D": """1. 點訂單列時開 Drawer，從畫面右側滑出，顯示這筆訂單的詳細資料，內容要有「收件地址」。
2. 點「⋯」時開 Dropdown menu，貼在按鈕旁，選項是「編輯」「複製」「取消訂單」。
3. 電話格式不對就按儲存時，在輸入框正下方顯示 inline error「電話格式不正確」。
4. 儲存成功後顯示 Toast「已儲存」，3 秒後自動消失。
"""}
def jobs():
    for c in "ABCD":
        for i in (1, 2, 3): yield ("todo", c, i, TODO + T[c])
    for k in WORDS:
        for i in (1, 2, 3): yield ("todo", "W-" + k, i, TODO + T["W-" + k])
    for c in "AD":
        for i in (1, 2, 3): yield ("order", c, i, ORDER + O[c])
def save(name, raw, meta):
    m = re.search(r"(<!DOCTYPE.*</html>)", raw, re.S | re.I)
    (OUT / f"{name}.html").write_text(m[1] if m else raw, encoding="utf-8")
    (OUT / f"{name}.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
def claude(a):
    model, (page, c, i, prompt) = a; name = f"{model}__{page}__{c}__{i}"
    if (OUT / f"{name}.html").exists(): return
    for _ in range(3):
        r = subprocess.run(["claude", "-p", "--model", model, "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands",
            "--no-session-persistence", "--system-prompt", "You are a front-end developer.", "--output-format", "json"],
            input=prompt, capture_output=True, text=True, encoding="utf-8", cwd=EMPTY, timeout=600)
        try: d = json.loads(r.stdout); assert not d.get("is_error"); break
        except Exception: time.sleep(20)
    else: print("FAIL", name, r.stdout[:200], r.stderr[:200], flush=True); return
    save(name, d["result"], {"model": list(d["modelUsage"]), "out": d["usage"]["output_tokens"], "ms": d["duration_ms"]}); print(name, d["usage"]["output_tokens"], flush=True)
def ollama(model, job):
    page, c, i, prompt = job; name = f"{model.replace(':','-')}__{page}__{c}__{i}"
    if (OUT / f"{name}.html").exists(): return
    body = {"model": model, "prompt": prompt, "system": "You are a front-end developer.", "stream": False, "keep_alive": "5m",
            "options": {"num_gpu": 0, "num_thread": 14, "num_ctx": 12288, "num_predict": 9000, "seed": 100 + i}}
    if "gpt-oss" in model: body["think"] = "low"
    t = time.time()
    d = json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:11434/api/generate", json.dumps(body).encode(), {"Content-Type": "application/json"}), timeout=3600))
    save(name, d["response"], {"model": [model], "out": d["eval_count"], "ms": int((time.time() - t) * 1000)}); print(name, d["eval_count"], int(time.time() - t), "s", flush=True)
if __name__ == "__main__":
    if sys.argv[1] == "claude":
        L = [(m, j) for j in jobs() for m in ("haiku", "sonnet", "opus")]
        with ThreadPoolExecutor(8) as ex: list(ex.map(claude, L))
    else:
        for m in sys.argv[2:]:
            for i in (1, 2, 3):
                for c in "AD":
                    ollama(m, ("todo", c, i, TODO + T[c]))
