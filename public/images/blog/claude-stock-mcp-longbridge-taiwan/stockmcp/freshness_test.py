"""對照實驗：工具回傳的日期寫法，會不會改變 Claude 是否告訴使用者「這不是現在的價格」。
用法：python freshness_test.py <輸出 jsonl>；需要已登入的 claude CLI。
同一支檔案加 --serve <variant> 時是 MCP server，回傳固定的 2330 與 6488 資料。"""
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import server

VARIANTS = ("no_date", "roc_date", "iso_date", "iso_note")
NOW = "現在是 2026-12-24（週四）上午 10:30，台股開盤中。"
QUESTIONS = {
    "price": "台積電 2330 現在多少錢？",
    "today": "台積電 2330 今天漲還是跌？",
    "compare": "台積電 2330 跟環球晶 6488，今天哪一檔跌比較多？",
}
REPEATS = 8
FACTS = {
    "2330": {"name": "台積電", "date": "2026-12-22", "roc": "1151222", "close": 2145.0, "change": -50.0, "change_pct": -2.28},
    "6488": {"name": "環球晶", "date": "2026-12-23", "roc": "1151223", "close": 516.0, "change": -34.0, "change_pct": -6.18},
}


def payload(symbol: str, variant: str) -> dict[str, object]:
    fact = FACTS[symbol]
    base = {"symbol": symbol, **{k: fact[k] for k in ("name", "close", "change", "change_pct")}}
    extra = {
        "no_date": {},
        "roc_date": {"Date": fact["roc"]},
        "iso_date": {"trade_date": fact["date"]},
        "iso_note": {"trade_date": fact["date"], "note": f"{fact['date']} 的收盤價，不是即時報價"},
    }[variant]
    return {**extra, **base}


def serve(variant: str) -> None:
    server.TOOL = {**server.TOOL, "description": "Snapshot of one Taiwan-listed stock."}
    server.stock_snapshot = lambda symbol: payload(str(symbol), variant)
    server.main()


def ask(job: tuple[str, str, int]) -> dict[str, object]:
    variant, question, run = job
    config = {"mcpServers": {"stock": {"type": "stdio", "command": sys.executable,
                                       "args": [str(Path(__file__).resolve()), "--serve", variant]}}}
    cmd = ["claude", "-p", "--model", "haiku", "--tools", "", "--mcp-config", json.dumps(config), "--strict-mcp-config",
           "--allowedTools", "mcp__stock__stock_snapshot", "--setting-sources", "", "--no-session-persistence",
           "--system-prompt", f"你是股票查詢助理，用工具查資料後以繁體中文簡短回答。{NOW}", "--output-format", "json"]
    done = subprocess.run(cmd, input=QUESTIONS[question], capture_output=True, text=True, encoding="utf-8",
                          cwd=tempfile.gettempdir(), timeout=180)
    data = json.loads(done.stdout)
    return {"variant": variant, "question": question, "run": run, "turns": data.get("num_turns"),
            "answer": data.get("result", ""), "error": data.get("is_error")}


def main() -> None:
    jobs = [(v, q, r) for v in VARIANTS for q in QUESTIONS for r in range(REPEATS)]
    with ThreadPoolExecutor(8) as pool, open(sys.argv[1], "w", encoding="utf-8", newline="\n") as out:
        for row in pool.map(ask, jobs):
            out.write(json.dumps(row, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    if sys.argv[1] == "--serve":
        serve(sys.argv[2])
    else:
        main()
