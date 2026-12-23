"""claude -p 的乾淨呼叫：不載入 CLAUDE.md、工具、MCP，回傳文字與用量。"""
import json
import re
import subprocess

MODEL = "haiku"
BASE = ["claude", "-p", "--model", MODEL, "--output-format", "json",
        "--tools", "", "--setting-sources", "", "--strict-mcp-config",
        "--disable-slash-commands", "--no-session-persistence"]


def call(prompt, system="你是社群模擬器，只輸出要求的 JSON。", retries=2):
    last = None
    for _ in range(retries + 1):
        p = subprocess.run(BASE + ["--system-prompt", system], input=prompt,
                           capture_output=True, text=True, encoding="utf-8", timeout=300)
        try:
            d = json.loads(p.stdout)
            usage = {"cost_usd": d.get("total_cost_usd", 0),
                     "model": next(iter(d.get("modelUsage", {})), MODEL),
                     "output_tokens": d.get("usage", {}).get("output_tokens", 0)}
            return d["result"], usage
        except (json.JSONDecodeError, KeyError) as e:
            last = f"{e}: {p.stderr[:200]}"
    raise RuntimeError(f"claude -p failed: {last}")


def parse_json(text):
    m = re.search(r"[\[{].*[\]}]", text, re.S)
    if not m:
        raise ValueError(f"no JSON in: {text[:120]}")
    return json.loads(m.group(0))
