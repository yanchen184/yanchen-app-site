"""模擬 ComfyUI：同一組端點，但不算圖。任務送出後 JOB_SECONDS 秒回報完成，用來量 Claude 等待的成本。"""
import json, os, sys, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
SECS = float(sys.argv[2]); JOBS = {}
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, o):
        b = json.dumps(o).encode(); self.send_response(200); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        self.rfile.read(int(self.headers["Content-Length"])); j = str(uuid.uuid4()); JOBS[j] = time.time()
        self.send({"prompt_id": j, "number": 1})
    def do_GET(self):
        now = time.time()
        if self.path == "/system_stats":
            return self.send({"system": {"comfyui_version": "0.3.0"}, "devices": [{"name": "simulated", "vram_free": 11e9}]})
        if self.path == "/queue":
            return self.send({"queue_running": [[0, j] for j, t in JOBS.items() if now - t < SECS], "queue_pending": []})
        j = self.path.split("/")[-1]
        if j in JOBS and now - JOBS[j] >= SECS:
            return self.send({j: {"status": {"status_str": "success"}, "outputs": {"11": {"images": [{"subfolder": "video", "filename": f"mcp_{j[:8]}.mp4"}]}}}})
        self.send({})
ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
