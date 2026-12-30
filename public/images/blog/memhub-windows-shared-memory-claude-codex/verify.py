"""用假對話驗收 minihub.py，全程在暫存資料夾，不碰真的對話。用法：python verify.py"""
import json
import os
import statistics
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
# 該找到的問題：(問題, 答案所在工具, 片段裡必須出現的字)
HIT = [
    ("訂單編號的格式最後定哪一種", "codex", "NS-"),
    ("廚房出單機亂碼要怎麼處理", "codex", "Big5"),
    ("部署後圖片 404 的原因", "codex", "/shop/"),
    ("澆水提醒重複發送是什麼原因", "codex", "資料庫鎖"),
    ("折價券能不能疊加", "claude", "不疊加"),
    ("廚房看板的更新方式", "claude", "SSE"),
    ("植物照片上傳太慢", "claude", "1600"),
    # 換句話說，和原文幾乎沒有相同的字
    ("單號規則是啥", "codex", "NS-"),
    ("小票印出來都是怪字", "codex", "Big5"),
    ("優惠可以同時用兩個嗎", "claude", "不疊加"),
]
MISS = ["你好", "謝謝你", "繼續", "早安，今天天氣如何", "幫我寫一首關於貓的詩"]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    failed = 0

    def check(name, ok):
        nonlocal failed
        failed += not ok
        print(("PASS  " if ok else "FAIL  ") + name)

    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        env = {**os.environ, "MINIHUB_DB": str(root / "m.db"),
               "MINIHUB_CLAUDE": str(root / "claude"), "MINIHUB_CODEX": str(root / "codex")}

        def run(*args, data=None):
            r = subprocess.run([sys.executable, "-I", "-S", *map(str, args)], input=data, env=env,
                               capture_output=True, check=True)
            return r.stdout.decode("utf-8").strip()

        def ask(prompt, session="now"):
            body = json.dumps({"session_id": session, "prompt": prompt}, ensure_ascii=False)
            out = run(HERE / "minihub.py", "hook", data=body.encode("utf-8"))
            return json.loads(out)["hookSpecificOutput"]["additionalContext"] if out else ""

        r = subprocess.run([sys.executable, "-I", HERE / "minihub.py", "search", "部署"],
                           env=env, capture_output=True)
        check("沒有索引時查詢只提示、不建檔", r.returncode == 1 and not (root / "m.db").exists())
        print(run(HERE / "make_demo.py", root, "--bulk", 11000))
        t = time.perf_counter()
        first = run(HERE / "minihub.py", "ingest")
        print(f"首次匯入 {first}，{time.perf_counter() - t:.2f} 秒")
        t = time.perf_counter()
        again = run(HERE / "minihub.py", "ingest")
        print(f"再跑一次 {again}，{time.perf_counter() - t:.2f} 秒")
        print(run(HERE / "minihub.py", "stats"))

        both = ask("廚房出單機和看板各自怎麼做")
        check("同一題同時撈回 Claude 與 Codex", "(claude/" in both and "(codex/" in both)
        check("沒有變動時不重複匯入", again == "ingested files=0 turns=0")
        check("兩個字的中文詞查得到（部署）", "/shop/" in run(HERE / "minihub.py", "search", "部署"))
        check("金鑰已遮蔽", "sk-demo" not in run(HERE / "minihub.py", "search", "金鑰"))
        check("不會撈到目前這個 session", "NS-1224" not in ask("訂單編號格式", "demo-000"))
        check("寒暄與無關問題不注入", not any(ask(q) for q in MISS))
        found = [any(f"({tool}/" in ln and want in ln for ln in ask(q).splitlines())
                 for q, tool, want in HIT]
        print(f"      用原詞提問 {sum(found[:7])}/7，換句話說 {sum(found[7:])}/3")
        check("用原詞提問 7 題全中", all(found[:7]))
        ms, bare = [], []
        for _ in range(20):
            t = time.perf_counter()
            ask("廚房出單機和看板各自怎麼做")
            ms.append((time.perf_counter() - t) * 1000)
            t = time.perf_counter()
            run("-c", "pass")
            bare.append((time.perf_counter() - t) * 1000)
        print(f"      hook 延遲 20 次：中位數 {statistics.median(ms):.0f} ms，最慢 {max(ms):.0f} ms")
        print(f"      其中只啟動 Python：中位數 {statistics.median(bare):.0f} ms，最慢 {max(bare):.0f} ms")
        check("hook 延遲中位數低於 1000 ms", statistics.median(ms) < 1000)
    print(f"fail={failed}")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
