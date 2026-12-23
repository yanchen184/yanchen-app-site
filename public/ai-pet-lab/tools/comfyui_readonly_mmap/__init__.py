"""ComfyUI custom node pack: load .safetensors through a read-only file mapping, and cache prompt embeddings on disk.

The stock loader maps the file copy-on-write and also allocates a second, uninitialised copy of every
layer. On Windows both are charged to the system commit limit, so a 6.7 GB text encoder needs about
13 GB of free commit before the first sampling step. This pack
  1. maps the file read-only (no commit charge) and builds tensors on top of the mapping,
  2. gives large layers a one-element placeholder while the model object is constructed,
  3. assigns the mapped tensors as the layer weights instead of copying them,
  4. points the weights back to the mapping when a model leaves the GPU,
  5. on Windows, caps the free VRAM that ComfyUI sees at (free commit - COMMIT_MARGIN_GB) / COMMIT_PER_VRAM_BYTE.
     GPU allocations are charged to commit too; with the cap ComfyUI streams layers instead of failing.
The CachedTextEncode node stores each encoded prompt in <ComfyUI output>/cond_cache, so the text encoder is
loaded only for prompts that have not been encoded before.
Tested with ComfyUI 0.3.71 on Windows 11.
"""
import contextlib
import ctypes
import gc
import hashlib
import json
import logging
import mmap
import struct
import sys
import warnings
from pathlib import Path

import torch

import comfy.model_management
import comfy.model_patcher
import comfy.sd
import comfy.utils
import folder_paths

PLACEHOLDER_MIN_ELEMENTS = 4096
COMMIT_MARGIN_GB = 3.0
COMMIT_PER_VRAM_BYTE = 2
DTYPES = {
    "F64": torch.float64, "F32": torch.float32, "F16": torch.float16, "BF16": torch.bfloat16,
    "F8_E4M3": torch.float8_e4m3fn, "F8_E5M2": torch.float8_e5m2,
    "I64": torch.int64, "I32": torch.int32, "I16": torch.int16, "I8": torch.int8, "U8": torch.uint8, "BOOL": torch.bool,
}
_stock_load_torch_file = comfy.utils.load_torch_file
_stock_load_state_dict = torch.nn.Module.load_state_dict
_stock_empty = torch.empty
_stock_unpatch = comfy.model_patcher.ModelPatcher.unpatch_model

_stock_get_free_memory = comfy.model_management.get_free_memory


def read_only_state_dict(path):
    with open(path, "rb") as fh:
        header_len = struct.unpack("<Q", fh.read(8))[0]
        header = json.loads(fh.read(header_len))
        view = mmap.mmap(fh.fileno(), 0, access=mmap.ACCESS_READ)
    metadata = header.pop("__metadata__", None)
    state = {}
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        for name, info in header.items():
            begin, end = info["data_offsets"]
            dtype = DTYPES[info["dtype"]]
            if begin == end:
                state[name] = _stock_empty(info["shape"], dtype=dtype)
                continue
            count = (end - begin) // dtype.itemsize
            state[name] = torch.frombuffer(view, dtype=dtype, count=count, offset=8 + header_len + begin).reshape(info["shape"])
    return state, metadata


def load_torch_file(ckpt, safe_load=False, device=None, return_metadata=False):
    on_cpu = device is None or torch.device(device).type == "cpu"
    if not (on_cpu and str(ckpt).lower().endswith((".safetensors", ".sft"))):
        return _stock_load_torch_file(ckpt, safe_load=safe_load, device=device, return_metadata=return_metadata)
    state, metadata = read_only_state_dict(ckpt)
    return (state, metadata) if return_metadata else state


def placeholder_empty(*size, **kwargs):
    shape = tuple(size[0]) if len(size) == 1 and not isinstance(size[0], int) else tuple(size)
    count = 1
    for dim in shape:
        count *= dim
    if count < PLACEHOLDER_MIN_ELEMENTS or torch.device(kwargs.get("device") or "cpu").type != "cpu":
        return _stock_empty(*size, **kwargs)
    return _stock_empty(1, dtype=kwargs.get("dtype"), device="cpu").expand(shape)


def assigning_load_state_dict(self, state_dict, strict=True, assign=False):
    result = _stock_load_state_dict(self, state_dict, strict=strict, assign=True)
    hollow = [n for n, p in self.named_parameters() if p.numel() >= PLACEHOLDER_MIN_ELEMENTS and 0 in p.stride()]
    if hollow:
        raise RuntimeError(f"weights missing from file: {hollow[:5]}")
    return result


@contextlib.contextmanager
def no_copy_loading():
    torch.empty = placeholder_empty
    torch.nn.Module.load_state_dict = assigning_load_state_dict
    try:
        yield
    finally:
        torch.empty = _stock_empty
        torch.nn.Module.load_state_dict = _stock_load_state_dict


def wrap_loader(loader):
    def wrapped(*args, **kwargs):
        with no_copy_loading():
            loaded = loader(*args, **kwargs)
        patcher = getattr(loaded, "patcher", loaded)
        patcher.model.read_only_sources = {n: p.data for n, p in patcher.model.named_parameters()}
        logging.info("read-only mmap: %d tensors mapped", len(patcher.model.read_only_sources))
        return loaded
    return wrapped


def unpatch_model(self, device_to=None, unpatch_weights=True):
    sources = getattr(self.model, "read_only_sources", None)
    if sources and unpatch_weights and device_to is not None and torch.device(device_to).type == "cpu":
        _stock_unpatch(self, None, unpatch_weights)
        for name, tensor in sources.items():
            comfy.utils.set_attr_param(self.model, name, tensor)
        self.model.to(device_to)
        self.model.device = device_to
        for module in self.model.modules():
            if hasattr(module, "comfy_patched_weights"):
                del module.comfy_patched_weights
        return
    _stock_unpatch(self, device_to, unpatch_weights)


comfy.utils.load_torch_file = load_torch_file
comfy.sd.load_diffusion_model = wrap_loader(comfy.sd.load_diffusion_model)
comfy.sd.load_clip = wrap_loader(comfy.sd.load_clip)
comfy.model_patcher.ModelPatcher.unpatch_model = unpatch_model
logging.info("read-only mmap loader active")


class MemoryStatus(ctypes.Structure):
    _fields_ = [("length", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [
        (name, ctypes.c_ulonglong)
        for name in ("total_phys", "avail_phys", "total_commit", "avail_commit", "total_virtual", "avail_virtual", "avail_ext")]


def free_commit_bytes():
    status = MemoryStatus()
    status.length = ctypes.sizeof(MemoryStatus)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status))
    return status.avail_commit


def get_free_memory(dev=None, torch_free_too=False):
    total, torch_free = _stock_get_free_memory(dev, torch_free_too=True)
    device = comfy.model_management.get_torch_device() if dev is None else dev
    if getattr(device, "type", None) == "cuda":
        total = min(total, max(0, free_commit_bytes() - int(COMMIT_MARGIN_GB * 2**30)) // COMMIT_PER_VRAM_BYTE + torch_free)
    return (total, torch_free) if torch_free_too else total


if sys.platform == "win32":
    comfy.model_management.get_free_memory = get_free_memory


class CachedTextEncode:
    CATEGORY = "conditioning"
    RETURN_TYPES = ("CONDITIONING",)
    FUNCTION = "encode"

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "text": ("STRING", {"multiline": True}),
            "clip_name": (folder_paths.get_filename_list("text_encoders"),),
            "type": (["wan"],),
        }}

    def encode(self, text, clip_name, type):
        key = hashlib.sha256(f"{clip_name}|{type}|{text}".encode("utf-8")).hexdigest()[:24]
        cached = Path(folder_paths.get_output_directory()) / "cond_cache" / f"{key}.pt"
        if not cached.exists():
            clip = comfy.sd.load_clip(ckpt_paths=[folder_paths.get_full_path_or_raise("text_encoders", clip_name)],
                                      clip_type=comfy.sd.CLIPType.WAN)
            cond = clip.encode_from_tokens(clip.tokenize(text), return_dict=True)
            embedding = cond.pop("cond").cpu()
            extra = {k: (v.cpu() if isinstance(v, torch.Tensor) else v) for k, v in cond.items()}
            cached.parent.mkdir(parents=True, exist_ok=True)
            torch.save([embedding, extra], cached)
            del clip, cond
            comfy.model_management.unload_all_models()
            gc.collect()
            comfy.model_management.soft_empty_cache()
        embedding, extra = torch.load(cached, map_location="cpu", weights_only=True)
        return ([[embedding, extra]],)


NODE_CLASS_MAPPINGS = {"CachedTextEncode": CachedTextEncode}
