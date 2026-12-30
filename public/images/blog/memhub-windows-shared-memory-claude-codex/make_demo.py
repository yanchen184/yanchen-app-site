"""產生假的 Claude Code 與 Codex 對話檔，欄位結構與真的一樣，內容全部虛構。

用法：python make_demo.py demo [--bulk 10000]
"""
import argparse
import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path

# (工具, 幾天前, 專案, [(角色, 內容), ...])
TALKS = [
    ("codex", 6, "noodle-shop", [
        ("user", "幫麵店點餐網站決定訂單編號格式"),
        ("assistant", "訂單編號改成 NS-日期-四碼流水號，例如 NS-1224-0037。每天凌晨四點歸零，因為店家營業到半夜兩點。")]),
    ("codex", 5, "noodle-shop", [
        ("user", "廚房出單機印出來是亂碼"),
        ("assistant", "出單機只吃 Big5，不吃 UTF-8。送出前先轉成 Big5，遇到轉不了的字改用問號，亂碼就消失了。")]),
    ("codex", 4, "noodle-shop", [
        ("user", "部署到測試機之後圖片都 404"),
        ("assistant", "測試機部署在 /shop 子路徑，圖片網址少了這一段。把 Vite 的 base 設成 /shop/ 再重新建置。")]),
    ("codex", 3, "plant-diary", [
        ("user", "澆水提醒每天發兩次"),
        ("assistant", "排程同時跑在兩個程序裡。改用資料庫鎖，搶到鎖的那個才發澆水提醒。")]),
    ("claude", 6, "noodle-shop", [
        ("user", "結帳頁的折價券可以疊加嗎"),
        ("assistant", "決定不疊加。一張訂單只能用一張折價券，挑折最多的那張，規則寫在 pricing.ts。")]),
    ("claude", 4, "noodle-shop", [
        ("user", "廚房看板多久更新一次比較好"),
        ("assistant", "看板改用 SSE 推播，不再每五秒輪詢。廚房出單機維持原本的做法，兩邊分開。")]),
    ("claude", 2, "plant-diary", [
        ("user", "植物照片上傳很慢"),
        ("assistant", "先在瀏覽器把照片縮到寬 1600 再上傳，原本 8 MB 的照片會變成 400 KB 左右。")]),
    ("claude", 1, "plant-diary", [
        ("user", "測試用的金鑰是 sk-demo0000000000000000fake 先記著"),
        ("assistant", "收到，正式環境請改用環境變數。")]),
]
FILLER = "按鈕 表格 欄位 顏色 標題 排序 分頁 快取 紀錄 選單 圖示 字體 間距 捲動 視窗 篩選 匯出 登入 權限 測試".split()


def claude_rows(sid, project, when, turns):
    for i, (role, body) in enumerate(turns):
        content = body if role == "user" else [{"type": "text", "text": body}]
        yield {"type": role, "sessionId": sid, "cwd": f"/demo/{project}", "isSidechain": False,
               "timestamp": (when + timedelta(minutes=i)).isoformat(),
               "message": {"role": role, "content": content}}


def codex_rows(sid, project, when, turns):
    yield {"timestamp": when.isoformat(), "type": "session_meta",
           "payload": {"id": sid, "cwd": f"/demo/{project}"}}
    for i, (role, body) in enumerate(turns):
        kind = "input_text" if role == "user" else "output_text"
        yield {"timestamp": (when + timedelta(minutes=i)).isoformat(), "type": "response_item",
               "payload": {"type": "message", "role": role,
                           "content": [{"type": kind, "text": body}]}}


def write(root, tool, sid, project, when, turns):
    if tool == "claude":
        path, rows = root / "claude" / project / f"{sid}.jsonl", claude_rows
    else:
        path, rows = root / "codex" / when.strftime("%Y/%m/%d") / f"rollout-{sid}.jsonl", codex_rows
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n"
                            for r in rows(sid, project, when, turns)), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("root", type=Path)
    ap.add_argument("--bulk", type=int, default=0, help="另外加入幾則雜訊對話，量速度用")
    args = ap.parse_args()
    now = datetime.now(timezone.utc)
    for n, (tool, ago, project, turns) in enumerate(TALKS):
        write(args.root, tool, f"demo-{n:03d}", project, now - timedelta(days=ago), turns)
    rng = random.Random(7)
    for n in range(args.bulk // 20):
        turns = [(("user", "assistant")[i % 2], "，".join(rng.choices(FILLER, k=40)))
                 for i in range(20)]
        write(args.root, ("claude", "codex")[n % 2], f"bulk-{n:05d}", "filler",
              now - timedelta(days=rng.randint(1, 20)), turns)
    print(f"demo talks={len(TALKS)} bulk={args.bulk // 20 * 20}")


if __name__ == "__main__":
    main()
