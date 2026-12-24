"""Run ComfyUI Wan2.2 jobs from a JSONL file and log time, peak VRAM and GPU energy per job.

Usage: python lab.py <jobs.jsonl> <results.jsonl> [--server http://127.0.0.1:8188]

Job fields: id, mode (ti2v5b | control5b | v2v5b | i2v14b | sd15), prompt, seed, and optionally negative, width, height, frames,
steps, cfg, shift, image (file in the input folder), control (video file in the input folder), unet, dtype,
save (mp4 | png), denoise (v2v5b, with the source video in "control"). Jobs whose id is already in the results file with status ok are skipped.
"""
from __future__ import annotations

import argparse
import ctypes
import json
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

import psutil

CLIP = "umt5_xxl_fp8_e4m3fn_scaled.safetensors"
NEGATIVE = "low quality, blurry, distorted, deformed, extra limbs, extra fingers, text, watermark, static, still frame"
DEFAULTS = {"width": 480, "height": 832, "frames": 49, "steps": 20, "cfg": 5.0, "shift": 8.0, "dtype": "default",
            "save": "mp4", "negative": NEGATIVE}
UNETS = {"ti2v5b": "wan2.2_ti2v_5B_fp8_e4m3fn.safetensors", "control5b": "wan2.2_fun_control_5B_fp8_e4m3fn.safetensors",
         "v2v5b": "wan2.2_ti2v_5B_fp8_e4m3fn.safetensors"}


def node(class_type: str, **inputs) -> dict:
    return {"class_type": class_type, "inputs": inputs}


def text_nodes(job: dict) -> dict:
    return {"pos": node("CachedTextEncode", text=job["prompt"], clip_name=CLIP, type="wan"),
            "neg": node("CachedTextEncode", text=job["negative"], clip_name=CLIP, type="wan")}


def decode(samples: list) -> dict:
    """Tiled decoding keeps the VAE under about 4 GB; the plain decoder ran out of memory at 480x832x49."""
    return node("VAEDecodeTiled", samples=samples, vae=["vae", 0], tile_size=512, overlap=64, temporal_size=64, temporal_overlap=8)


def graph_5b(job: dict) -> dict:
    size = {"width": job["width"], "height": job["height"], "length": job["frames"], "batch_size": 1}
    g = {**text_nodes(job),
         "unet": node("UNETLoader", unet_name=job.get("unet") or UNETS[job["mode"]], weight_dtype=job["dtype"]),
         "vae": node("VAELoader", vae_name="wan2.2_vae.safetensors"),
         "shift": node("ModelSamplingSD3", model=["unet", 0], shift=job["shift"])}
    if job.get("image"):
        g["img"] = node("LoadImage", image=job["image"])
    if job["mode"] == "control5b":
        extra = {"ref_image": ["img", 0]} if job.get("image") else {}
        g["ctl"] = node("LoadVideo", file=job["control"])
        g["ctlf"] = node("GetVideoComponents", video=["ctl", 0])
        g["lat"] = node("Wan22FunControlToVideo", positive=["pos", 0], negative=["neg", 0], vae=["vae", 0],
                        control_video=["ctlf", 0], **size, **extra)
        pos, neg, latent = ["lat", 0], ["lat", 1], ["lat", 2]
    elif job["mode"] == "v2v5b":
        g["ctl"] = node("LoadVideo", file=job["control"])
        g["ctlf"] = node("GetVideoComponents", video=["ctl", 0])
        g["lat"] = node("VAEEncode", pixels=["ctlf", 0], vae=["vae", 0])
        pos, neg, latent = ["pos", 0], ["neg", 0], ["lat", 0]
    else:
        extra = {"start_image": ["img", 0]} if job.get("image") else {}
        g["lat"] = node("Wan22ImageToVideoLatent", vae=["vae", 0], **size, **extra)
        pos, neg, latent = ["pos", 0], ["neg", 0], ["lat", 0]
    if job.get("control_steps"):
        # The control model lays out the first steps, then the plain model takes over with the same prompt and no control.
        common = dict(noise_seed=job["seed"], steps=job["steps"], cfg=job["cfg"], sampler_name="uni_pc", scheduler="simple")
        g["unet2"] = node("UNETLoader", unet_name=UNETS["ti2v5b"], weight_dtype=job["dtype"])
        g["shift2"] = node("ModelSamplingSD3", model=["unet2", 0], shift=job["shift"])
        g["ks1"] = node("KSamplerAdvanced", model=["shift", 0], add_noise="enable", positive=pos, negative=neg, latent_image=latent,
                        start_at_step=0, end_at_step=job["control_steps"], return_with_leftover_noise="enable", **common)
        g["ks"] = node("KSamplerAdvanced", model=["shift2", 0], add_noise="disable", positive=["pos", 0], negative=["neg", 0],
                       latent_image=["ks1", 0], start_at_step=job["control_steps"], end_at_step=job["steps"],
                       return_with_leftover_noise="disable", **common)
    else:
        g["ks"] = node("KSampler", model=["shift", 0], seed=job["seed"], steps=job["steps"], cfg=job["cfg"],
                       sampler_name="uni_pc", scheduler="simple", positive=pos, negative=neg, latent_image=latent, denoise=job.get("denoise", 1.0))
    g["dec"] = decode(["ks", 0])
    return g


def graph_14b(job: dict) -> dict:
    g = {**text_nodes(job), "vae": node("VAELoader", vae_name="wan_2.1_vae.safetensors"),
         "img": node("LoadImage", image=job["image"]),
         "lat": node("WanImageToVideo", positive=["pos", 0], negative=["neg", 0], vae=["vae", 0], width=job["width"],
                     height=job["height"], length=job["frames"], batch_size=1, start_image=["img", 0])}
    latent = ["lat", 2]
    for noise, start, end in (("high", 0, 2), ("low", 2, 10000)):
        g[f"u{noise}"] = node("UNETLoader", unet_name=f"wan2.2_i2v_{noise}_noise_14B_fp8_scaled.safetensors", weight_dtype="default")
        g[f"l{noise}"] = node("LoraLoaderModelOnly", model=[f"u{noise}", 0], strength_model=1.0,
                              lora_name=f"wan2.2_i2v_lightx2v_4steps_lora_v1_{noise}_noise.safetensors")
        g[f"s{noise}"] = node("ModelSamplingSD3", model=[f"l{noise}", 0], shift=5.0)
        g[f"k{noise}"] = node("KSamplerAdvanced", model=[f"s{noise}", 0], add_noise="enable" if noise == "high" else "disable",
                              noise_seed=job["seed"], steps=4, cfg=1.0, sampler_name="euler", scheduler="simple",
                              positive=["lat", 0], negative=["lat", 1], latent_image=latent, start_at_step=start,
                              end_at_step=end, return_with_leftover_noise="enable" if noise == "high" else "disable")
        latent = [f"k{noise}", 0]
    g["dec"] = decode(latent)
    return g


def graph_sd15(job: dict) -> dict:
    g = {"ck": node("CheckpointLoaderSimple", ckpt_name=job.get("ckpt", "v1-5-pruned-emaonly.safetensors")),
         "pos": node("CLIPTextEncode", clip=["ck", 1], text=job["prompt"]),
         "neg": node("CLIPTextEncode", clip=["ck", 1], text=job["negative"]),
         "img": node("LoadImage", image=job["image"]),
         "edge": node("Canny", image=["img", 0], low_threshold=0.15, high_threshold=0.35),
         "cn": node("ControlNetLoader", control_net_name=job.get("controlnet", "control_v11p_sd15_lineart_fp16.safetensors")),
         "lat": node("EmptyLatentImage", width=job["width"], height=job["height"], batch_size=1)}
    hint = ["img", 0] if job.get("raw_hint") else ["edge", 0]
    g["cna"] = node("ControlNetApplyAdvanced", positive=["pos", 0], negative=["neg", 0], control_net=["cn", 0], image=hint,
                    strength=job.get("strength", 0.8), start_percent=0.0, end_percent=job.get("end_percent", 0.8))
    g["ks"] = node("KSampler", model=["ck", 0], seed=job["seed"], steps=25, cfg=7.0, sampler_name="dpmpp_2m", scheduler="karras",
                   positive=["cna", 0], negative=["cna", 1], latent_image=["lat", 0], denoise=1.0)
    g["dec"] = node("VAEDecode", samples=["ks", 0], vae=["ck", 2])
    return g


def build(job: dict) -> dict:
    g = {"i2v14b": graph_14b, "sd15": graph_sd15}.get(job["mode"], graph_5b)(job)
    if job["save"] == "png" or job["frames"] == 1:
        g["out"] = node("SaveImage", images=["dec", 0], filename_prefix=job["id"])
    else:
        fps = job.get("fps", 16 if job["mode"] == "i2v14b" else 24)
        g["vid"] = node("CreateVideo", images=["dec", 0], fps=fps)
        g["out"] = node("SaveVideo", video=["vid", 0], filename_prefix=job["id"], format="mp4", codec="h264")
    return g


class GpuMeter(threading.Thread):
    """Samples memory.used and power.draw twice a second while a job runs."""

    def __init__(self) -> None:
        super().__init__(daemon=True)
        self.samples: list[tuple[float, float, float]] = []
        self.proc = subprocess.Popen(["nvidia-smi", "--query-gpu=memory.used,power.draw", "--format=csv,noheader,nounits",
                                      "-lms", "500"], stdout=subprocess.PIPE, text=True)

    def run(self) -> None:
        for line in self.proc.stdout:
            try:
                mem, watt = (float(v) for v in line.split(","))
            except ValueError:
                continue
            self.samples.append((time.time(), mem, watt))

    def stop(self) -> dict:
        self.proc.terminate()
        self.join(timeout=3)
        s = self.samples
        joules = sum((b[0] - a[0]) * (a[2] + b[2]) / 2 for a, b in zip(s, s[1:]))
        return {"vram_peak_mb": max((x[1] for x in s), default=0), "wh": round(joules / 3600, 3),
                "watt_avg": round(joules / max(s[-1][0] - s[0][0], 1e-6), 1) if len(s) > 1 else 0}


def log_facts(log: Path, offset: int) -> dict:
    """Sampler speed and how much of the diffusion model stayed on the GPU, read from the ComfyUI log."""
    if not log.exists():
        return {}
    with log.open("rb") as fh:
        fh.seek(offset)
        text = fh.read().decode("utf-8", "ignore")
    facts = {}
    if speeds := re.findall(r"100%\|[^\r\n]*?([\d.]+)(s/it|it/s)\]", text):
        value, unit = speeds[-1]
        facts["s_per_it"] = float(value) if unit == "s/it" else round(1 / float(value), 3)
    for loaded, rest in re.findall(r"loaded partially; [\d.]+ MB usable, ([\d.]+) MB loaded, ([\d.]+) MB offloaded", text):
        facts.setdefault("partial", []).append([float(loaded), float(rest)])
    facts["full"] = [float(v) for v in re.findall(r"loaded completely; [\d.]+ MB usable, ([\d.]+) MB loaded", text)]
    return facts


def call(server: str, path: str, payload: dict | None = None) -> dict:
    data = json.dumps(payload).encode() if payload is not None else None
    request = urllib.request.Request(server + path, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        raise RuntimeError(error.read().decode()[:1500]) from error


def unload_ollama() -> None:
    """Frees the GPU held by Ollama models. Models that run on the CPU are left alone: other jobs are using them."""
    try:
        for model in call("http://127.0.0.1:11434", "/api/ps").get("models", []):
            if model.get("size_vram", 0) > 0:
                subprocess.run(["ollama", "stop", model["name"]], check=False, capture_output=True)
                print("ollama stop", model["name"], flush=True)
    except (OSError, RuntimeError):
        pass


def commit_free_gb() -> float:
    """Memory Windows can still promise to programs. ComfyUI dies without a message when this runs out."""
    fields = [("length", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(n, ctypes.c_ulonglong) for n in "tphys aphys tpage apage tvirt avirt aext".split()]
    status = type("MemoryStatus", (ctypes.Structure,), {"_fields_": fields})()
    status.length = ctypes.sizeof(status)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status))
    return status.apage / 1024**3


def comfy_commit_gb() -> float:
    sizes = [p.memory_info().private for p in psutil.process_iter(["cmdline"]) if "paths.yaml" in " ".join(p.info["cmdline"] or [])]
    return max(sizes, default=0) / 1024**3


def wait_for_memory(need_gb: float = 10.0, limit_s: int = 3600) -> None:
    """need_gb covers ComfyUI with a model loaded, so what it already holds is subtracted; 3 GB always stays free."""
    start = time.time()
    while commit_free_gb() < max(3.0, need_gb - comfy_commit_gb()) and time.time() - start < limit_s:
        time.sleep(5)
    if (waited := time.time() - start) > 5:
        print(f"waited {waited:.0f} s for memory, {commit_free_gb():.1f} GB free", flush=True)


def run_job(server: str, job: dict) -> dict:
    cap_file = Path(__file__).parent / "nodes/comfyui_readonly_mmap/vram_cap_mb.txt"
    cap_file.unlink(missing_ok=True)
    if job.get("vram_cap_mb") is not None:
        cap_file.write_text(str(job["vram_cap_mb"]))
    unload_ollama()
    wait_for_memory()
    meter = GpuMeter()
    meter.start()
    log = Path(__file__).parent / "comfy.log"
    offset = log.stat().st_size if log.exists() else 0
    start = time.time()
    try:
        prompt_id = call(server, "/prompt", {"prompt": build(job)})["prompt_id"]
        while True:
            history = call(server, f"/history/{prompt_id}")
            if prompt_id in history:
                break
            time.sleep(0.5)
    finally:
        usage = meter.stop()
    entry = history[prompt_id]
    messages = dict((m[0], m[1]) for m in entry["status"]["messages"])
    done = messages.get("execution_success") or messages.get("execution_error") or {}
    files = [f"{i['subfolder']}/{i['filename']}".lstrip("/") for o in entry["outputs"].values() for v in o.values()
             if isinstance(v, list) for i in v if isinstance(i, dict) and "filename" in i]
    result = {"status": "ok" if "execution_success" in messages else "error", "seconds": round(time.time() - start, 1),
              **usage, **log_facts(log, offset), "files": files}
    if result["status"] == "error":
        result["error"] = str(done.get("exception_message"))[:300]
    return result


def wait_for_server(server: str) -> None:
    for _ in range(60):
        try:
            call(server, "/system_stats")
            return
        except OSError:
            time.sleep(3)
    sys.exit("ComfyUI is not answering")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("jobs", type=Path)
    parser.add_argument("results", type=Path)
    parser.add_argument("--server", default="http://127.0.0.1:8188")
    args = parser.parse_args()
    done = set()
    if args.results.exists():
        done = {r["id"] for r in map(json.loads, args.results.read_text("utf-8").splitlines()) if r["status"] == "ok"}
    failures = 0
    for line in args.jobs.read_text("utf-8").splitlines():
        job = {**DEFAULTS, **json.loads(line)}
        if job["id"] in done:
            continue
        for attempt in range(4):
            wait_for_server(args.server)
            try:
                result = {**job, **run_job(args.server, job), "attempt": attempt + 1}
                break
            except OSError as error:
                print(job["id"], "server lost:", error, flush=True)
        else:
            sys.exit("ComfyUI keeps stopping")
        with args.results.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(result, ensure_ascii=False) + "\n")
        print(job["id"], result["status"], result["seconds"], "s", result["vram_peak_mb"], "MB", result["wh"], "Wh",
              result.get("error", ""), flush=True)
        failures += result["status"] != "ok"
        if failures >= 3:
            sys.exit("stopped after 3 failed jobs")
    print("ALL DONE", flush=True)


if __name__ == "__main__":
    main()
