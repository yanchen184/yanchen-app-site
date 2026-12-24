"""MMAudio 批次:模型載入一次,多支影片 × 多個 seed。用法: python mma_batch.py <variant> <outdir> <seeds>
要在放 weights/ 與 ext_weights/ 的資料夾執行,PYTHONPATH 指到 MMAudio repo。"""
import sys, time, json, copy
from pathlib import Path
import torch, torchaudio
from mmaudio.eval_utils import all_model_cfg, generate, load_video
from mmaudio.model.flow_matching import FlowMatching
from mmaudio.model.networks import get_my_mmaudio
from mmaudio.model.utils.features_utils import FeaturesUtils
P = {"door-ball": "a wooden door slams shut, then a rubber ball bounces twice on the floor",
     "hammer": "a hammer hits a nail into wood four times",
     "glass-metal": "a drinking glass shatters on the floor, then a metal wrench clangs on the floor",
     "footsteps": "footsteps of one person walking on a hard floor, five steps",
     "ball-3d": "a rubber ball bounces four times on a wooden floor"}
NEG = "music, speech, voice"
variant, out, n = sys.argv[1], Path(sys.argv[2]), int(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
with torch.inference_mode():
    t0 = time.time(); m = all_model_cfg[variant]; seq = m.seq_cfg; dt = torch.bfloat16
    net = get_my_mmaudio(m.model_name).to("cuda", dt).eval(); net.load_weights(torch.load(m.model_path, map_location="cuda", weights_only=True))
    fu = FeaturesUtils(tod_vae_ckpt=m.vae_path, synchformer_ckpt=m.synchformer_ckpt, enable_conditions=True, mode=m.mode, bigvgan_vocoder_ckpt=m.bigvgan_16k_path, need_vae_encoder=False).to("cuda", dt).eval()
    fm = FlowMatching(min_sigma=0, inference_mode="euler", num_steps=25)
    log = {"variant": variant, "load_s": round(time.time() - t0, 1), "runs": []}; print("loaded", log["load_s"], flush=True)
    for clip, prompt in P.items():
        v = load_video(Path(f"../clips/{clip}.mp4"), 6.0); seq.duration = v.duration_sec
        net.update_seq_lengths(seq.latent_seq_len, seq.clip_seq_len, seq.sync_seq_len)
        for s in range(1, n + 1):
            t0 = time.time(); rng = torch.Generator(device="cuda"); rng.manual_seed(s)
            a = generate(v.clip_frames.unsqueeze(0), v.sync_frames.unsqueeze(0), [prompt], negative_text=[NEG], feature_utils=fu, net=net, fm=fm, rng=rng, cfg_strength=4.5).float().cpu()[0]
            f = out / f"{clip}.s{s}.wav"; torchaudio.save(str(f), a, seq.sampling_rate)
            log["runs"].append({"clip": clip, "seed": s, "s": round(time.time() - t0, 2)}); print(clip, s, log["runs"][-1]["s"], flush=True)
    log["vram_gb"] = round(torch.cuda.max_memory_allocated() / 2**30, 2); (out / "log.json").write_text(json.dumps(log)); print("DONE", log["vram_gb"], flush=True)
