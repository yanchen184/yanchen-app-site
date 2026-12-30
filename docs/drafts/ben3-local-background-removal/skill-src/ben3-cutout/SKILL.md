---
name: ben3-cutout
description: 在自己的電腦上把照片去背成透明 PNG，照片不上傳。可處理一張照片或整個資料夾，用開源模型 BEN3，有 NVIDIA 顯示卡就用顯示卡，沒有就用 CPU。使用者說「去背」「把背景去掉」「做成透明 PNG」「整個資料夾的商品照去背」「remove background」「cutout」時使用。不適用：指定只留照片裡某一個物件、把物件從照片中消掉、換衣服或修圖。
license: MIT
---

# BEN3 本機去背

輸入一張照片或一個資料夾，輸出同尺寸的透明 PNG。原檔不會被改動。

## 1. 檢查環境

環境和模型放在專案根目錄的 `.ben3/`。先看這兩個檔案在不在：

- `.ben3/.venv/Scripts/ben3.exe`（macOS、Linux 是 `.ben3/.venv/bin/ben3`）
- `.ben3/ben3.safetensors`（464,466,072 bytes）

都在就跳到第 2 步。缺少時，先告訴使用者要下載多少，等同意再裝：模型 465 MB；PyTorch 顯示卡版約 1.8 GB，CPU 版約 116 MB。需要 `uv`，沒有就請使用者執行 `winget install astral-sh.uv`。

用 `nvidia-smi` 判斷有沒有 NVIDIA 顯示卡，PyTorch 兩行只執行一行：

```powershell
uv venv .ben3/.venv --python 3.11
uv pip install -p .ben3/.venv torch==2.13.0 --index-url https://download.pytorch.org/whl/cu130   # 有 NVIDIA 顯示卡
uv pip install -p .ben3/.venv torch==2.13.0 --index-url https://download.pytorch.org/whl/cpu     # 沒有
uv pip install -p .ben3/.venv transformers==5.24.1 https://github.com/PramaLLC/BEN3/archive/4187bdda0c63b1d294a1d695f226b1ef683c4c8f.zip
uvx --from huggingface_hub hf download PramaLLC/BEN3 ben3.safetensors --local-dir .ben3
```

`transformers` 要固定在 5.24.1：5.26.0 起會出現 `'DINOv3ViTModel' object has no attribute 'rope_embeddings'`。

如果專案是 git repo，把 `.ben3/` 加進 `.gitignore`。

## 2. 去背

`<skill>` 是這份 SKILL.md 所在的資料夾：

```powershell
.ben3/.venv/Scripts/python.exe <skill>/scripts/cutout.py "<照片或資料夾>" -o cutout --weights .ben3/ben3.safetensors --preview
```

- 資料夾只處理第一層，不進子資料夾。
- 支援 JPG、PNG、WebP、BMP、TIFF。HEIC 會略過並列出檔名。
- 使用者指定用 CPU，或顯示卡記憶體不足時，加 `--device cpu` 重跑。

## 3. 看過再交付

用 Read 打開 `cutout/preview/` 裡的粉紅底檢查圖。照片多時，至少看有「請檢查」標記的，再抽看幾張。逐張看：

- 主體有沒有缺角，或少了一個人、一件東西。
- 鏤空的地方（輪框、椅背、把手）有沒有殘留背景。
- 毛髮邊緣有沒有糊成一片。
- 玻璃會保持不透明，換背景後看得出來。

回報透明 PNG 的位置、成功和失敗的張數，以及哪幾張有上面的問題。不要說全部完美。

## 授權

本 skill 是 MIT。模型不包在裡面，由使用者自行下載；模型的授權看 `THIRD-PARTY.md`。
