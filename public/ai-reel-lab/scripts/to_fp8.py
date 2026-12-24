"""Store a model's large matrices as fp8 e4m3fn, one tensor at a time with plain file reads, so it needs almost no memory.
Usage: python to_fp8.py <in> <out> <fp8 file to copy the dtype choice from>"""
import json, struct, sys, math, torch
def header(path):
    with open(path, "rb") as f:
        n = struct.unpack("<Q", f.read(8))[0]; h = json.loads(f.read(n)); h.pop("__metadata__", None)
    return h, 8 + n
TORCH = {"BF16": torch.bfloat16, "F16": torch.float16, "F32": torch.float32}
src, dst, ref = sys.argv[1:]
kinds = {k: v["dtype"] for k, v in header(ref)[0].items()}; info, base = header(src)
new, pos = {}, 0
for k, v in info.items():
    kind = "F8_E4M3" if kinds.get(k) == "F8_E4M3" else "F16"; size = math.prod(v["shape"]) * (1 if kind == "F8_E4M3" else 2)
    new[k] = {"dtype": kind, "shape": v["shape"], "data_offsets": [pos, pos + size]}; pos += size
text = json.dumps(new).encode(); text += b" " * (-len(text) % 8)
with open(src, "rb") as f, open(dst, "wb") as out:
    out.write(struct.pack("<Q", len(text)) + text)
    for k, v in info.items():
        a, b = v["data_offsets"]; f.seek(base + a)
        t = torch.frombuffer(bytearray(f.read(b - a)), dtype=TORCH[v["dtype"]])
        out.write(t.to(torch.float8_e4m3fn if new[k]["dtype"] == "F8_E4M3" else torch.float16).view(torch.uint8).numpy().tobytes())
print("fp8 tensors", sum(v["dtype"] == "F8_E4M3" for v in new.values()), "of", len(new), "bytes", pos)
