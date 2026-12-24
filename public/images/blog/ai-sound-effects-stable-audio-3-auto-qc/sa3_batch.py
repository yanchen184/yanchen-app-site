"""Stable Audio 3 Small SFX(TFLite,CPU)批次生成:模型常駐,只重跑取樣與解碼。
用法: python sa3_batch.py <sa3 repo>/optimized/tflite catalog.json <outdir> --seeds 5 --shard 0/4 --threads 8"""
import argparse, json, sys, time
from pathlib import Path
import numpy as np
a = argparse.ArgumentParser(); a.add_argument("repo"); a.add_argument("catalog"); a.add_argument("out"); a.add_argument("--seeds", type=int, default=5); a.add_argument("--shard", default="0/1"); a.add_argument("--threads", type=int, default=8); a.add_argument("--limit", type=int, default=0); a = a.parse_args()
sys.path.insert(0, str(Path(a.repo).resolve() / "scripts")); sys.path.insert(0, str(Path(a.repo).resolve()))
import sa3_tflite as S
P = S.P; SEC, STEPS, CFG = 4.0, 8, 3.0; NEG = "music, melody, singing, speech, voice"
out = Path(a.out); out.mkdir(parents=True, exist_ok=True); i, n = map(int, a.shard.split("/"))
cat = json.loads(Path(a.catalog).read_text(encoding="utf-8"))[i::n]; cat = cat[:a.limit] if a.limit else cat
t0 = time.time(); tok = P.Tokenizer(); t5 = P.T5GemmaTFLite(S.ensure_local(S.T5_REL), a.threads)
def enc(t): ids, m = tok(t); return t5(ids, m), m.astype(np.float32)
nh, nm = enc(NEG); L = S.valid_T_lat(SEC); dit = None; log = []
dec = S.RungDecoder(S.ensure_local(S.dec_rel("same-s", "w8a8")), threads=a.threads, trim=S.RUNG_TRIM["same-s"], max_rung=None)
sig = P.build_pingpong_schedule(STEPS, 1.0)
for c in cat:
    h, m = enc(c["prompt"])
    for s in range(1, a.seeds + 1):
        f = out / f"{c['id']}__s{s}.wav"
        if f.exists(): continue
        t = time.time()
        kw = dict(cfg=CFG, apg=1.0, null_hidden=nh, null_mask=nm, local_add_cond=None)
        if dit is None or not hasattr(dit, "set_conditioning"): dit = S.make_dit_backend(S.ensure_local(S.dit_rel("sm-sfx", "w8a8")), L, h, m, SEC, a.threads, batched=True, **kw)
        else: dit.set_conditioning(L, h, m, SEC, **kw)
        if not log: print("load", round(time.time() - t0, 1), type(dit).__name__, flush=True)
        x0, noise = P.make_noise(L, STEPS, s); lat = P.sample(dit, x0, noise, sig, None, None, on_step=lambda *_: None, paste_back=None)
        lat = np.concatenate([lat, lat[:, :, -1:]], axis=2) if L % 2 else lat
        P.save_wav(str(f), dec.decode(lat)[0][:, : int(SEC * S.SAMPLE_RATE)]); log.append(round(time.time() - t, 2)); print(f.name, log[-1], flush=True)
print("DONE", len(log), "median", float(np.median(log)) if log else None, "wall", round(time.time() - t0, 1), flush=True)
