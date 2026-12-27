# run_two_videos_loop.py
import json
import time
import urllib.request
from pathlib import Path

API = "http://127.0.0.1:8188"
WORKFLOW_PATH = Path(__file__).with_name("wan2.2-i2v-api.json")

JOBS = [
    {"name": "walking_loop", "image": "ohwx_walking_start.png",
     "prompt": "anime style, white-haired young man wearing a brown scarf and "
               "white jacket with a star, walking in a smooth circular motion "
               "and returning to the starting pose, hands in pockets, "
               "scarf gently swaying, soft daylight, cinematic, seamless loop",
     "seed": 42},
    {"name": "reading_loop", "image": "ohwx_reading_start.png",
     "prompt": "anime style, white-haired young man wearing a brown scarf and "
               "white jacket with a star, sitting at a desk reading a book, "
               "turning a page and turning it back, returning hand to original position, "
               "warm indoor light from a window, cinematic, seamless loop",
     "seed": 123},
]


def call(path, data=None):
    body = None if data is None else json.dumps(data).encode("utf-8")
    req = urllib.request.Request(f"{API}{path}", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())


def build(image, prompt, seed):
    wf = json.loads(WORKFLOW_PATH.read_text(encoding="utf-8"))
    wf["1"]["inputs"]["image"] = image
    wf["10"]["inputs"]["text"] = prompt
    wf["13"]["inputs"]["noise_seed"] = seed
    wf["12"] = {
        "class_type": "WanFirstLastFrameToVideo",
        "inputs": {
            "positive": ["10", 0], "negative": ["11", 0],
            "vae": ["3", 0],
            "start_image": ["1", 0], "end_image": ["1", 0],
            "width": 480, "height": 848, "length": 129, "batch_size": 1,
        },
    }
    return wf


def submit(job):
    return call("/prompt", {
        "prompt": build(job["image"], job["prompt"], job["seed"]),
        "client_id": f"cli-{job['name']}",
    })["prompt_id"]


def wait_for(prompt_id, name, timeout_sec=1800):
    start = time.time()
    while time.time() - start < timeout_sec:
        entry = call(f"/history/{prompt_id}").get(prompt_id)
        if entry:
            status = entry["status"]["status_str"]
            if status == "error":
                raise RuntimeError(f"[{name}] {entry['status']}")
            if status == "success":
                return [f"{item.get('subfolder', '')}/{item['filename']}".lstrip("/")
                        for out in entry["outputs"].values()
                        for key in ("images", "videos", "gifs")
                        for item in out.get(key, [])]
        running = [q[1] for q in call("/queue")["queue_running"]]
        state = "running" if prompt_id in running else "pending"
        print(f"[{name}] {state} {int(time.time() - start)}s", flush=True)
        time.sleep(8)
    raise TimeoutError(f"[{name}] 超過 {timeout_sec} 秒")


if __name__ == "__main__":
    queued = [(job["name"], submit(job)) for job in JOBS]
    for name, prompt_id in queued:
        print(f"[{name}] 完成：{wait_for(prompt_id, name)}", flush=True)
