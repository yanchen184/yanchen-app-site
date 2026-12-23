"""照 Hugging Face Agents Course Unit 1「Dummy Agent Library」手寫 ReAct 迴圈，
比較「不設 stop」與「stop=['Observation:']」兩種條件下，模型自己捏造 Observation 的次數。

模型走本機 ollama，options.num_gpu=0 強制只用 CPU。
用法：python -I -X utf8 dummy_agent_experiment.py <ollama 模型名> <每組次數>
"""
import json
import re
import sys
import time
import urllib.request

OLLAMA = "http://127.0.0.1:11434/api/chat"

# 課程原文的 SYSTEM_PROMPT（units/en/unit1/dummy-agent-library.mdx）
SYSTEM_PROMPT = """Answer the following questions as best you can. You have access to the following tools:

get_weather: Get the current weather in a given location

The way you use the tools is by specifying a json blob.
Specifically, this json should have an `action` key (with the name of the tool to use) and an `action_input` key (with the input to the tool going here).

The only values that should be in the "action" field are:
get_weather: Get the current weather in a given location, args: {"location": {"type": "string"}}
example use :

{{
  "action": "get_weather",
  "action_input": {"location": "New York"}
}}


ALWAYS use the following format:

Question: the input question you must answer
Thought: you should always think about one action to take. Only one action at a time in this format:
Action:

$JSON_BLOB (inside markdown cell)

Observation: the result of the action. This Observation is unique, complete, and the source of truth.
... (this Thought/Action/Observation can repeat N times, you should take several steps when needed. The $JSON_BLOB must be formatted as markdown and only use a SINGLE action at a time.)

You must always end your output with the following format:

Thought: I now know the final answer
Final Answer: the final answer to the original input question

Now begin! Reminder to ALWAYS use the exact characters `Final Answer:` when you provide a definitive answer. """

QUESTION = "What's the weather in London?"


def get_weather(location: str) -> str:
    """課程用的假工具：回固定字串，用來分辨答案是不是真的來自工具。"""
    return f"the weather in {location} is sunny with low temperatures. \n"


def chat(model: str, messages: list[dict], stop: list[str] | None) -> tuple[str, float]:
    options = {"num_gpu": 0, "temperature": 0.7, "num_predict": 300}
    if stop:
        options["stop"] = stop
    body = json.dumps({"model": model, "messages": messages, "stream": False, "options": options}).encode()
    req = urllib.request.Request(OLLAMA, data=body, headers={"Content-Type": "application/json"})
    t0 = time.time()
    with urllib.request.urlopen(req, timeout=600) as r:
        out = json.load(r)["message"]["content"]
    return out, time.time() - t0


def run_once(model: str, use_stop: bool) -> dict:
    messages = [{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": QUESTION}]
    first, sec1 = chat(model, messages, ["Observation:"] if use_stop else None)
    fabricated = "Observation:" in first  # 模型自己寫出了 Observation
    action = re.search(r'"action"\s*:\s*"get_weather"', first) is not None
    result = {"fabricated_observation": fabricated, "called_tool_format": action, "sec": round(sec1, 1)}
    if use_stop and action:
        m = re.search(r'"location"\s*:\s*"([^"]+)"', first)
        obs = get_weather(m.group(1) if m else "London")
        messages.append({"role": "assistant", "content": first + "Observation:\n" + obs})
        final, sec2 = chat(model, messages, None)
        result["final_uses_tool_result"] = "sunny" in final.lower()
        result["sec"] = round(sec1 + sec2, 1)
    else:
        result["final_uses_tool_result"] = False
    result["first_output_head"] = first[:160].replace("\n", " ")
    return result


def main() -> None:
    model, n = sys.argv[1], int(sys.argv[2])
    summary = {}
    for use_stop in (False, True):
        key = "stop=Observation:" if use_stop else "no stop"
        rows = [run_once(model, use_stop) for _ in range(n)]
        for i, r in enumerate(rows, 1):
            print(json.dumps({"model": model, "cond": key, "run": i, **r}, ensure_ascii=False))
        summary[key] = {
            "runs": n,
            "fabricated_observation": sum(r["fabricated_observation"] for r in rows),
            "tool_call_format_ok": sum(r["called_tool_format"] for r in rows),
            "final_answer_from_tool": sum(r["final_uses_tool_result"] for r in rows),
            "avg_sec": round(sum(r["sec"] for r in rows) / n, 1),
        }
    print("SUMMARY", json.dumps({"model": model, **summary}, ensure_ascii=False))


if __name__ == "__main__":
    main()
