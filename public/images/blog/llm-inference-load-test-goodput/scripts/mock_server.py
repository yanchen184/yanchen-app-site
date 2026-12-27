#!/usr/bin/env python3
"""假的 OpenAI-SSE 服務，沒有 GPU 也能先試跑 driver_http.py。

用法：python3 mock_server.py [port]
prompt 含「推理」時，先送 delta.reasoning 再送 delta.content。
"""

import json
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

FIRST_TOKEN_DELAY_S = 0.1
TOKEN_INTERVAL_S = 0.01
TOKENS = 20


class Handler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        prompt = json.loads(body)["messages"][-1]["content"]
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        time.sleep(FIRST_TOKEN_DELAY_S)
        if "推理" in prompt:
            for _ in range(TOKENS):
                self.send_chunk({"choices": [{"delta": {"reasoning": "想"}}]})
        for _ in range(TOKENS):
            self.send_chunk({"choices": [{"delta": {"content": "字"}}]})
        usage = {"prompt_tokens": len(prompt), "completion_tokens": TOKENS}
        self.send_chunk({"choices": [], "usage": usage})
        self.wfile.write(b"data: [DONE]\n\n")

    def send_chunk(self, chunk: dict) -> None:
        self.wfile.write(f"data: {json.dumps(chunk)}\n\n".encode())
        self.wfile.flush()
        time.sleep(TOKEN_INTERVAL_S)

    def log_message(self, *args) -> None:
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"http://127.0.0.1:{port}/v1/chat/completions", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
