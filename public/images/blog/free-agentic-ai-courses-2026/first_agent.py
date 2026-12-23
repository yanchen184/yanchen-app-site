"""Hugging Face Agents Course Unit 1「Let's Create Our First Agent Using smolagents」的本機版。

課程原版用 InferenceClientModel（要 HF token），這裡換成 LiteLLMModel 接本機 ollama。
模型 hermes3-cpu 是用 Modelfile 加上 `PARAMETER num_gpu 0` 建的，只用 CPU。
用法：python -X utf8 first_agent.py <次數> [raise]
  不加 raise：照課程原版，時區錯誤時回傳錯誤字串
  加 raise：時區錯誤時丟 ValueError，smolagents 會把錯誤交回給模型
"""
import datetime
import json
import sys
import time

import pytz
from smolagents import CodeAgent, FinalAnswerTool, LiteLLMModel, tool


@tool
def get_current_time_in_timezone(timezone: str) -> str:
    """A tool that fetches the current local time in a specified timezone.
    Args:
        timezone: A string representing a valid timezone (e.g., 'America/New_York').
    """
    try:
        tz = pytz.timezone(timezone)
        local_time = datetime.datetime.now(tz).strftime("%Y-%m-%d %H:%M:%S")
        return f"The current local time in {timezone} is: {local_time}"
    except Exception as e:
        if RAISE_ON_ERROR:
            raise ValueError(f"Unknown timezone '{timezone}'. Use an IANA name such as 'Asia/Tokyo'.") from e
        return f"Error fetching time for timezone '{timezone}': {str(e)}"


RAISE_ON_ERROR = len(sys.argv) > 2 and sys.argv[2] == "raise"

QUESTION = "What is the current local time in Tokyo? Answer with the time string."


def run_once() -> dict:
    model = LiteLLMModel(model_id="ollama_chat/hermes3-cpu", api_base="http://127.0.0.1:11434", num_ctx=8192)
    agent = CodeAgent(
        model=model,
        tools=[get_current_time_in_timezone, FinalAnswerTool()],
        max_steps=6,
        verbosity_level=0,
    )
    t0 = time.time()
    try:
        answer = str(agent.run(QUESTION))
        error = ""
    except Exception as e:  # 失敗也要記錄，才算得出成功率
        answer, error = "", f"{type(e).__name__}: {e}"[:200]
    sec = time.time() - t0
    tokyo_now = datetime.datetime.now(pytz.timezone("Asia/Tokyo"))
    steps = len([s for s in agent.memory.steps if type(s).__name__ == "ActionStep"])
    used_tool = any(
        "get_current_time_in_timezone" in (getattr(s, "code_action", "") or "")
        for s in agent.memory.steps
    )
    return {
        "answer": answer[:120],
        "correct_hour": tokyo_now.strftime("%H:") in answer,
        "used_tool": used_tool,
        "steps": steps,
        "sec": round(sec, 1),
        "error": error,
    }


def main() -> None:
    n = int(sys.argv[1])
    rows = []
    for i in range(1, n + 1):
        r = run_once()
        rows.append(r)
        print(json.dumps({"run": i, **r}, ensure_ascii=False), flush=True)
    print("SUMMARY", json.dumps({
        "mode": "raise" if RAISE_ON_ERROR else "return-string",
        "runs": n,
        "correct": sum(r["correct_hour"] for r in rows),
        "used_tool": sum(r["used_tool"] for r in rows),
        "avg_steps": round(sum(r["steps"] for r in rows) / n, 1),
        "avg_sec": round(sum(r["sec"] for r in rows) / n, 1),
    }))


if __name__ == "__main__":
    main()
