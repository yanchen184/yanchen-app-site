"""Convert a ComfyUI diffusion model (e.g. wan2.2_ti2v_5B_fp16.safetensors) to an fp8_e4m3fn safetensors file.

Usage (run with the Python that runs ComfyUI):
  python convert_fp8.py <ComfyUI source dir> <src.safetensors> <dst.safetensors>

The model is loaded through comfy.sd.load_diffusion_model with dtype float8_e4m3fn, so the layers ComfyUI keeps
in higher precision stay that way. Prints the dtype count and timings.
"""
from __future__ import annotations

import sys
import time
from collections import Counter


def main() -> None:
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    comfy_dir, src, dst = sys.argv[1:]
    sys.path.insert(0, comfy_dir)
    import torch
    import comfy.sd
    from safetensors.torch import save_file

    start = time.time()
    model = comfy.sd.load_diffusion_model(src, model_options={"dtype": torch.float8_e4m3fn})
    state = {k: v.contiguous() for k, v in model.model.diffusion_model.state_dict().items()}
    print("dtypes", dict(Counter(str(v.dtype) for v in state.values())), "load_s", round(time.time() - start, 1))
    save_file(state, dst)
    print("saved", dst, "total_s", round(time.time() - start, 1))


if __name__ == "__main__":
    main()
