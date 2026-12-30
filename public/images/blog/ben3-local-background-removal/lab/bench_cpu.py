"""CPU-only timing, same 7 inputs. usage: bench_cpu.py <inputs> <weights> <out.json> [threads]"""
import os, sys, json, time, glob
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"; os.environ["HF_HUB_OFFLINE"] = "1"
import torch, psutil
from PIL import Image
from ben3 import BEN3
src, w, out = sys.argv[1:4]
if len(sys.argv) > 4: torch.set_num_threads(int(sys.argv[4]))
psutil.cpu_percent(None); time.sleep(2); idle = psutil.cpu_percent(None)
t = time.perf_counter(); net = BEN3(checkpoint_path=w, device="cpu"); load = time.perf_counter() - t
res = {"device": "cpu", "torch": torch.__version__, "threads": torch.get_num_threads(), "cpu_busy_before_pct": idle, "load_s": round(load, 2), "cases": {}}
for f in sorted(x for x in glob.glob(src + "/a*.*") if "-truth" not in x and not x.endswith(".mp4")):
    im = Image.open(f); im.load(); ts = []
    for _ in range(3):
        t = time.perf_counter(); net.inference(im); ts.append(time.perf_counter() - t)
    k = os.path.splitext(os.path.basename(f))[0]
    res["cases"][k] = {"size": im.size, "runs_s": [round(x, 2) for x in ts], "median_s": round(sorted(ts)[1], 2)}
    print(k, res["cases"][k], flush=True)
mi = psutil.Process().memory_info(); res["peak_ram_mb"] = getattr(mi, "peak_wset", mi.rss) // 2**20
json.dump(res, open(out, "w"), indent=1); print({k: v for k, v in res.items() if k != "cases"})
