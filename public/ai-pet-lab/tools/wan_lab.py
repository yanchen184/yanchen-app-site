"""Run a batch of Wan2.2 jobs through a local ComfyUI API and log time and GPU energy per job.

Usage:
  python wan_lab.py jobs.jsonl results.jsonl

Each line of jobs.jsonl is one job:
  {"id": "a1-1/t2v-s1", "mode": "t2v" | "i2v5b" | "i2v14b" | "flf14b" | "t2i",
   "prompt": "...", "image": "start.png", "end_image": "end.png",
   "seed": 1, "frames": 49, "width": 480, "height": 832, "steps": 20, "out": "path.mp4",
   "weight_dtype": "fp8_e4m3fn",   # optional, 5B only; casts the UNET to fp8 at load time
   "unet": "wan2.2_ti2v_5B_fp8_e4m3fn.safetensors",   # optional, 5B only; default wan2.2_ti2v_5B_fp16.safetensors
   "tiled_decode": true,   # optional, 5B only; VAEDecodeTiled instead of VAEDecode
   "cached_text": true}   # optional; CachedTextEncode from comfyui_readonly_mmap instead of CLIPLoader + CLIPTextEncode

Jobs whose "out" file already exists are skipped, so the batch can be resumed.
GPU power is sampled with nvidia-smi every second while a job runs; energy_wh is the integral.
"""
import json
import shutil
import subprocess
import sys
import threading
import time
import urllib.request
import uuid
from pathlib import Path

SERVER = "http://127.0.0.1:8188"
SERVER_SILENCE_LIMIT_S = 180
COMFY_DIR = Path(r"C:\Users\user\Documents\ComfyUI")

NEGATIVE = (
    "色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，"
    "JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，"
    "形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走"
)


def decode_node(job, samples, vae):
    if not job.get("tiled_decode"):
        return {"class_type": "VAEDecode", "inputs": {"samples": samples, "vae": vae}}
    return {"class_type": "VAEDecodeTiled",
            "inputs": {"samples": samples, "vae": vae, "tile_size": 256, "overlap": 64,
                       "temporal_size": 32, "temporal_overlap": 8}}


def wf_5b(job, image_name):
    save_image = job["mode"] == "t2i"
    wf = {
        "1": {"class_type": "UNETLoader",
              "inputs": {"unet_name": job.get("unet", "wan2.2_ti2v_5B_fp16.safetensors"),
                         "weight_dtype": job.get("weight_dtype", "default")}},
        "2": {"class_type": "CLIPLoader",
              "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "wan2.2_vae.safetensors"}},
        "4": {"class_type": "ModelSamplingSD3", "inputs": {"model": ["1", 0], "shift": 8.0}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": job["prompt"]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": job.get("negative", NEGATIVE)}},
        "7": {"class_type": "Wan22ImageToVideoLatent",
              "inputs": {"vae": ["3", 0], "width": job["width"], "height": job["height"],
                         "length": 1 if save_image else job["frames"], "batch_size": 1}},
        "8": {"class_type": "KSampler",
              "inputs": {"model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
                         "seed": job["seed"], "steps": job.get("steps", 20), "cfg": job.get("cfg", 5.0),
                         "sampler_name": "uni_pc", "scheduler": "simple", "denoise": 1.0}},
        "9": decode_node(job, ["8", 0], ["3", 0]),
    }
    if save_image:
        wf["11"] = {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "ailab/img"}}
    else:
        wf["10"] = {"class_type": "CreateVideo", "inputs": {"images": ["9", 0], "fps": 24.0}}
        wf["11"] = {"class_type": "SaveVideo",
                    "inputs": {"video": ["10", 0], "filename_prefix": "ailab/vid", "format": "mp4", "codec": "h264"}}
    if image_name:
        wf["12"] = {"class_type": "LoadImage", "inputs": {"image": image_name}}
        wf["7"]["inputs"]["start_image"] = ["12", 0]
    return wf


def wf_14b(job, image_name, end_name):
    """Wan2.2 I2V A14B with the lightx2v 4-step LoRA: high-noise expert steps 0-2, low-noise expert steps 2-4, cfg 1."""
    seed = job["seed"]

    def expert(loader_id, unet, lora):
        return {
            loader_id: {"class_type": "UNETLoader", "inputs": {"unet_name": unet, "weight_dtype": "default"}},
            f"{loader_id}l": {"class_type": "LoraLoaderModelOnly",
                              "inputs": {"model": [loader_id, 0], "lora_name": lora, "strength_model": 1.0}},
            f"{loader_id}s": {"class_type": "ModelSamplingSD3", "inputs": {"model": [f"{loader_id}l", 0], "shift": 5.0}},
        }

    def sampler(model, latent, start, end, add_noise, leftover):
        return {"class_type": "KSamplerAdvanced",
                "inputs": {"model": [model, 0], "add_noise": add_noise, "noise_seed": seed, "steps": 4, "cfg": 1.0,
                           "sampler_name": "euler", "scheduler": "simple", "positive": ["7", 0], "negative": ["7", 1],
                           "latent_image": latent, "start_at_step": start, "end_at_step": end,
                           "return_with_leftover_noise": leftover}}

    wf = {
        **expert("1", "wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors",
                 "wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors"),
        **expert("2", "wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors",
                 "wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors"),
        "3": {"class_type": "CLIPLoader",
              "inputs": {"clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors", "type": "wan", "device": "default"}},
        "4": {"class_type": "VAELoader", "inputs": {"vae_name": "wan_2.1_vae.safetensors"}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["3", 0], "text": job["prompt"]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["3", 0], "text": job.get("negative", NEGATIVE)}},
        "12": {"class_type": "LoadImage", "inputs": {"image": image_name}},
        "8": sampler("1s", ["7", 2], 0, 2, "enable", "enable"),
        "8b": sampler("2s", ["8", 0], 2, 4, "disable", "disable"),
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8b", 0], "vae": ["4", 0]}},
        "10": {"class_type": "CreateVideo", "inputs": {"images": ["9", 0], "fps": 16.0}},
        "11": {"class_type": "SaveVideo",
               "inputs": {"video": ["10", 0], "filename_prefix": "ailab/vid14", "format": "mp4", "codec": "h264"}},
    }
    common = {"positive": ["5", 0], "negative": ["6", 0], "vae": ["4", 0], "width": job["width"],
              "height": job["height"], "length": job["frames"], "batch_size": 1}
    if end_name:
        wf["13"] = {"class_type": "LoadImage", "inputs": {"image": end_name}}
        wf["7"] = {"class_type": "WanFirstLastFrameToVideo",
                   "inputs": {**common, "start_image": ["12", 0], "end_image": ["13", 0]}}
    else:
        wf["7"] = {"class_type": "WanImageToVideo", "inputs": {**common, "start_image": ["12", 0]}}
    return wf


def use_cached_text(wf):
    """Replace every CLIPLoader + CLIPTextEncode pair with one CachedTextEncode node."""
    loaders = {k: n for k, n in wf.items() if n["class_type"] == "CLIPLoader"}
    cached = {k: {"class_type": "CachedTextEncode",
                  "inputs": {"text": n["inputs"]["text"], "type": loaders[n["inputs"]["clip"][0]]["inputs"]["type"],
                             "clip_name": loaders[n["inputs"]["clip"][0]]["inputs"]["clip_name"]}}
              for k, n in wf.items() if n["class_type"] == "CLIPTextEncode"}
    return {k: cached.get(k, n) for k, n in wf.items() if k not in loaders}


def http(path, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(SERVER + path, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read().decode("utf-8-sig")
    return json.loads(raw)


def stage(path, tag):
    src = Path(path)
    name = f"ailab_{tag}_{src.name}"
    shutil.copy(src, COMFY_DIR / "input" / name)
    return name


class PowerMeter(threading.Thread):
    def __init__(self):
        super().__init__(daemon=True)
        self.samples = []
        self.stop_flag = threading.Event()

    def run(self):
        while not self.stop_flag.is_set():
            try:
                out = subprocess.run(["nvidia-smi", "--query-gpu=power.draw", "--format=csv,noheader,nounits"],
                                     capture_output=True, text=True, timeout=5).stdout.strip()
                self.samples.append((time.time(), float(out.splitlines()[0])))
            except (ValueError, IndexError, subprocess.SubprocessError):
                pass
            self.stop_flag.wait(1.0)

    def energy_wh(self):
        wh = 0.0
        for (t0, p0), (t1, p1) in zip(self.samples, self.samples[1:]):
            wh += (p0 + p1) / 2 * (t1 - t0) / 3600
        return wh

    def avg_w(self):
        return sum(p for _, p in self.samples) / len(self.samples) if self.samples else 0.0


def run_job(job):
    tag = uuid.uuid4().hex[:6]
    image_name = stage(job["image"], tag) if job.get("image") else None
    end_name = stage(job["end_image"], tag + "e") if job.get("end_image") else None
    if job["mode"] in ("i2v14b", "flf14b"):
        wf = wf_14b(job, image_name, end_name)
    else:
        wf = wf_5b(job, image_name)
    if job.get("cached_text"):
        wf = use_cached_text(wf)
    prompt_id = http("/prompt", {"prompt": wf, "client_id": str(uuid.uuid4())})["prompt_id"]
    meter = PowerMeter()
    meter.start()
    t0 = time.time()
    last_reply = t0
    while True:
        try:
            hist = http(f"/history/{prompt_id}")
            last_reply = time.time()
        except (TimeoutError, OSError):
            if time.time() - last_reply > SERVER_SILENCE_LIMIT_S:
                raise
            hist = {}
        if prompt_id in hist:
            entry = hist[prompt_id]
            break
        time.sleep(2)
    elapsed = time.time() - t0
    meter.stop_flag.set()
    meter.join()
    if entry["status"].get("status_str") == "error":
        raise RuntimeError(json.dumps(entry["status"], ensure_ascii=False)[:2000])
    files = [f for node in entry["outputs"].values() for f in node.get("images", []) + node.get("videos", [])]
    if not files:
        raise RuntimeError("no output: " + json.dumps(entry["outputs"])[:500])
    f = files[0]
    src = COMFY_DIR / "output" / f.get("subfolder", "") / f["filename"]
    dst = Path(job["out"])
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, dst)
    return {"elapsed_s": round(elapsed, 1), "avg_w": round(meter.avg_w(), 1), "energy_wh": round(meter.energy_wh(), 2)}


def main():
    jobs_path, results_path = Path(sys.argv[1]), Path(sys.argv[2])
    jobs = [json.loads(line) for line in jobs_path.read_text(encoding="utf-8").splitlines() if line.strip()]
    for i, job in enumerate(jobs, 1):
        if Path(job["out"]).exists():
            continue
        print(f"[{i}/{len(jobs)}] START {job['id']} {time.strftime('%H:%M:%S')}", flush=True)
        rec = {"id": job["id"], "mode": job["mode"], "seed": job["seed"], "frames": job.get("frames", 1),
               "width": job["width"], "height": job["height"], "out": job["out"],
               "started": time.strftime("%Y-%m-%d %H:%M:%S")}
        try:
            rec.update(run_job(job))
            rec["ok"] = True
        except Exception as exc:  # keep the batch going; the failure is recorded in results
            rec.update({"ok": False, "error": str(exc)[:2000]})
        with results_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
        print(f"[{i}/{len(jobs)}] END {job['id']} {rec.get('elapsed_s')}s ok={rec['ok']}", flush=True)
    print("BATCHDONE", flush=True)


if __name__ == "__main__":
    main()
