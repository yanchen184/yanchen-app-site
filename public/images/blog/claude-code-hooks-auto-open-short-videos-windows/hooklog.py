"""Hook 探針：把每次觸發的事件名、時間與關鍵欄位附加到 events.jsonl。"""
import json, sys, time, pathlib
data = json.load(sys.stdin)
rec = {"t": round(time.time(), 3), "event": data.get("hook_event_name")}
for k in ("source", "reason", "via", "notification_type", "stop_hook_active"):
    if k in data: rec[k] = data[k]
if "background_tasks" in data: rec["background_tasks"] = len(data["background_tasks"])
with open(pathlib.Path(__file__).with_name("events.jsonl"), "a", encoding="utf-8") as f:
    f.write(json.dumps(rec, ensure_ascii=False) + "\n")
