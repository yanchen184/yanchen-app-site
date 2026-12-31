---
name: photo-upscale
description: 在自己的電腦上把模糊、尺寸小的照片放大 2 到 4 倍，照片不上傳到放大網站。一般照片用 Real-ESRGAN（約 2 GB 顯示記憶體就能跑），老照片可以用 Kandinsky ImageSR 2.0 Flash（需要 12 GB 的 NVIDIA 顯示卡）。放大後會對照前後，指出哪些字、車牌、臉是模型編出來的。使用者說「照片放大」「老照片變清楚」「圖片太小太糊」「提高解析度」「upscale」時使用。不適用：辨認車牌、證件、文件或監視器畫面上的人，黑白照片上色，修補破損。
license: MIT
---

# 照片放大

輸入一張照片或一個資料夾，輸出放大後的 PNG。原檔不會被改動。

放大補上的細節是模型畫的，不是從照片裡找回來的。使用者想看清楚車牌、證件、文件上的字，或想確認照片裡是誰，直接說做不到，不要執行。

## 1. 選工具

用 `nvidia-smi --query-gpu=name,memory.total,memory.used --format=csv` 看顯示卡。

| 情況 | 用哪個 |
|---|---|
| 一般照片、截圖、商品照 | Real-ESRGAN |
| 老照片，NVIDIA 顯示卡有 12 GB 以上，而且目前占用不到 1.5 GB | Kandinsky |
| 老照片，但顯示卡不夠或正在被其他程式使用 | Real-ESRGAN，並告訴使用者原因 |
| 照片裡有要看的文字 | 兩個都會改字，先提醒，建議重拍或找更大的原檔 |

不要關掉使用者的其他程式來騰出記憶體。

## 2. 安裝

東西放在專案根目錄的 `.photo-upscale/`。先看檔案在不在，在就跳過。缺少時先告訴使用者要下載多少，等同意再裝。專案是 git repo 的話，把 `.photo-upscale/` 加進 `.gitignore`。

**Real-ESRGAN**：下載 45 MB，不需要 Python。檢查 `.photo-upscale/realesrgan/realesrgan-ncnn-vulkan.exe`。

```powershell
New-Item -ItemType Directory -Force .photo-upscale | Out-Null
curl.exe -L --fail --retry 5 -C - -o .photo-upscale/realesrgan.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip
Expand-Archive .photo-upscale/realesrgan.zip .photo-upscale/realesrgan
```

`realesrgan.zip` 應該是 45,474,481 bytes。`Expand-Archive` 出現「不支援分割或合併的封存」（`Split or spanned archives are not supported`）就是沒下載完，重跑 `curl.exe` 那行會續傳，再解壓縮一次。

**Kandinsky**：PyTorch 約 1.8 GB，模型約 4.3 GB。檢查 `.photo-upscale/.venv/Scripts/python.exe` 和 `.photo-upscale/model/transformer/diffusion_pytorch_model.safetensors`（4,072,936,632 bytes）。需要 `uv`，沒有就請使用者執行 `winget install astral-sh.uv`。

```powershell
uv venv .photo-upscale/.venv --python 3.11
uv pip install -p .photo-upscale/.venv torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cu130
uv pip install -p .photo-upscale/.venv diffusers==0.44.0 transformers==5.24.1 https://github.com/kandinskylab/kandinsky-image-sr/archive/f8119222e190be41486adda7c5153751c198ff39.zip
uvx --from huggingface_hub hf download kandinskylab/Kandinsky-ImageSR-2.0-Flash --revision 18fa6a871d88c80bc02c92cfe36e8d8eaf98bff6 --local-dir .photo-upscale/model
```

## 3. 放大

`<skill>` 是這份 SKILL.md 所在的資料夾。輸出資料夾不能是照片所在的資料夾。

Real-ESRGAN 的輸出資料夾要先建好。多張照片放同一個資料夾一次跑，每次啟動都要準備十幾秒：

```powershell
New-Item -ItemType Directory -Force upscaled | Out-Null
.photo-upscale/realesrgan/realesrgan-ncnn-vulkan.exe -i "<照片資料夾>" -o upscaled -n realesrgan-x4plus
```

只有一張照片時，`-i` 給檔案，`-o` 給 `upscaled/檔名.png`。`-n realesrgan-x4plus` 不能省略，預設的模型是給動畫用的。只支援 JPG、PNG、WebP。

Kandinsky：

```powershell
.photo-upscale/.venv/Scripts/python.exe <skill>/scripts/upscale.py "<照片或資料夾>" -o upscaled --model .photo-upscale/model
```

- 照片裡有人，加 `--creativity 0`。風景和建築用預設的 4。不要超過 4，除非使用者要求。
- 長邊超過 768 像素會先縮小再放大。原檔已經超過 2,000 像素時，先問使用者是不是真的要放大。
- 顯示記憶體不夠時，加 `--max-side 512`，或改用 Real-ESRGAN。

## 4. 對照過再交付

用 Read 打開原圖和放大後的圖。Kandinsky 另外有 `upscaled/compare/`，上面是直接放大，下面是模型的結果。逐張檢查：

- 文字、車牌、招牌、徽章：放大後像字但原圖讀不出來，就是編的。
- 臉：五官有沒有變多、變形，或把看不清的地方畫成清楚的五官。
- 輪子、欄杆、手指：線條有沒有接錯。

回報輸出位置、尺寸、用了哪個工具，以及每張有哪些地方不能相信。不要說「還原」，也不要說這就是照片裡的人原本的長相。

## 授權

本 skill 是 MIT。模型和執行檔不包在裡面，由使用者自行下載；授權看 `THIRD-PARTY.md`。
