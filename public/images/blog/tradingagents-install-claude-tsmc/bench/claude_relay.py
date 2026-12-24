"""OpenAI-compatible relay: /v1/chat/completions -> `claude -p`.

usage: python claude_relay.py <port> <model> <call_log.jsonl>
"""
import json
import os
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT, MODEL, LOG = int(sys.argv[1]), sys.argv[2], sys.argv[3]
TIMEOUT_SEC = 420
LOCK = threading.Lock()
RULES = (
    "Reply with exactly one JSON object and nothing else.\n"
    'To call tools: {"tool_calls":[{"name":"...","arguments":{...}}]}\n'
    'To answer: {"content":"..."}'
)


def flatten(messages):
    """Return (system_text, conversation_text)."""
    system, turns = [], []
    for m in messages:
        content = m.get("content") or ""
        if isinstance(content, list):
            content = "\n".join(p.get("text", "") for p in content)
        if m["role"] == "system":
            system.append(content)
            continue
        calls = "".join(
            f"\n[tool call {c['id']}] {c['function']['name']}({c['function']['arguments']})"
            for c in m.get("tool_calls") or []
        )
        tag = f"tool result {m['tool_call_id']}" if m["role"] == "tool" else m["role"]
        turns.append(f"<{tag}>\n{content}{calls}\n</{tag}>")
    return "\n\n".join(system), "\n\n".join(turns)


def parse(text):
    """Read the JSON object; strict=False accepts raw newlines inside strings."""
    start, end = text.find("{"), text.rfind("}")
    try:
        return json.loads(text[start : end + 1], strict=False)
    except ValueError:
        return {"content": text}


def ask(body):
    system, prompt = flatten(body["messages"])
    tools = [t["function"] for t in body.get("tools") or []]
    if tools:
        system += "\n\nAvailable tools (JSON schema):\n" + json.dumps(tools, ensure_ascii=False)
        if isinstance(body.get("tool_choice"), dict):
            system += f"\nYou must call the tool {body['tool_choice']['function']['name']}."
    system += "\n\n" + RULES
    sys_file = os.path.join(os.path.dirname(LOG) or ".", f"sys-{uuid.uuid4().hex}.txt")
    with open(sys_file, "w", encoding="utf-8") as f:
        f.write(system)
    cmd = ["claude", "-p", "--model", MODEL, "--tools", "", "--strict-mcp-config",
           "--no-session-persistence", "--setting-sources", "", "--output-format", "json",
           "--system-prompt-file", sys_file]
    try:
        proc = subprocess.run(cmd, input=prompt, capture_output=True, text=True,
                              encoding="utf-8", timeout=TIMEOUT_SEC)
        out = json.loads(proc.stdout)
    finally:
        os.remove(sys_file)
    if out.get("is_error"):
        raise RuntimeError(out.get("result"))
    return out, parse(out["result"])


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        run = self.path.split("/")[1]  # /<run>/v1/chat/completions
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        started = time.time()
        try:
            out, obj = ask(body)
        except Exception as exc:  # surfaced to the client as HTTP 500
            self.reply(500, {"error": {"message": str(exc)[:500]}})
            return
        usage = out["usage"]
        prompt_tokens = sum(usage[k] for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
        calls = [{"id": "call_" + uuid.uuid4().hex[:12], "type": "function",
                  "function": {"name": c["name"], "arguments": json.dumps(c.get("arguments", {}), ensure_ascii=False)}}
                 for c in obj.get("tool_calls") or []]
        message = {"role": "assistant", "content": None if calls else str(obj.get("content", ""))}
        if calls:
            message["tool_calls"] = calls
        with LOCK, open(LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps({"run": run, "sec": round(time.time() - started, 1), "in": prompt_tokens,
                                "out": usage["output_tokens"], "tools": [c["function"]["name"] for c in calls]}) + "\n")
        self.reply(200, {"id": "x", "object": "chat.completion", "created": int(started), "model": MODEL,
                         "choices": [{"index": 0, "message": message, "finish_reason": "tool_calls" if calls else "stop"}],
                         "usage": {"prompt_tokens": prompt_tokens, "completion_tokens": usage["output_tokens"],
                                   "total_tokens": prompt_tokens + usage["output_tokens"]}})

    def reply(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


print(f"relay on http://127.0.0.1:{PORT}/<run>/v1 model={MODEL}", flush=True)
ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
